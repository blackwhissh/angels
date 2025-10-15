import React from 'react';
import { useTranslation } from 'react-i18next';

const AdminStats = ({ stats, onRefresh }) => {
  const { t } = useTranslation();

  if (!stats) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">{t('admin.stats.loading')}</p>
      </div>
    );
  }

  const statCards = [
    {
      title: t('admin.stats.totalUsers'),
      value: stats.totalUsers,
      icon: '👥',
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: t('admin.stats.activeUsers'),
      value: stats.activeUsers,
      icon: '✅',
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: t('admin.stats.inactiveUsers'),
      value: stats.inactiveUsers,
      icon: '❌',
      color: 'bg-red-500',
      textColor: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      title: t('admin.stats.verifiedUsers'),
      value: stats.verifiedUsers,
      icon: '📧',
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: t('admin.stats.unverifiedUsers'),
      value: stats.unverifiedUsers,
      icon: '📮',
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    {
      title: t('admin.stats.adminUsers'),
      value: stats.adminUsers,
      icon: '👑',
      color: 'bg-indigo-500',
      textColor: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
    },
    {
      title: t('admin.stats.regularUsers'),
      value: stats.regularUsers,
      icon: '👤',
      color: 'bg-gray-500',
      textColor: 'text-gray-600',
      bgColor: 'bg-gray-50',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {t('admin.stats.title')}
          </h2>
          <p className="text-gray-600">
            {t('admin.stats.subtitle')}
          </p>
        </div>
        <button
          onClick={onRefresh}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <span>🔄</span>
          <span>{t('admin.stats.refresh')}</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className={`${stat.bgColor} rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`${stat.textColor} text-sm font-medium`}>
                  {stat.title}
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stat.value}
                </p>
              </div>
              <div className={`${stat.color} rounded-full p-3`}>
                <span className="text-2xl">{stat.icon}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {t('admin.stats.quickActions')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl mb-2">👥</div>
            <h4 className="font-medium text-gray-900">
              {t('admin.stats.manageUsers')}
            </h4>
            <p className="text-sm text-gray-500 mt-1">
              {t('admin.stats.manageUsersDesc')}
            </p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl mb-2">📊</div>
            <h4 className="font-medium text-gray-900">
              {t('admin.stats.viewAnalytics')}
            </h4>
            <p className="text-sm text-gray-500 mt-1">
              {t('admin.stats.viewAnalyticsDesc')}
            </p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl mb-2">⚙️</div>
            <h4 className="font-medium text-gray-900">
              {t('admin.stats.systemSettings')}
            </h4>
            <p className="text-sm text-gray-500 mt-1">
              {t('admin.stats.systemSettingsDesc')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminStats;
