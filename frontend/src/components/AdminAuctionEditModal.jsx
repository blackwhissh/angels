import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const AdminAuctionEditModal = ({ auction, isOpen, onClose, onSave }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    startPrice: '',
    reservePrice: '',
    bidIncrement: '',
    startTime: '',
    endTime: '',
    auctionStatus: '',
    descriptionEn: '',
    descriptionKa: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Helper function to convert ISO string to datetime-local format (extracts UTC time without conversion)
  const formatISOForInput = (isoString) => {
    // ISO format: "YYYY-MM-DDTHH:mm:ss.sssZ"
    // datetime-local format: "YYYY-MM-DDTHH:mm"
    // Extract the date and time part directly (treat as UTC, no conversion)
    if (!isoString) return '';
    return isoString.slice(0, 16);
  };

  // Helper function to convert datetime-local string to ISO string (treats input as UTC, no timezone conversion)
  const convertToISOString = (datetimeLocalString) => {
    // datetime-local format: "YYYY-MM-DDTHH:mm"
    // We need to convert it to ISO format: "YYYY-MM-DDTHH:mm:ss.sssZ"
    // Treat the input as UTC (no timezone conversion)
    if (!datetimeLocalString) return null;
    return `${datetimeLocalString}:00.000Z`;
  };

  useEffect(() => {
    if (isOpen && auction) {
      setFormData({
        startPrice: auction.startPrice || '',
        reservePrice: auction.reservePrice || '',
        bidIncrement: auction.bidIncrement || '',
        startTime: formatISOForInput(auction.startTime),
        endTime: formatISOForInput(auction.endTime),
        auctionStatus: auction.status || '',
        descriptionEn: auction.descriptionEn || '',
        descriptionKa: auction.descriptionKa || ''
      });
      setError(null);
    }
  }, [isOpen, auction]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Prepare update data - only include fields that have values
      const updateData = {};
      
      if (formData.startPrice) updateData.startPrice = parseFloat(formData.startPrice);
      if (formData.reservePrice) updateData.reservePrice = parseFloat(formData.reservePrice);
      if (formData.bidIncrement) updateData.bidIncrement = parseFloat(formData.bidIncrement);
      if (formData.startTime) updateData.startTime = convertToISOString(formData.startTime);
      if (formData.endTime) updateData.endTime = convertToISOString(formData.endTime);
      if (formData.auctionStatus) updateData.auctionStatus = formData.auctionStatus;
      if (formData.descriptionEn) updateData.descriptionEn = formData.descriptionEn;
      if (formData.descriptionKa) updateData.descriptionKa = formData.descriptionKa;

      await onSave(auction.auctionId, updateData);
      onClose();
    } catch (err) {
      console.error('Error updating auction:', err);
      setError(err.message || t('adminAuctions.edit.saveError'));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              {t('adminAuctions.edit.title')} #{auction?.auctionId}
            </h3>
            <button
              onClick={handleCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Start Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.edit.startPrice')}
                </label>
                <input
                  type="number"
                  name="startPrice"
                  value={formData.startPrice}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={t('adminAuctions.edit.startPricePlaceholder')}
                />
              </div>

              {/* Reserve Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.edit.reservePrice')}
                </label>
                <input
                  type="number"
                  name="reservePrice"
                  value={formData.reservePrice}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={t('adminAuctions.edit.reservePricePlaceholder')}
                />
              </div>

              {/* Bid Increment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.edit.bidIncrement')}
                </label>
                <input
                  type="number"
                  name="bidIncrement"
                  value={formData.bidIncrement}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={t('adminAuctions.edit.bidIncrementPlaceholder')}
                />
              </div>

              {/* Auction Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.edit.status')}
                </label>
                <select
                  name="auctionStatus"
                  value={formData.auctionStatus}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{t('adminAuctions.edit.selectStatus')}</option>
                  <option value="SCHEDULED">{t('adminAuctions.status.scheduled')}</option>
                  <option value="ACTIVE">{t('adminAuctions.status.active')}</option>
                  <option value="ENDED">{t('adminAuctions.status.ended')}</option>
                  <option value="CLOSED">{t('adminAuctions.status.closed')}</option>
                </select>
              </div>

              {/* Start Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.edit.startTime')}
                </label>
                <input
                  type="datetime-local"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* End Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.edit.endTime')}
                </label>
                <input
                  type="datetime-local"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Description English */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('adminAuctions.edit.descriptionEn')}
              </label>
              <textarea
                name="descriptionEn"
                value={formData.descriptionEn}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={t('adminAuctions.edit.descriptionEnPlaceholder')}
              />
            </div>

            {/* Description Georgian */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('adminAuctions.edit.descriptionKa')}
              </label>
              <textarea
                name="descriptionKa"
                value={formData.descriptionKa}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={t('adminAuctions.edit.descriptionKaPlaceholder')}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                {t('adminAuctions.edit.cancel')}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                )}
                {t('adminAuctions.edit.save')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminAuctionEditModal;

