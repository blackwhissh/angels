import React from 'react';
import { useTranslation } from 'react-i18next';

const AdminAuctionTable = ({ 
  auctions, 
  onClose, 
  onDelete, 
  onEdit,
  onViewDetails,
  selectedItems = [], 
  onSelectionChange 
}) => {
  const { t } = useTranslation();

  const getStatusBadge = (status) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    switch (status) {
      case 'SCHEDULED':
        return `${baseClasses} bg-gray-100 text-gray-800`;
      case 'ACTIVE':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'ENDED':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'CLOSED':
        return `${baseClasses} bg-indigo-100 text-indigo-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const formatPrice = (price) => {
    return price ? `$${price.toFixed(2)}` : '-';
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      onSelectionChange(auctions.map(auction => auction.auctionId));
    } else {
      onSelectionChange([]);
    }
  };

  const handleSelectItem = (auctionId, checked) => {
    if (checked) {
      onSelectionChange([...selectedItems, auctionId]);
    } else {
      onSelectionChange(selectedItems.filter(id => id !== auctionId));
    }
  };

  const isAllSelected = auctions.length > 0 && selectedItems.length === auctions.length;
  const isIndeterminate = selectedItems.length > 0 && selectedItems.length < auctions.length;

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-md">
      <div className="px-4 py-5 sm:p-6">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    ref={input => {
                      if (input) input.indeterminate = isIndeterminate;
                    }}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminAuctions.table.auctionId')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminAuctions.table.title')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminAuctions.table.artist')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminAuctions.table.currentBid')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminAuctions.table.status')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminAuctions.table.startTime')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminAuctions.table.endTime')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminAuctions.table.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {auctions.map((auction) => (
                <tr key={auction.auctionId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(auction.auctionId)}
                      onChange={(e) => handleSelectItem(auction.auctionId, e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{auction.auctionId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      {auction.item?.imageUrl && (
                        <img
                          src={auction.item.imageUrl}
                          alt={auction.titleEn}
                          className="w-8 h-8 rounded-full object-cover mr-3"
                        />
                      )}
                      <div>
                        <div className="font-medium">{auction.titleEn}</div>
                        {auction.titleKa && (
                          <div className="text-gray-500 text-xs">{auction.titleKa}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {auction.artistEn}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatPrice(auction.currentMaxBidPrice)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={getStatusBadge(auction.status)}>
                      {t(`adminAuctions.status.${auction.status?.toLowerCase()}`)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(auction.startTime)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(auction.endTime)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => onViewDetails(auction)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      {t('adminAuctions.table.viewDetails')}
                    </button>
                    <button
                      onClick={() => onEdit(auction)}
                      className="text-green-600 hover:text-green-900"
                    >
                      {t('adminAuctions.table.edit')}
                    </button>
                    {auction.status === 'ACTIVE' && (
                      <button
                        onClick={() => onClose(auction)}
                        className="text-orange-600 hover:text-orange-900"
                      >
                        {t('adminAuctions.table.close')}
                      </button>
                    )}
                    {(auction.status === 'ENDED' || auction.status === 'CLOSED') && (
                      <button
                        onClick={() => onDelete(auction)}
                        className="text-red-600 hover:text-red-900"
                      >
                        {t('adminAuctions.table.delete')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminAuctionTable;
