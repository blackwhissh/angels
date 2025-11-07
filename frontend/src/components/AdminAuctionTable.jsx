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

  const formatDateWithTimeBelow = (dateString) => {
    if (!dateString) return { date: '-', time: '' };
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString()
    };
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
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <div className="inline-block min-w-full align-middle">
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200" style={{ minWidth: '1200px' }}>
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
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {t('adminAuctions.table.auctionId')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {t('adminAuctions.table.title')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {t('adminAuctions.table.artist')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {t('adminAuctions.table.currentBid')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {t('adminAuctions.table.status')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {t('adminAuctions.table.startTime')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {t('adminAuctions.table.endTime')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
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
                    {auction.artistEn || auction.item?.artistEn || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatPrice(auction.currentMaxBidPrice)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={getStatusBadge(auction.status)}>
                      {t(`adminAuctions.status.${auction.status?.toLowerCase()}`)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {(() => {
                      const { date, time } = formatDateWithTimeBelow(auction.startTime);
                      return (
                        <div className="flex flex-col">
                          <span className="whitespace-nowrap">{date}</span>
                          {time && <span className="text-xs text-gray-400 whitespace-nowrap">{time}</span>}
                        </div>
                      );
                    })()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {(() => {
                      const { date, time } = formatDateWithTimeBelow(auction.endTime);
                      return (
                        <div className="flex flex-col">
                          <span className="whitespace-nowrap">{date}</span>
                          {time && <span className="text-xs text-gray-400 whitespace-nowrap">{time}</span>}
                        </div>
                      );
                    })()}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium">
                    <div className="flex flex-col space-y-1">
                      <button
                        onClick={() => onViewDetails(auction)}
                        className="text-blue-600 hover:text-blue-900 whitespace-nowrap text-left"
                      >
                        {t('adminAuctions.table.viewDetails')}
                      </button>
                      <button
                        onClick={() => onEdit(auction)}
                        className="text-green-600 hover:text-green-900 whitespace-nowrap text-left"
                      >
                        {t('adminAuctions.table.edit')}
                      </button>
                      {auction.status === 'ACTIVE' && (
                        <button
                          onClick={() => onClose(auction)}
                          className="text-orange-600 hover:text-orange-900 whitespace-nowrap text-left"
                        >
                          {t('adminAuctions.table.close')}
                        </button>
                      )}
                      {(auction.status === 'ENDED' || auction.status === 'CLOSED') && (
                        <button
                          onClick={() => onDelete(auction)}
                          className="text-red-600 hover:text-red-900 whitespace-nowrap text-left"
                        >
                          {t('adminAuctions.table.delete')}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAuctionTable;
