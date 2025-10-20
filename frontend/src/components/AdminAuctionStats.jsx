import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import auctionAdminApi from '../services/auctionAdminApi';

const AdminAuctionStats = ({ onRefresh }) => {
  const { t } = useTranslation();
  const [stats, setStats] = useState({
    totalAuctions: 0,
    scheduledAuctions: 0,
    activeAuctions: 0,
    endedAuctions: 0,
    closedAuctions: 0,
    totalBids: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get all auctions to calculate stats
      const response = await auctionAdminApi.getAllAuctions(0, 1000); // Get a large number to calculate stats
      const auctions = response.content || [];
      
      const totalAuctions = auctions.length;
      const scheduledAuctions = auctions.filter(auction => auction.status === 'SCHEDULED').length;
      const activeAuctions = auctions.filter(auction => auction.status === 'ACTIVE').length;
      const endedAuctions = auctions.filter(auction => auction.status === 'ENDED').length;
      const closedAuctions = auctions.filter(auction => auction.status === 'CLOSED').length;
      
      // Calculate total bids and revenue
      let totalBids = 0;
      let totalRevenue = 0;
      
      for (const auction of auctions) {
        try {
          const bidsResponse = await auctionAdminApi.getAuctionBids(auction.auctionId);
          totalBids += bidsResponse.length || 0;
        } catch (err) {
          console.warn(`Could not fetch bids for auction ${auction.auctionId}:`, err);
        }
        
        // Add final price to revenue if auction is closed/ended
        if (auction.status === 'CLOSED' || auction.status === 'ENDED') {
          totalRevenue += auction.finalPrice || 0;
        }
      }

      setStats({
        totalAuctions,
        scheduledAuctions,
        activeAuctions,
        endedAuctions,
        closedAuctions,
        totalBids,
        totalRevenue
      });
    } catch (err) {
      console.error('Error loading auction stats:', err);
      setError(err.message || t('adminAuctions.stats.loadingError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleRefresh = () => {
    loadStats();
    onRefresh && onRefresh();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">{t('adminAuctions.stats.loading')}</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            {t('adminAuctions.stats.retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {t('adminAuctions.stats.title')}
          </h2>
          <p className="text-gray-600">{t('adminAuctions.stats.subtitle')}</p>
        </div>
        <button
          onClick={handleRefresh}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {t('adminAuctions.stats.refresh')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Auctions */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100">{t('adminAuctions.stats.totalAuctions')}</p>
              <p className="text-3xl font-bold">{stats.totalAuctions}</p>
            </div>
            <div className="bg-blue-400 rounded-full p-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
          </div>
        </div>

        {/* Active Auctions */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100">{t('adminAuctions.stats.activeAuctions')}</p>
              <p className="text-3xl font-bold">{stats.activeAuctions}</p>
            </div>
            <div className="bg-green-400 rounded-full p-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Total Bids */}
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100">{t('adminAuctions.stats.totalBids')}</p>
              <p className="text-3xl font-bold">{stats.totalBids}</p>
            </div>
            <div className="bg-purple-400 rounded-full p-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100">{t('adminAuctions.stats.totalRevenue')}</p>
              <p className="text-3xl font-bold">${stats.totalRevenue.toFixed(2)}</p>
            </div>
            <div className="bg-yellow-400 rounded-full p-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        {/* Scheduled Auctions */}
        <div className="bg-gradient-to-r from-gray-500 to-gray-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-100 text-sm">{t('adminAuctions.stats.scheduledAuctions')}</p>
              <p className="text-2xl font-bold">{stats.scheduledAuctions}</p>
            </div>
            <div className="bg-gray-400 rounded-full p-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Ended Auctions */}
        <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm">{t('adminAuctions.stats.endedAuctions')}</p>
              <p className="text-2xl font-bold">{stats.endedAuctions}</p>
            </div>
            <div className="bg-red-400 rounded-full p-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          </div>
        </div>

        {/* Closed Auctions */}
        <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-100 text-sm">{t('adminAuctions.stats.closedAuctions')}</p>
              <p className="text-2xl font-bold">{stats.closedAuctions}</p>
            </div>
            <div className="bg-indigo-400 rounded-full p-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAuctionStats;

