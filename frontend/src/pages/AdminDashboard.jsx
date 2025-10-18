import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../services/adminApi';
import { artistAdminApi } from '../services/artistAdminApi';
import { itemAdminApi } from '../services/itemAdminApi';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorDisplay from '../components/ErrorDisplay';
import AdminUserManagement from '../components/AdminUserManagement';
import AdminStats from '../components/AdminStats';
import AdminArtistManagement from '../components/AdminArtistManagement';
import AdminArtistStats from '../components/AdminArtistStats';
import AdminItemManagement from '../components/AdminItemManagement';
import AdminItemStats from '../components/AdminItemStats';
import AdminOrderManagement from '../components/AdminOrderManagement';
import AdminOrderStats from '../components/AdminOrderStats';
import AdminAuctionManagement from '../components/AdminAuctionManagement';
import AdminAuctionStats from '../components/AdminAuctionStats';

const AdminDashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [artistStats, setArtistStats] = useState(null);
  const [itemStats, setItemStats] = useState(null);
  const [orderStats, setOrderStats] = useState(null);
  const [auctionStats, setAuctionStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    // Check if user is admin
    if (!user || user.role !== 'ROLE_ADMIN') {
      setError('Access denied. Admin privileges required.');
      setLoading(false);
      return;
    }

    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Load initial stats and user data
      await Promise.all([
        loadStats(),
        loadArtistStats(),
        loadItemStats(),
      ]);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const usersResponse = await adminApi.getAllUsers(0, 1000); // Get all users for stats
      const users = usersResponse.content || [];
      
      const statsData = {
        totalUsers: users.length,
        activeUsers: users.filter(u => u.isActive).length,
        inactiveUsers: users.filter(u => !u.isActive).length,
        verifiedUsers: users.filter(u => u.emailVerified).length,
        unverifiedUsers: users.filter(u => !u.emailVerified).length,
        adminUsers: users.filter(u => u.role === 'ADMIN').length,
        regularUsers: users.filter(u => u.role === 'USER').length,
      };
      
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const loadArtistStats = async () => {
    try {
      const artistsResponse = await artistAdminApi.getAllArtists(0, 1000); // Get all artists for stats
      const artists = artistsResponse.content || [];
      
      const statsData = {
        totalArtists: artists.length,
        painters: artists.filter(a => a.artistTypes?.includes('PAINTER')).length,
        sculptors: artists.filter(a => a.artistTypes?.includes('SCULPTOR')).length,
        multiType: artists.filter(a => a.artistTypes?.length > 1).length,
        withImages: artists.filter(a => a.imageUrl).length,
        withoutImages: artists.filter(a => !a.imageUrl).length,
        recentArtists: artists.filter(a => {
          const created = new Date(a.created);
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          return created > weekAgo;
        }).length,
        bilingualArtists: artists.filter(a => a.artistNameEn && a.artistNameKa).length,
      };
      
      setArtistStats(statsData);
    } catch (err) {
      console.error('Failed to load artist stats:', err);
    }
  };

  const loadItemStats = async () => {
    try {
      const itemsResponse = await itemAdminApi.getAllItems(0, 1000); // Get all items for stats
      const items = itemsResponse.content || [];
      
      const statsData = {
        totalItems: items.length,
        available: items.filter(i => i.itemStatus === 'AVAILABLE').length,
        sold: items.filter(i => i.itemStatus === 'SOLD').length,
        reserved: items.filter(i => i.itemStatus === 'RESERVED').length,
        unavailable: items.filter(i => i.itemStatus === 'UNAVAILABLE').length,
        totalValue: items.reduce((sum, item) => sum + (item.price || 0), 0),
        avgPrice: items.length > 0 ? items.reduce((sum, item) => sum + (item.price || 0), 0) / items.length : 0,
        recentItems: items.filter(i => {
          const published = new Date(i.publishDate);
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          return published > weekAgo;
        }).length,
      };
      
      setItemStats(statsData);
    } catch (err) {
      console.error('Failed to load item stats:', err);
    }
  };

  const loadOrderStats = async () => {
    try {
      // Order stats will be loaded by the AdminOrderStats component
      // This is just a placeholder for consistency
      setOrderStats({ loaded: true });
    } catch (err) {
      console.error('Failed to load order stats:', err);
    }
  };

  const loadAuctionStats = async () => {
    try {
      // Auction stats will be loaded by the AdminAuctionStats component
      // This is just a placeholder for consistency
      setAuctionStats({ loaded: true });
    } catch (err) {
      console.error('Failed to load auction stats:', err);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorDisplay message={error} />;
  }

  const tabs = [
    { id: 'overview', label: t('admin.dashboard.overview'), icon: '📊' },
    { id: 'users', label: t('admin.dashboard.users'), icon: '👥' },
    { id: 'artists', label: t('admin.dashboard.artists'), icon: '🎨' },
    { id: 'items', label: t('admin.dashboard.items'), icon: '🖼️' },
    { id: 'orders', label: t('admin.dashboard.orders'), icon: '📦' },
    { id: 'auctions', label: t('admin.dashboard.auctions'), icon: '🔨' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {t('admin.dashboard.title')}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                {t('admin.dashboard.subtitle')}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <AdminStats stats={stats} onRefresh={loadStats} />
            <AdminArtistStats stats={artistStats} onRefresh={loadArtistStats} />
            <AdminItemStats stats={itemStats} onRefresh={loadItemStats} />
            <AdminOrderStats stats={orderStats} onRefresh={loadOrderStats} />
            <AdminAuctionStats stats={auctionStats} onRefresh={loadAuctionStats} />
          </div>
        )}
        {activeTab === 'users' && (
          <AdminUserManagement onRefresh={loadStats} />
        )}
        {activeTab === 'artists' && (
          <AdminArtistManagement onRefresh={loadArtistStats} />
        )}
        {activeTab === 'items' && (
          <AdminItemManagement onRefresh={loadItemStats} />
        )}
        {activeTab === 'orders' && (
          <AdminOrderManagement onRefresh={loadOrderStats} />
        )}
        {activeTab === 'auctions' && (
          <AdminAuctionManagement onRefresh={loadAuctionStats} />
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
