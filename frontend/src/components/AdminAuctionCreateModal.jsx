import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import auctionAdminApi from '../services/auctionAdminApi';
import itemAdminApi from '../services/itemAdminApi';

const AdminAuctionCreateModal = ({ isOpen, onClose, onSave }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    itemId: '',
    artistEn: '',
    artistKa: '',
    titleEn: '',
    titleKa: '',
    descriptionEn: '',
    descriptionKa: '',
    imageUrl: '',
    startTime: '',
    endTime: '',
    startPrice: '',
    reservePrice: '',
    bidIncrement: '',
    auctionStatus: 'SCHEDULED'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [items, setItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(false);

  // Helper function to format date for datetime-local input (uses local time, not UTC)
  const formatDateForInput = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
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
    if (isOpen) {
      loadItems();
      setError(null);
      // Set default times (1 hour from now for start, 7 days from now for end)
      const now = new Date();
      const startTime = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now
      console.log(startTime);
      const endTime = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days from now
      
      setFormData(prev => ({
        ...prev,
        startTime: formatDateForInput(startTime),
        endTime: formatDateForInput(endTime)
      }));
    }
  }, [isOpen]);

  const loadItems = async () => {
    try {
      setLoadingItems(true);
      const response = await itemAdminApi.getItemsByStatus('FOR_AUCTION', 0, 1000); // Get only FOR_AUCTION items
      setItems(response.content || []);
    } catch (err) {
      console.error('Error loading items:', err);
      setError(t('adminAuctions.create.loadItemsError'));
    } finally {
      setLoadingItems(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Auto-fill item details when item is selected
    if (name === 'itemId' && value) {
      const selectedItem = items.find(item => (item?.itemId ?? item?.id)?.toString() === value);
      if (selectedItem) {
        setFormData(prev => ({
          ...prev,
          artistEn: selectedItem.artistEn || '',
          artistKa: selectedItem.artistKa || '',
          titleEn: selectedItem.titleEn || '',
          titleKa: selectedItem.titleKa || '',
          descriptionEn: selectedItem.descriptionEn || '',
          descriptionKa: selectedItem.descriptionKa || '',
          imageUrl: selectedItem.imageUrl || ''
        }));
      }
    } else if (name === 'itemId' && !value) {
      // Clear item details when no item is selected
      setFormData(prev => ({
        ...prev,
        artistEn: '',
        artistKa: '',
        titleEn: '',
        titleKa: '',
        descriptionEn: '',
        descriptionKa: '',
        imageUrl: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const auctionData = {
        itemId: parseInt(formData.itemId),
        artistEn: formData.artistEn,
        artistKa: formData.artistKa,
        titleEn: formData.titleEn,
        titleKa: formData.titleKa,
        descriptionEn: formData.descriptionEn,
        descriptionKa: formData.descriptionKa,
        imageUrl: formData.imageUrl,
        startTime: convertToISOString(formData.startTime),
        endTime: convertToISOString(formData.endTime),
        startPrice: parseInt(formData.startPrice),
        reservePrice: formData.reservePrice ? parseInt(formData.reservePrice) : null,
        bidIncrement: parseInt(formData.bidIncrement),
        auctionStatus: formData.auctionStatus
      };

      await onSave(auctionData);
      onClose();
    } catch (err) {
      console.error('Error creating auction:', err);
      setError(err.message || t('adminAuctions.create.saveError'));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setError(null);
    setFormData({
      itemId: '',
      artistEn: '',
      artistKa: '',
      titleEn: '',
      titleKa: '',
      descriptionEn: '',
      descriptionKa: '',
      imageUrl: '',
      startTime: '',
      endTime: '',
      startPrice: '',
      reservePrice: '',
      bidIncrement: '',
      auctionStatus: 'SCHEDULED'
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              {t('adminAuctions.create.title')}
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
            {/* Item Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('adminAuctions.create.selectItem')} *
              </label>
              <select
                name="itemId"
                value={formData.itemId}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={loadingItems}
              >
                <option value="">
                  {loadingItems 
                    ? t('adminAuctions.create.loadingItems') 
                    : items.length === 0 
                      ? 'No items available for auction (only FOR_AUCTION status items)'
                      : t('adminAuctions.create.selectItemPlaceholder')
                  }
                </option>
                {items.map((item) => (
                  <option key={(item?.itemId ?? item?.id)} value={(item?.itemId ?? item?.id)}>
                    {item.titleEn} - {item.artistEn}
                  </option>
                ))}
              </select>
              {items.length === 0 && !loadingItems && (
                <p className="mt-2 text-sm text-amber-600">
                  <strong>Note:</strong> Only items with FOR_AUCTION status are available for auction creation. 
                  Please update item status to FOR_AUCTION in the item management section.
                </p>
              )}
            </div>

            {/* Auto-populated fields note */}
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-blue-700">
                    <strong>Auto-Population:</strong> Only items with FOR_AUCTION status are shown. Item details (title, artist, description, and image) are automatically filled from the selected item. These fields are read-only and will be validated against the item entity.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Artist English */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.create.artistEn')} *
                </label>
                <input
                  type="text"
                  name="artistEn"
                  value={formData.artistEn}
                  onChange={handleInputChange}
                  required
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                  placeholder={t('adminAuctions.create.artistEnPlaceholder')}
                />
              </div>

              {/* Artist Georgian */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.create.artistKa')} *
                </label>
                <input
                  type="text"
                  name="artistKa"
                  value={formData.artistKa}
                  onChange={handleInputChange}
                  required
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                  placeholder={t('adminAuctions.create.artistKaPlaceholder')}
                />
              </div>

              {/* Title English */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.create.titleEn')} *
                </label>
                <input
                  type="text"
                  name="titleEn"
                  value={formData.titleEn}
                  onChange={handleInputChange}
                  required
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                  placeholder={t('adminAuctions.create.titleEnPlaceholder')}
                />
              </div>

              {/* Title Georgian */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.create.titleKa')} *
                </label>
                <input
                  type="text"
                  name="titleKa"
                  value={formData.titleKa}
                  onChange={handleInputChange}
                  required
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                  placeholder={t('adminAuctions.create.titleKaPlaceholder')}
                />
              </div>

              {/* Start Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.create.startPrice')} *
                </label>
                <input
                  type="number"
                  name="startPrice"
                  value={formData.startPrice}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={t('adminAuctions.create.startPricePlaceholder')}
                />
              </div>

              {/* Reserve Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.create.reservePrice')}
                </label>
                <input
                  type="number"
                  name="reservePrice"
                  value={formData.reservePrice}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={t('adminAuctions.create.reservePricePlaceholder')}
                />
              </div>

              {/* Bid Increment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.create.bidIncrement')} *
                </label>
                <input
                  type="number"
                  name="bidIncrement"
                  value={formData.bidIncrement}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={t('adminAuctions.create.bidIncrementPlaceholder')}
                />
              </div>

              {/* Auction Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.create.status')} *
                </label>
                <select
                  name="auctionStatus"
                  value={formData.auctionStatus}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="SCHEDULED">{t('adminAuctions.status.scheduled')}</option>
                  <option value="ACTIVE">{t('adminAuctions.status.active')}</option>
                </select>
              </div>

              {/* Start Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.create.startTime')} *
                </label>
                <input
                  type="datetime-local"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* End Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('adminAuctions.create.endTime')} *
                </label>
                <input
                  type="datetime-local"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Image URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('adminAuctions.create.imageUrl')} *
              </label>
              <input
                type="url"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleInputChange}
                required
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                placeholder={t('adminAuctions.create.imageUrlPlaceholder')}
              />
            </div>

            {/* Description English */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('adminAuctions.create.descriptionEn')} *
              </label>
              <textarea
                name="descriptionEn"
                value={formData.descriptionEn}
                onChange={handleInputChange}
                required
                readOnly
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                placeholder={t('adminAuctions.create.descriptionEnPlaceholder')}
              />
            </div>

            {/* Description Georgian */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('adminAuctions.create.descriptionKa')} *
              </label>
              <textarea
                name="descriptionKa"
                value={formData.descriptionKa}
                onChange={handleInputChange}
                required
                readOnly
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                placeholder={t('adminAuctions.create.descriptionKaPlaceholder')}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                {t('adminAuctions.create.cancel')}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                )}
                {t('adminAuctions.create.create')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminAuctionCreateModal;

