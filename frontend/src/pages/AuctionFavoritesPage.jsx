import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../services/apiClient';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorDisplay from '../components/ErrorDisplay';
import Pagination from '../components/Pagination';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

const AuctionFavoritesPage = () => {
  const { t, i18n } = useTranslation();
  const { accessToken, userId } = useAuth();
  const currentLang = i18n.language;
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  useEffect(() => {
    if (accessToken && userId) {
      fetchFavorites();
    } else {
      setLoading(false);
      setError('Please login to view your favorites');
    }
  }, [currentPage, accessToken, userId]);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        page: currentPage,
        size: 9,
        sort: 'createdAt,desc'
      });

      const response = await apiClient.get(`/auctions/favorites?${params}`);
      const data = response.data;
      
      setFavorites(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      console.error('Error fetching favorites:', err);
      setError(err.response?.data?.message || 'Failed to fetch favorite auctions');
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (auctionId) => {
    try {
      await apiClient.delete(`/auctions/${auctionId}/favorite`);
      
      // Remove from local state
      setFavorites(prev => prev.filter(auction => auction.auctionId !== auctionId));
      setTotalElements(prev => prev - 1);
      
      // If current page is empty and not the first page, go to previous page
      if (favorites.length === 1 && currentPage > 0) {
        setCurrentPage(prev => prev - 1);
      }
    } catch (err) {
      console.error('Error removing favorite:', err);
      alert('Failed to remove from favorites');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(price);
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

  const getTimeRemaining = (endTime) => {
    const now = new Date();
    const end = new Date(endTime);
    const diff = end - now;
    
    if (diff <= 0) return 'Ended';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  if (!accessToken) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {t('auth.loginRequired', 'Login Required')}
          </h3>
          <p className="text-gray-500 mb-4">
            {t('favorites.loginMessage', 'Please login to view your favorite auctions.')}
          </p>
          <Link
            to="/login"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            {t('auth.login', 'Login')}
          </Link>
        </div>
      </div>
    );
  }

  if (loading && favorites.length === 0) {
    return <LoadingSpinner />;
  }

  if (error && favorites.length === 0) {
    return <ErrorDisplay message={error} onRetry={fetchFavorites} />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#ed8b2a] mb-2">
            {t('favorites.title', 'My Favorite Auctions')}
          </h1>
          <p className="text-[#ed8b2a]">
            {totalElements} {t('favorites.found', 'favorite auctions')}
          </p>
        </div>
        
        <Link
          to="/auctions"
          className="bg-[#ed8b2a] text-white px-4 py-2 rounded-lg hover:bg-[#faa83c] transition-colors flex items-center"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          {t('common.backToAuctions', 'Back to Auctions')}
        </Link>
      </div>

      {/* Favorites Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {favorites.map((auction) => (
          <div key={auction.auctionId} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            {/* Image */}
            <div className="relative h-64">
              <img
                src={auction.item?.imageUrl || '/placeholder-image.jpg'}
                alt={currentLang === 'ka' ? (auction.titleKa || auction.titleEn) : (auction.titleEn || auction.titleKa)}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = '/placeholder-image.jpg';
                }}
              />
              
              {/* Remove Favorite Button */}
              <button
                onClick={() => removeFavorite(auction.auctionId)}
                className="absolute top-3 right-3 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                title={t('favorites.remove', 'Remove from favorites')}
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
              
              {/* Status Badge */}
              <div className={`absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(auction.status)}`}>
                {t(`auctionDetails.${auction.status?.toLowerCase()}`, auction.status)}
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {currentLang === 'ka' ? (auction.titleKa || auction.titleEn) : (auction.titleEn || auction.titleKa)}
              </h3>
              
              <p className="text-sm text-gray-600 mb-2">
                 {currentLang === 'ka' ? auction.item?.artistKa : auction.item?.artistEn}
              </p>
              
              <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                {currentLang === 'ka' ? (auction.descriptionKa || auction.descriptionEn) : (auction.descriptionEn || auction.descriptionKa)}
              </p>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Current Bid:</span>
                  <span className="font-semibold text-green-600">
                    {formatPrice(auction.currentMaxBidPrice || auction.item?.price || 0)}
                  </span>
                </div>
                
                {auction.status === 'ACTIVE' && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Time Remaining:</span>
                    <span className="font-semibold text-red-600">
                      {getTimeRemaining(auction.endTime)}
                    </span>
                  </div>
                )}
                
                {auction.status === 'ENDED' || auction.status === 'CLOSED' ? (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Final Price:</span>
                    <span className="font-semibold text-blue-600">
                      {formatPrice(auction.finalPrice || auction.currentMaxBidPrice || auction.item?.price || 0)}
                    </span>
                  </div>
                ) : null}
              </div>
              
              <div className="flex gap-2">
                <Link
                  to={`/auctions/${auction.auctionId}`}
                  className="flex-1 [#ed8b2a] text-white text-center py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                  {t('auctions.viewDetails', 'View Details')}
                </Link>
                
                {auction.status === 'ACTIVE' && (
                  <Link
                    to={`/auctions/${auction.auctionId}`}
                    className="flex-1 bg-green-600 text-white text-center py-2 rounded-md hover:bg-green-700 transition-colors"
                  >
                    {t('auctions.bidNow', 'Bid Now')}
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {favorites.length === 0 && !loading && (
        <div className="text-center py-12">
          <svg className="text-[#ed8b2a] mx-auto h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <h3 className="text-lg font-medium text-white mb-2">
            {t('favorites.noFavorites', 'No favorite auctions yet')}
          </h3>
          <p className="text-white mb-4">
            {t('favorites.noFavoritesDesc', 'Browse auctions and add your favorites by clicking the heart icon.')}
          </p>
          <Link
            to="/auctions"
            className="inline-flex items-center px-4 py-2 bg-[#ed8b2a] text-white rounded-md hover:bg-[#faa83c] transition-colors"
          >
            {t('common.browseAuctions', 'Browse Auctions')}
          </Link>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
};

export default AuctionFavoritesPage;

