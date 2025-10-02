import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../services/apiClient';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorDisplay from '../components/ErrorDisplay';
import Pagination from '../components/Pagination';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

const AuctionListPage = () => {
  const { t } = useTranslation();
  const { accessToken, userId } = useAuth();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [favorites, setFavorites] = useState(new Set());
  
  // Filters
  const [filters, setFilters] = useState({
    artist: '',
    medium: '',
    minPrice: '',
    maxPrice: '',
    status: '',
    lang: 'en'
  });

  useEffect(() => {
    fetchAuctions();
  }, [currentPage, filters]);

  useEffect(() => {
    if (accessToken && userId) {
      fetchUserFavorites();
    }
  }, [accessToken, userId]);

  const fetchAuctions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        page: currentPage,
        size: 9,
        sort: 'createdAt,desc',
        ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ''))
      });

      const response = await apiClient.get(`/auctions/get-all?${params}`);
      const data = response.data;
      
      setAuctions(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      console.error('Error fetching auctions:', err);
      setError(err.response?.data?.message || 'Failed to fetch auctions');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserFavorites = async () => {
    try {
      const favoriteAuctions = auctions.map(auction => auction.auctionId);
      const favoritePromises = favoriteAuctions.map(auctionId =>
        apiClient.get(`/auctions/${auctionId}/favorite/status`)
      );
      
      const responses = await Promise.all(favoritePromises);
      const newFavorites = new Set();
      
      responses.forEach((response, index) => {
        if (response.data.isFavorited) {
          newFavorites.add(favoriteAuctions[index]);
        }
      });
      
      setFavorites(newFavorites);
    } catch (err) {
      console.error('Error fetching user favorites:', err);
    }
  };

  const toggleFavorite = async (auctionId) => {
    if (!accessToken) {
      alert('Please login to add favorites');
      return;
    }

    try {
      const response = await apiClient.post(`/auctions/${auctionId}/favorite/toggle`);
      const { isFavorited } = response.data;
      
      setFavorites(prev => {
        const newFavorites = new Set(prev);
        if (isFavorited) {
          newFavorites.add(auctionId);
        } else {
          newFavorites.delete(auctionId);
        }
        return newFavorites;
      });
    } catch (err) {
      console.error('Error toggling favorite:', err);
      alert('Failed to update favorite status');
    }
  };

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
    setCurrentPage(0); // Reset to first page when filtering
  };

  const clearFilters = () => {
    setFilters({
      artist: '',
      medium: '',
      minPrice: '',
      maxPrice: '',
      status: '',
      lang: 'en'
    });
    setCurrentPage(0);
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

  if (loading && auctions.length === 0) {
    return <LoadingSpinner />;
  }

  if (error && auctions.length === 0) {
    return <ErrorDisplay message={error} onRetry={fetchAuctions} />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#ed8b2a] mb-2">
            {t('auctions.title')}
          </h1>
          <p className="text-[#ed8b2a]">
            {totalElements} {t('auctions.found', 'auctions found')}
          </p>
        </div>
        
        {accessToken && (
          <Link
            to="/auctions/favorites"
            className="bg-[#ed8b2a] text-white px-4 py-2 rounded-lg hover:bg-[#faa83c] transition-colors flex items-center"
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
            </svg>
            {t('auctions.myFavorites', 'My Favorites')}
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          <input
            type="text"
            placeholder={t('auctions.filterArtist', 'Filter by artist...')}
            value={filters.artist}
            onChange={(e) => handleFilterChange('artist', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <input
            type="text"
            placeholder={t('auctions.filterMedium', 'Filter by medium...')}
            value={filters.medium}
            onChange={(e) => handleFilterChange('medium', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <input
            type="number"
            placeholder={t('auctions.minPrice', 'Min price')}
            value={filters.minPrice}
            onChange={(e) => handleFilterChange('minPrice', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <input
            type="number"
            placeholder={t('auctions.maxPrice', 'Max price')}
            value={filters.maxPrice}
            onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">{t('auctions.allStatuses', 'All Statuses')}</option>
            <option value="SCHEDULED">{t('auctions.scheduled', 'Scheduled')}</option>
            <option value="ACTIVE">{t('auctions.active', 'Active')}</option>
            <option value="ENDED">{t('auctions.ended', 'Ended')}</option>
            <option value="CLOSED">{t('auctions.closed', 'Closed')}</option>
          </select>
          
          <button
            onClick={clearFilters}
            className="px-4 py-2 bg-[#ed8b2a] text-white rounded-md hover:bg-[#faa83c] transition-colors"
          >
            {t('common.clear', 'Clear')}
          </button>
        </div>
      </div>

      {/* Auctions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {auctions.map((auction) => (
          <div key={auction.auctionId} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            {/* Image */}
            <div className="relative h-64">
              <img
                src={auction.item?.imageUrl || '/placeholder-image.jpg'}
                alt={auction.item?.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = '/placeholder-image.jpg';
                }}
              />
              
              {/* Favorite Button */}
              {accessToken && (
                <button
                  onClick={() => toggleFavorite(auction.auctionId)}
                  className={`absolute top-3 right-3 p-2 rounded-full transition-colors ${
                    favorites.has(auction.auctionId)
                      ? 'bg-red-500 text-white'
                      : 'bg-white text-gray-400 hover:text-red-500'
                  }`}
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                </button>
              )}
              
              {/* Status Badge */}
              <div className={`absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(auction.status)}`}>
                {auction.status}
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {auction.item?.title}
              </h3>
              
              <p className="text-sm text-gray-600 mb-2">
                by {filters.lang === 'ka' ? auction.item?.artistKa : auction.item?.artistEn}
              </p>
              
              <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                {auction.item?.description}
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
              </div>
              
              <Link
                to={`/auctions/${auction.auctionId}`}
                className="block w-full bg-blue-600 text-white text-center py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                {t('auctions.viewDetails', 'View Details')}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {auctions.length === 0 && !loading && (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-[#ed8b2a] mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <h3 className="text-lg font-medium text-white mb-2">
            {t('auctions.noAuctions', 'No auctions found')}
          </h3>
          <p className="text-white">
            {t('auctions.noAuctionsDesc', 'Try adjusting your filters or check back later.')}
          </p>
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

export default AuctionListPage;
