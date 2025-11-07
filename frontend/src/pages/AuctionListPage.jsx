import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../services/apiClient';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorDisplay from '../components/ErrorDisplay';
import Pagination from '../components/Pagination';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { SkeletonAuctionCard } from '../components/SkeletonLoader';
import EmptyState from '../components/EmptyState';

const AuctionListPage = () => {
  const { t, i18n } = useTranslation();
  const { accessToken, userId } = useAuth();
  const currentLang = i18n.language;
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [favorites, setFavorites] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);
  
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

  const fetchUserFavorites = useCallback(async (auctionList = []) => {
    if (!accessToken || !userId) {
      return;
    }

    try {
      if (!auctionList.length) {
        setFavorites(new Set());
        return;
      }
      
      const favoriteAuctions = auctionList.map(auction => auction.auctionId);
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
  }, [accessToken, userId]);

  useEffect(() => {
    if (accessToken && userId && auctions.length > 0) {
      fetchUserFavorites(auctions);
    } else if (auctions.length === 0) {
      setFavorites(new Set());
    }
  }, [accessToken, userId, auctions, fetchUserFavorites]);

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
    <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-8 lg:px-16">
      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center py-4 sm:py-6 md:py-8">
          <div className="layout-content-container flex flex-col max-w-[1200px] w-full">
            <div className="flex flex-wrap justify-between gap-3 p-2 sm:p-4">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight min-w-[200px]">
                {t('auctions.title')}
              </h1>
              {accessToken && (
                <Link
                  to="/auctions/favorites"
                  className="bg-[#ed8b2a] text-white px-4 py-2 rounded-lg hover:brightness-110 hover:shadow-md transition-colors flex items-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                  {t('auctions.myFavorites', 'My Favorites')}
                </Link>
              )}
            </div>

      {/* Toggle Filters Button (only on phones) */}
      <button
        onClick={() => setShowFilters(true)}
        className="sm:hidden w-full mb-3 px-3 py-2 border rounded bg-white text-[#111618] shadow-sm"
      >
        {t('showFilters', 'Show Filters')}
      </button>

      {/* Drawer Overlay (mobile only) */}
      {showFilters && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 z-40 sm:hidden"
          onClick={() => setShowFilters(false)}
        ></div>
      )}

      {/* Filters Drawer for mobile */}
      <div
        className={`fixed top-0 left-0 h-full w-72 bg-white shadow-xl transform transition-transform duration-300 z-50 sm:hidden ${
          showFilters ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-semibold">{t('filters', 'Filters')}</h2>
          <button
            onClick={() => setShowFilters(false)}
            className="text-gray-500 hover:text-gray-700 button-press focus-ring"
          >
            ✕
          </button>
        </div>

        {/* Drawer Content */}
        <div className="p-4 flex flex-col gap-4 overflow-y-auto h-full">
          {/* Artist */}
          <select
            value={filters.artist}
            onChange={(e) => handleFilterChange('artist', e.target.value)}
            className="border rounded p-2 text-sm"
          >
            <option value="">{t("allArtists")}</option>
            {/* Artist options would go here - using placeholder for now */}
          </select>

          {/* Medium */}
          <select
            value={filters.medium}
            onChange={(e) => handleFilterChange('medium', e.target.value)}
            className="border rounded p-2 text-sm"
          >
            <option value="">{t("allMediums")}</option>
            {/* Medium options would go here - using placeholder for now */}
          </select>

          {/* Price Range */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">
              {t("priceRange")}:
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                className="w-full border rounded p-1 text-sm"
                placeholder="Min"
              />
              <input
                type="number"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                className="w-full border rounded p-1 text-sm"
                placeholder="Max"
              />
            </div>
          </div>

          {/* Sort */}
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="border rounded p-2 text-sm"
          >
            <option value="">{t("sortBy")}</option>
            <option value="SCHEDULED">{t('auctions.scheduled', 'Scheduled')}</option>
            <option value="ACTIVE">{t('auctions.active', 'Active')}</option>
            <option value="ENDED">{t('auctions.ended', 'Ended')}</option>
            <option value="CLOSED">{t('auctions.closed', 'Closed')}</option>
          </select>

          {/* Clear Filters */}
          <button
            onClick={() => {
              clearFilters();
              setShowFilters(false);
            }}
            className="px-3 py-2 border rounded bg-gray-100 hover:bg-gray-200 text-sm"
          >
            {t("clearFilters")}
          </button>
        </div>
      </div>

      {/* Filters always visible on desktop */}
      <div className="hidden sm:block w-full bg-white rounded-xl p-3 sm:p-4 mb-4">
        <div className="flex flex-wrap gap-3">
          <select
            value={filters.artist}
            onChange={(e) => handleFilterChange('artist', e.target.value)}
            className="border rounded p-2 text-sm sm:text-base"
          >
            <option value="">{t(`allArtists`)}</option>
            {/* Artist options would go here - using placeholder for now */}
          </select>

          <select
            value={filters.medium}
            onChange={(e) => handleFilterChange('medium', e.target.value)}
            className="border rounded p-2 text-sm sm:text-base"
          >
            <option value="">{t(`allMediums`)}</option>
            {/* Medium options would go here - using placeholder for now */}
          </select>

          <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
            <label className="text-sm font-medium">
              {t("priceRange")}:
            </label>
            <input
              type="number"
              value={filters.minPrice}
              onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              className="w-20 border rounded p-1 text-sm"
              placeholder="Min"
            />

            <span>-</span>
            <input
              type="number"
              value={filters.maxPrice}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              className="w-20 border rounded p-1 text-sm"
              placeholder="Max"
            />
          </div>

          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="border rounded p-2 text-sm sm:text-base"
          >
            <option value="">{t("sortBy")}</option>
            <option value="SCHEDULED">{t('auctions.scheduled', 'Scheduled')}</option>
            <option value="ACTIVE">{t('auctions.active', 'Active')}</option>
            <option value="ENDED">{t('auctions.ended', 'Ended')}</option>
            <option value="CLOSED">{t('auctions.closed', 'Closed')}</option>
          </select>

          <button
            onClick={clearFilters}
            className="px-3 py-2 border rounded bg-gray-100 hover:bg-gray-200 text-sm sm:text-base"
          >
            {t("clearFilters")}
          </button>
        </div>
      </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 p-2 sm:p-4 bg-white rounded-xl">
        {loading && auctions.length === 0 ? (
          <>
            <SkeletonAuctionCard />
            <SkeletonAuctionCard />
            <SkeletonAuctionCard />
            <SkeletonAuctionCard />
            <SkeletonAuctionCard />
            <SkeletonAuctionCard />
          </>
        ) : (
          auctions.map((auction) => (
          <div 
            key={auction.auctionId} 
            className="bg-white rounded-lg shadow-md overflow-hidden hover-lift fade-in cursor-pointer"
            onClick={() => window.location.href = `/auctions/${auction.auctionId}`}
            role="link"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                window.location.href = `/auctions/${auction.auctionId}`;
              }
            }}
            aria-label={t('auctions.viewDetails', 'View auction details')}
          >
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
              
              {/* Favorite Button */}
              {accessToken && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(auction.auctionId);
                  }}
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
                  <span className="text-gray-600">{t('auctionDetails.currentBid', 'Current Bid')}:</span>
                  <span className="font-semibold text-green-600">
                    {formatPrice(auction.currentMaxBidPrice || auction.item?.price || 0)}
                  </span>
                </div>
                
                {auction.status === 'ACTIVE' && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">{t('auctionDetails.timeRemaining', 'Time Remaining')}:</span>
                    <span className="font-semibold text-red-600">
                      {getTimeRemaining(auction.endTime)}
                    </span>
                  </div>
                )}
              </div>
              
              <div className="block w-full bg-[#ed8b2a] text-white text-center py-2 rounded-md hover:brightness-110 hover:shadow-md transition-colors button-press focus-ring">
                {t('auctions.viewDetails', 'View Details')}
              </div>
            </div>
          </div>
        )))}
              {auctions.length === 0 && !loading && (
                <div className="col-span-full">
                  <EmptyState
                    icon={
                      <svg className="mx-auto h-16 w-16 text-[#ed8b2a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    }
                    title={t('auctions.noAuctions', 'No auctions found')}
                    description={t('auctions.noAuctionsDesc', 'Try adjusting your filters or check back later.')}
                    action={true}
                    actionText={t('auctions.clearFilters', 'Clear Filters')}
                    onAction={clearFilters}
                  />
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionListPage;
