import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../services/apiClient';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorDisplay from '../components/ErrorDisplay';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const AuctionDetailsPage = () => {
  const { t, i18n } = useTranslation();
  const { auctionId } = useParams();
  const navigate = useNavigate();
  const { accessToken, userId } = useAuth();
  const currentLang = i18n.language;
  
  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bidAmount, setBidAmount] = useState('');
  const [bidding, setBidding] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [stompClient, setStompClient] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState('');

  useEffect(() => {
    if (auctionId) {
      fetchAuctionDetails();
      fetchBids();
      if (accessToken) {
        fetchFavoriteStatus();
      }
      setupWebSocket();
    }

    return () => {
      if (stompClient) {
        stompClient.deactivate();
      }
    };
  }, [auctionId, accessToken]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (auction && auction.endTime) {
        setTimeRemaining(getTimeRemaining(auction.endTime));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [auction]);

  const fetchAuctionDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiClient.get(`/auctions/get/${auctionId}`);
      setAuction(response.data);
      
      // Set initial bid amount to minimum next bid
      if (response.data.currentMaxBidPrice) {
        setBidAmount((response.data.currentMaxBidPrice + 100).toString()); // Assuming 100 increment
      } else {
        setBidAmount((response.data.item?.price || 0).toString());
      }
    } catch (err) {
      console.error('Error fetching auction details:', err);
      setError(err.response?.data?.message || 'Failed to fetch auction details');
    } finally {
      setLoading(false);
    }
  };

  const fetchBids = async () => {
    try {
      const response = await apiClient.get(`/auctions/${auctionId}/bids`);
      setBids(response.data || []);
    } catch (err) {
      console.error('Error fetching bids:', err);
    }
  };

  const fetchFavoriteStatus = async () => {
    try {
      const response = await apiClient.get(`/auctions/${auctionId}/favorite/status`);
      setIsFavorited(response.data.isFavorited);
      setFavoriteCount(response.data.favoriteCount);
    } catch (err) {
      console.error('Error fetching favorite status:', err);
    }
  };

  const setupWebSocket = () => {
    const API_URL = process.env.REACT_APP_API_URL;
    const socket = new SockJS(`${API_URL}/ws`);
    const client = new Client({
      webSocketFactory: () => socket,
      onConnect: () => {
        console.log('WebSocket connected');
        client.subscribe(`/topic/auctions/${auctionId}`, (message) => {
          const bidUpdate = JSON.parse(message.body);
          handleBidUpdate(bidUpdate);
        });
      },
      onDisconnect: () => {
        console.log('WebSocket disconnected');
      },
      onStompError: (error) => {
        console.error('WebSocket error:', error);
      }
    });

    client.activate();
    setStompClient(client);
  };

  const handleBidUpdate = (bidUpdate) => {
    // Update auction with new bid information
    setAuction(prev => ({
      ...prev,
      currentMaxBidPrice: bidUpdate.bidAmount,
      currentMaxBidUserId: bidUpdate.userId
    }));
    
    // Refresh bids list
    fetchBids();
    
    // Update minimum bid amount
    setBidAmount((bidUpdate.bidAmount + 100).toString());
  };

  const placeBid = async () => {
    if (!accessToken) {
      alert('Please login to place bids');
      navigate('/login');
      return;
    }

    if (!bidAmount || isNaN(bidAmount) || parseInt(bidAmount) <= 0) {
      alert('Please enter a valid bid amount');
      return;
    }

    try {
      setBidding(true);
      
      const response = await apiClient.post(
        `/auctions/${auctionId}/bid?bidAmount=${parseInt(bidAmount)}`
      );
      
      alert('Bid placed successfully!');
      setBidAmount(''); // Clear bid input
      fetchAuctionDetails(); // Refresh auction details
      fetchBids(); // Refresh bids
      
    } catch (err) {
      console.error('Error placing bid:', err);
      alert(err.response?.data?.message || 'Failed to place bid');
    } finally {
      setBidding(false);
    }
  };

  const toggleFavorite = async () => {
    if (!accessToken) {
      alert('Please login to add favorites');
      navigate('/login');
      return;
    }

    try {
      const response = await apiClient.post(`/auctions/${auctionId}/favorite/toggle`);
      setIsFavorited(response.data.isFavorited);
      setFavoriteCount(response.data.favoriteCount);
    } catch (err) {
      console.error('Error toggling favorite:', err);
      alert('Failed to update favorite status');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(price || 0);
  };

  const getTimeRemaining = (endTime) => {
    const now = new Date();
    const end = new Date(endTime);
    const diff = end - now;
    
    if (diff <= 0) return 'Auction Ended';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    if (days > 0) return `${days}d ${hours}h ${minutes}m ${seconds}s`;
    if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'ended':
        return 'bg-red-100 text-red-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDateTime = (dateTime) => {
    return new Date(dateTime).toLocaleString();
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorDisplay message={error} onRetry={fetchAuctionDetails} />;
  }

  if (!auction) {
    return <ErrorDisplay message="Auction not found" />;
  }

  const isActive = auction.status === 'ACTIVE';
  const hasEnded = auction.status === 'ENDED' || auction.status === 'CLOSED';
  const currentPrice = auction.currentMaxBidPrice || auction.item?.price || 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Image and Details */}
        <div>
          {/* Image */}
          <div className="relative mb-6">
            <img
              src={auction.item?.imageUrl || '/placeholder-image.jpg'}
              alt={currentLang === 'ka' ? (auction.titleKa || auction.titleEn) : (auction.titleEn || auction.titleKa)}
              className="w-full h-96 object-cover rounded-lg"
              onError={(e) => {
                e.target.src = '/placeholder-image.jpg';
              }}
            />
            
            {/* Status Badge */}
            <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(auction.status)}`}>
              {t(`auctionDetails.${auction.status?.toLowerCase()}`, auction.status)}
            </div>
            
            {/* Favorite Button */}
            {accessToken && (
              <button
                onClick={toggleFavorite}
                className={`absolute top-4 right-4 p-3 rounded-full transition-colors ${
                  isFavorited
                    ? 'bg-red-500 text-white'
                    : 'bg-white text-gray-400 hover:text-red-500'
                }`}
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                </svg>
              </button>
            )}
          </div>

          {/* Artwork Details */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {currentLang === 'ka' ? (auction.titleKa || auction.titleEn) : (auction.titleEn || auction.titleKa)}
            </h1>
            
            <p className="text-lg text-gray-600 mb-4">
               {currentLang === 'ka' ? auction.item?.artistKa : auction.item?.artistEn}
            </p>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">{t('medium', 'Medium')}:</span>
                <span className="font-medium">{auction.item?.medium || 'Not specified'}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">{t('size', 'Size')}:</span>
                <span className="font-medium">{auction.item?.dimensions || 'Not specified'}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">{t('date', 'Year')}:</span>
                <span className="font-medium">{auction.item?.year || 'Not specified'}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">{t('favorites.name', 'Favorites')}:</span>
                <span className="font-medium flex items-center">
                  <svg className="w-4 h-4 text-red-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                  {favoriteCount}
                </span>
              </div>
            </div>
            
            <div className="border-t pt-4">
              <h3 className="font-semibold text-gray-900 mb-2">{t('description', 'Description')}</h3>
              <p className="text-gray-700 leading-relaxed">
                {currentLang === 'ka' ? (auction.descriptionKa || auction.descriptionEn || t('auctionDetails.noDescriptionAvailable', 'No description available.')) : (auction.descriptionEn || auction.descriptionKa || t('auctionDetails.noDescriptionAvailable', 'No description available.'))}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column - Bidding */}
        <div>
          {/* Auction Info */}
          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                {formatPrice(currentPrice)}
              </h2>
              <p className="text-gray-600">
                {auction.currentMaxBidPrice ? t('auctionDetails.currentHighestBid', 'Current Highest Bid') : t('auctionDetails.startingPrice', 'Starting Price')}
              </p>
            </div>

            {isActive && (
              <div className="text-center mb-6">
                <div className="text-2xl font-bold text-red-600 mb-1">
                  {timeRemaining}
                </div>
                <p className="text-gray-600">{t('auctionDetails.timeRemaining', 'Time Remaining')}</p>
              </div>
            )}

            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">{t('auctionDetails.auctionStart', 'Auction Start')}:</span>
                <span className="font-medium">{formatDateTime(auction.startTime)}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">{t('auctionDetails.auctionEnd', 'Auction End')}:</span>
                <span className="font-medium">{formatDateTime(auction.endTime)}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">{t('auctionDetails.totalBids', 'Total Bids')}:</span>
                <span className="font-medium">{bids.length}</span>
              </div>
            </div>

            {/* Bidding Section */}
            {isActive && accessToken && (
              <div className="border-t pt-6">
                <h3 className="font-semibold text-gray-900 mb-4">{t('auctionDetails.placeYourBid', 'Place Your Bid')}</h3>
                
                <div className="flex gap-2 mb-4">
                  <input
                    type="number"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                      placeholder={t('auctionDetails.enterBidAmount', 'Enter bid amount')}
                    min={currentPrice + 1}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={placeBid}
                    disabled={bidding || !bidAmount}
                    className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {bidding ? t('auctionDetails.bidding', 'Bidding...') : t('auctionDetails.placeBid', 'Place Bid')}
                  </button>
                </div>
                
                <p className="text-sm text-gray-600">
                  {t('auctionDetails.minimumBid', 'Minimum bid')}: {formatPrice(currentPrice + 1)}
                </p>
              </div>
            )}

            {isActive && !accessToken && (
              <div className="border-t pt-6 text-center">
                <p className="text-gray-600 mb-4">{t('auctionDetails.pleaseLoginToPlaceBids', 'Please login to place bids')}</p>
                <button
                  onClick={() => navigate('/login')}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  {t('auctionDetails.loginToBid', 'Login to Bid')}
                </button>
              </div>
            )}

            {hasEnded && (
              <div className="border-t pt-6 text-center">
                <div className="bg-gray-100 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-2">{t('auctionDetails.auctionEnded', 'Auction Ended')}</h3>
                  {auction.winnerUserId ? (
                    <div>
                      <p className="text-gray-600">{t('auctionDetails.winningBid', 'Winning Bid')}:</p>
                      <p className="text-2xl font-bold text-green-600">
                        {formatPrice(auction.finalPrice)}
                      </p>
                    </div>
                  ) : (
                    <p className="text-gray-600">{t('auctionDetails.noBidsWerePlaced', 'No bids were placed')}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bid History */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="font-semibold text-gray-900 mb-4">
              {t('auctionDetails.bidHistory', 'Bid History')} ({bids.length})
            </h3>
            
            {bids.length > 0 ? (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {bids.map((bid, index) => (
                  <div key={bid.bidId} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{formatPrice(bid.bidAmount)}</p>
                      <p className="text-sm text-gray-600">
                        {formatDateTime(bid.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">
                        {t('auctionDetails.bidder', 'Bidder')} #{bid.userId}
                      </p>
                      {index === 0 && (
                        <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                          {t('auctionDetails.highest', 'Highest')}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p>{t('auctionDetails.noBidsYet', 'No bids yet')}</p>
                {isActive && <p className="text-sm">{t('auctionDetails.beTheFirstToBid', 'Be the first to bid!')}</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionDetailsPage;

