import React from 'react';
import { useTranslation } from 'react-i18next';
import Pagination from './Pagination';

const AdminArtistTable = ({
  artists,
  loading,
  onArtistAction,
  currentPage,
  totalPages,
  totalElements,
  onPageChange
}) => {
  const { t } = useTranslation();

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  const getArtistTypesBadge = (types) => {
    if (!types || types.length === 0) return '-';
    
    return (
      <div className="flex flex-wrap gap-1">
        {types.map((type, index) => (
          <span
            key={index}
            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
          >
            {type === 'PAINTER' ? t('admin.artists.painter') : t('admin.artists.sculptor')}
          </span>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-2 text-gray-500">{t('admin.artists.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.artists.image')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.artists.artist')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.artists.types')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.artists.bio')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.artists.created')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.artists.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {artists.map((artist) => (
                <tr key={artist.artistId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex-shrink-0 h-12 w-12">
                      {artist.imageUrl ? (
                        <img
                          className="h-12 w-12 rounded-lg object-cover"
                          src={artist.imageUrl}
                          alt={artist.artistNameEn || artist.artistNameKa}
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-lg bg-gray-300 flex items-center justify-center">
                          <span className="text-gray-500 text-sm">🎨</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {artist.artistNameEn || artist.artistNameKa}
                      </div>
                      {artist.artistNameEn && artist.artistNameKa && (
                        <div className="text-sm text-gray-500">
                          {artist.artistNameKa}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getArtistTypesBadge(artist.artistTypes)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                      {artist.artistBioEn || artist.artistBioKa || '-'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(artist.created)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => onArtistAction('view', artist.artistId)}
                        className="text-blue-600 hover:text-blue-900"
                        title={t('admin.artists.view')}
                      >
                        👁️
                      </button>
                      <button
                        onClick={() => onArtistAction('edit', artist.artistId)}
                        className="text-indigo-600 hover:text-indigo-900"
                        title={t('admin.artists.edit')}
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => onArtistAction('delete', artist.artistId)}
                        className="text-red-600 hover:text-red-900"
                        title={t('admin.artists.delete')}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {artists.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🎨</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {t('admin.artists.noArtists')}
            </h3>
            <p className="text-gray-500">
              {t('admin.artists.noArtistsDesc')}
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}

      {/* Summary */}
      <div className="text-sm text-gray-500 text-center">
        {t('admin.artists.showing')} {artists.length} {t('admin.artists.of')} {totalElements} {t('admin.artists.artists')}
      </div>
    </div>
  );
};

export default AdminArtistTable;
