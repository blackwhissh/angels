import React from 'react';
import { useTranslation } from 'react-i18next';
import Pagination from './Pagination';

const AdminItemTable = ({
  items,
  loading,
  onItemAction,
  currentPage,
  totalPages,
  totalElements,
  onPageChange,
  selectedItems = [],
  onSelectionChange
}) => {
  const { t } = useTranslation();

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  const formatPrice = (price) => {
    if (!price) return '-';
    return `$${price.toFixed(2)}`;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      AVAILABLE: { color: 'bg-green-100 text-green-800', text: t('admin.items.available') },
      UNAVAILABLE: { color: 'bg-gray-100 text-gray-800', text: t('admin.items.unavailable') },
      SOLD: { color: 'bg-red-100 text-red-800', text: t('admin.items.sold') },
      RESERVED: { color: 'bg-yellow-100 text-yellow-800', text: t('admin.items.reserved') },
      FOR_AUCTION: { color: 'bg-purple-100 text-purple-800', text: t('admin.items.forAuction') }
    };

    const config = statusConfig[status] || statusConfig.UNAVAILABLE;
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-2 text-gray-500">{t('admin.items.loading')}</p>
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
                  {t('admin.items.image')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('title')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.items.artist')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.items.price')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.items.medium')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.items.status')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.items.published')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.items.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {items.map((item) => (
                <tr key={item.itemId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex-shrink-0 h-16 w-16">
                      {item.imageUrl ? (
                        <img
                          className="h-16 w-16 rounded-lg object-cover"
                          src={item.imageUrl}
                          alt={item.titleEn || item.titleKa}
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-lg bg-gray-300 flex items-center justify-center">
                          <span className="text-gray-500 text-sm">🖼️</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="max-w-xs">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {item.titleEn || item.titleKa}
                      </div>
                      {item.titleEn && item.titleKa && (
                        <div className="text-sm text-gray-500 truncate">
                          {item.titleKa}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {item.artistEn || item.artistKa}
                    </div>
                    {item.artistEn && item.artistKa && item.artistEn !== item.artistKa && (
                      <div className="text-sm text-gray-500">
                        {item.artistKa}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatPrice(item.price)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {item.medium?.name || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(item.itemStatus)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(item.publishDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => onItemAction('view', item.itemId)}
                        className="text-blue-600 hover:text-blue-900"
                        title={t('admin.items.view')}
                      >
                        👁️
                      </button>
                      <button
                        onClick={() => onItemAction('edit', item.itemId)}
                        className="text-indigo-600 hover:text-indigo-900"
                        title={t('admin.items.edit')}
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => onItemAction('delete', item.itemId)}
                        className="text-red-600 hover:text-red-900"
                        title={t('admin.items.delete')}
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
        {items.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🖼️</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {t('admin.items.noItems')}
            </h3>
            <p className="text-gray-500">
              {t('admin.items.noItemsDesc')}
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
        {t('admin.items.showing')} {items.length} {t('admin.items.of')} {totalElements} {t('admin.items.items')}
      </div>
    </div>
  );
};

export default AdminItemTable;
