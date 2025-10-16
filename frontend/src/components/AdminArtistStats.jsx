import React from 'react';
import { useTranslation } from 'react-i18next';

const AdminArtistStats = ({ stats, onRefresh }) => {
  const { t } = useTranslation();

  if (!stats) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">{t('admin.artists.stats.loading')}</p>
      </div>
    );
  }

  const statCards = [
    {
      title: t('admin.artists.stats.totalArtists'),
      value: stats.totalArtists,
      icon: '🎨',
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: t('admin.artists.stats.painters'),
      value: stats.painters,
      icon: '🖌️',
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: t('admin.artists.stats.sculptors'),
      value: stats.sculptors,
      icon: '🗿',
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: t('admin.artists.stats.multiType'),
      value: stats.multiType,
      icon: '🎭',
      color: 'bg-orange-500',
      textColor: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: t('admin.artists.stats.withImages'),
      value: stats.withImages,
      icon: '📸',
      color: 'bg-indigo-500',
      textColor: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
    },
    {
      title: t('admin.artists.stats.withoutImages'),
      value: stats.withoutImages,
      icon: '🖼️',
      color: 'bg-gray-500',
      textColor: 'text-gray-600',
      bgColor: 'bg-gray-50',
    },
    {
      title: t('admin.artists.stats.recentArtists'),
      value: stats.recentArtists,
      icon: '⭐',
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    {
      title: t('admin.artists.stats.bilingualArtists'),
      value: stats.bilingualArtists,
      icon: '🌐',
      color: 'bg-teal-500',
      textColor: 'text-teal-600',
      bgColor: 'bg-teal-50',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {t('admin.artists.stats.title')}
          </h2>
          <p className="text-gray-600">
            {t('admin.artists.stats.subtitle')}
          </p>
        </div>
        <button
          onClick={onRefresh}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <span>🔄</span>
          <span>{t('admin.artists.stats.refresh')}</span>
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
          {t('admin.artists.stats.quickActions')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl mb-2">🎨</div>
            <h4 className="font-medium text-gray-900">
              {t('admin.artists.stats.manageArtists')}
            </h4>
            <p className="text-sm text-gray-500 mt-1">
              {t('admin.artists.stats.manageArtistsDesc')}
            </p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl mb-2">📊</div>
            <h4 className="font-medium text-gray-900">
              {t('admin.artists.stats.viewAnalytics')}
            </h4>
            <p className="text-sm text-gray-500 mt-1">
              {t('admin.artists.stats.viewAnalyticsDesc')}
            </p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl mb-2">🖼️</div>
            <h4 className="font-medium text-gray-900">
              {t('admin.artists.stats.manageImages')}
            </h4>
            <p className="text-sm text-gray-500 mt-1">
              {t('admin.artists.stats.manageImagesDesc')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminArtistStats;
