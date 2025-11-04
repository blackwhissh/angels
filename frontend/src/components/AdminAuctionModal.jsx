import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import auctionAdminApi from '../services/auctionAdminApi';
import ConfirmationModal from './ConfirmationModal';

const AdminAuctionModal = ({ auction, isOpen, onClose, onCloseAuction, onDelete, onEdit }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [auctionDetails, setAuctionDetails] = useState(null);
  const [auctionBids, setAuctionBids] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('details');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (isOpen && auction) {
      loadAuctionDetails();
    }
  }, [isOpen, auction]);

  const loadAuctionDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const details = await auctionAdminApi.getAuctionDetails(auction.auctionId);
      setAuctionDetails(details);
      
      // Also load bids
      try {
        const bids = await auctionAdminApi.getAuctionBids(auction.auctionId);
        setAuctionBids(bids);
      } catch (bidErr) {
        console.warn('Could not load bids:', bidErr);
        setAuctionBids([]);
      }
    } catch (err) {
      console.error('Error loading auction details:', err);
      setError(err.message || t('adminAuctions.details.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleCloseAuction = async () => {
    try {
      await onCloseAuction(auction);
      onClose();
    } catch (err) {
      console.error('Error closing auction:', err);
    }
  };

  const handleDelete = async () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      await onDelete(auction);
      setShowDeleteConfirm(false);
      onClose();
    } catch (err) {
      console.error('Error deleting auction:', err);
      setError(err.message || t('adminAuctions.details.deleteError'));
    }
  };

  const handleEdit = () => {
    onClose();
    onEdit(auction);
  };

  const handleItemClick = (itemId) => {
    onClose();
    navigate(`/item/get/${itemId}`);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const formatPrice = (price) => {
    return price ? `$${price.toFixed(2)}` : '-';
  };

  const getStatusBadge = (status) => {
    const baseClasses = "px-3 py-1 rounded-full text-sm font-medium";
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-6xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              {t('adminAuctions.details.title')} #{auction?.auctionId}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 mb-6">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('details')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'details'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {t('adminAuctions.details.tabs.details')}
              </button>
              <button
                onClick={() => setActiveTab('bids')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'bids'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {t('adminAuctions.details.tabs.bids')} ({auctionBids.length})
              </button>
            </nav>
          </div>

          {loading && (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">{t('adminAuctions.details.loading')}</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
              <p className="text-red-600">{error}</p>
              <button
                onClick={loadAuctionDetails}
                className="mt-2 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
              >
                {t('adminAuctions.details.retry')}
              </button>
            </div>
          )}

          {auctionDetails && !loading && (
            <>
              {activeTab === 'details' && (
                <div className="space-y-6">
                  {/* Auction Summary */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-md font-semibold text-gray-900 mb-3">
                      {t('adminAuctions.details.summary')}
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          {t('adminAuctions.details.auctionId')}
                        </label>
                        <p className="mt-1 text-sm text-gray-900">#{auctionDetails.auctionId}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          {t('adminAuctions.details.status')}
                        </label>
                        <div className="mt-1">
                          <span className={getStatusBadge(auctionDetails.status)}>
                            {t(`adminAuctions.status.${auctionDetails.status?.toLowerCase()}`)}
                          </span>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          {t('adminAuctions.details.startTime')}
                        </label>
                        <p className="mt-1 text-sm text-gray-900">
                          {formatDate(auctionDetails.startTime)}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          {t('adminAuctions.details.endTime')}
                        </label>
                        <p className="mt-1 text-sm text-gray-900">
                          {formatDate(auctionDetails.endTime)}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          {t('adminAuctions.details.currentBid')}
                        </label>
                        <p className="mt-1 text-sm text-gray-900">
                          {formatPrice(auctionDetails.currentMaxBidPrice)}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          {t('adminAuctions.details.finalPrice')}
                        </label>
                        <p className="mt-1 text-sm text-gray-900">
                          {formatPrice(auctionDetails.finalPrice)}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          {t('adminAuctions.details.winnerUserId')}
                        </label>
                        <p className="mt-1 text-sm text-gray-900">
                          {auctionDetails.winnerUserId || '-'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Item Details */}
                  {auctionDetails.item && (
                    <div>
                      <h4 className="text-md font-semibold text-gray-900 mb-3">
                        {t('adminAuctions.details.itemDetails')}
                      </h4>
                      <div 
                        className="border rounded-lg p-4 cursor-pointer hover:bg-gray-50 hover:border-blue-300 transition-colors duration-200"
                        onClick={() => handleItemClick(auctionDetails.item.itemId)}
                        title={t('adminAuctions.details.clickToViewItem')}
                      >
                        <div className="flex items-center space-x-4">
                          {auctionDetails.item.imageUrl && (
                            <img
                              src={auctionDetails.item.imageUrl}
                              alt={auctionDetails.item.titleEn}
                              className="w-16 h-16 object-cover rounded-lg"
                            />
                          )}
                          <div className="flex-1">
                            <h5 className="text-sm font-medium text-gray-900 hover:text-blue-600">
                              {auctionDetails.item.titleEn}
                            </h5>
                            {auctionDetails.item.titleKa && (
                              <p className="text-sm text-gray-600">
                                {auctionDetails.item.titleKa}
                              </p>
                            )}
                            <p className="text-sm text-gray-500">
                              {t('adminAuctions.details.by')} {auctionDetails.item.artistEn}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center text-xs text-blue-600">
                              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              {t('adminAuctions.details.viewItem')}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'bids' && (
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">
                    {t('adminAuctions.details.bidsHistory')} ({auctionBids.length})
                  </h4>
                  {auctionBids.length > 0 ? (
                    <div className="space-y-3">
                      {auctionBids.map((bid, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {t('adminAuctions.details.bidAmount')}: {formatPrice(bid.bidAmount)}
                              </p>
                              <p className="text-sm text-gray-500">
                                {t('adminAuctions.details.bidBy')}: User #{bid.userId}
                              </p>
                            </div>
                            <div className="text-sm text-gray-500">
                              {formatDate(bid.bidTime)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      {t('adminAuctions.details.noBids')}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Action Buttons */}
          {auctionDetails && (
            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
              {auctionDetails.status === 'ACTIVE' && (
                <button
                  onClick={handleCloseAuction}
                  className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700"
                >
                  {t('adminAuctions.details.closeAuction')}
                </button>
              )}
              {(auctionDetails.status === 'ENDED' || auctionDetails.status === 'CLOSED') && (
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  {t('adminAuctions.details.deleteAuction')}
                </button>
              )}
              <button
                onClick={handleEdit}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                {t('adminAuctions.details.editAuction')}
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                {t('adminAuctions.details.close')}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDelete}
        title={t('adminAuctions.details.confirmDelete')}
        message={t('adminAuctions.details.deleteMessage', 'Are you sure you want to delete this auction? This action cannot be undone.')}
        variant="danger"
      />
    </div>
  );
};

export default AdminAuctionModal;
