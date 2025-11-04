import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

const AdminItemModal = ({ item, artists, mediums, onClose, onSave }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    titleEn: '',
    titleKa: '',
    descriptionEn: '',
    descriptionKa: '',
    size: '',
    mediumId: '',
    price: '',
    artistEn: '',
    artistKa: '',
    artistId: '',
    paintedDate: '',
    imageFile: null,
    existingImageUrl: '',
    itemStatus: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [artistSearchTerm, setArtistSearchTerm] = useState('');
  const [showArtistDropdown, setShowArtistDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (item) {
      setFormData({
        titleEn: item.titleEn || '',
        titleKa: item.titleKa || '',
        descriptionEn: item.descriptionEn || '',
        descriptionKa: item.descriptionKa || '',
        size: item.size || '',
        mediumId: item.medium?.id || '',
        price: item.price || '',
        artistEn: item.artistEn || '',
        artistKa: item.artistKa || '',
        artistId: item.artistId || '',
        paintedDate: item.paintedDate ? new Date(item.paintedDate).toISOString().split('T')[0] : '',
        imageFile: null,
        existingImageUrl: item.imageUrl || '',
        itemStatus: item.itemStatus || ''
      });
      setArtistSearchTerm(item.artistEn || '');
    } else {
      setFormData({
        titleEn: '',
        titleKa: '',
        descriptionEn: '',
        descriptionKa: '',
        size: '',
        mediumId: '',
        price: '',
        artistEn: '',
        artistKa: '',
        artistId: '',
        paintedDate: '',
        imageFile: null,
        existingImageUrl: '',
        itemStatus: ''
      });
    }
    setErrors({});
  }, [item]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowArtistDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData(prev => ({
      ...prev,
      imageFile: file,
      existingImageUrl: '' // Clear existing image when new file is selected
    }));
  };

  const handleArtistSelect = (artist) => {
    setFormData(prev => ({
      ...prev,
      artistEn: artist.artistNameEn,
      artistKa: artist.artistNameKa,
      artistId: artist.artistId
    }));
    setArtistSearchTerm(artist.artistNameEn);
    setShowArtistDropdown(false);
  };

  const filteredArtists = artists.filter(artist =>
    artist.artistNameEn?.toLowerCase().includes(artistSearchTerm.toLowerCase()) ||
    artist.artistNameKa?.toLowerCase().includes(artistSearchTerm.toLowerCase())
  );

  const validateForm = () => {
    const newErrors = {};

    if (!formData.titleEn.trim()) {
      newErrors.titleEn = t('admin.items.errors.titleEnRequired');
    }

    if (!formData.titleKa.trim()) {
      newErrors.titleKa = t('admin.items.errors.titleKaRequired');
    }

    if (!formData.descriptionEn.trim()) {
      newErrors.descriptionEn = t('admin.items.errors.descriptionEnRequired');
    }

    if (!formData.descriptionKa.trim()) {
      newErrors.descriptionKa = t('admin.items.errors.descriptionKaRequired');
    }

    if (!formData.size.trim()) {
      newErrors.size = t('admin.items.errors.sizeRequired');
    }

    if (!formData.mediumId) {
      newErrors.medium = t('admin.items.errors.mediumRequired');
    }

    if (!formData.price || formData.price <= 0) {
      newErrors.price = t('admin.items.errors.priceRequired');
    }

    if (!formData.artistEn.trim()) {
      newErrors.artistEn = t('admin.items.errors.artistEnRequired');
    }

    if (!formData.artistKa.trim()) {
      newErrors.artistKa = t('admin.items.errors.artistKaRequired');
    }

    if (!formData.paintedDate) {
      newErrors.paintedDate = t('admin.items.errors.paintedDateRequired');
    }

    if (!formData.itemStatus) {
      newErrors.itemStatus = t('admin.items.errors.statusRequired');
    }

    if (!item && !formData.imageFile && !formData.existingImageUrl) {
      newErrors.image = t('admin.items.errors.imageRequired');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const submitData = {
        ...formData,
        price: parseFloat(formData.price)
      };
      await onSave(submitData);
    } catch (error) {
      console.error('Error saving item:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const isEditMode = !!item;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 md:w-4/5 lg:w-3/4 xl:w-2/3 shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
        <div className="mt-3">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-gray-900">
              {isEditMode ? t('admin.items.editItem') : t('admin.items.addItem')}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.items.titleEn')} *
                </label>
                <input
                  type="text"
                  name="titleEn"
                  value={formData.titleEn}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.titleEn ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('admin.items.titleEnPlaceholder')}
                />
                {errors.titleEn && (
                  <p className="text-red-500 text-xs mt-1">{errors.titleEn}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.items.titleKa')} *
                </label>
                <input
                  type="text"
                  name="titleKa"
                  value={formData.titleKa}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.titleKa ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('admin.items.titleKaPlaceholder')}
                />
                {errors.titleKa && (
                  <p className="text-red-500 text-xs mt-1">{errors.titleKa}</p>
                )}
              </div>
            </div>

            {/* Description Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.items.descriptionEn')} *
                </label>
                <textarea
                  name="descriptionEn"
                  value={formData.descriptionEn}
                  onChange={handleInputChange}
                  rows={4}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.descriptionEn ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('admin.items.descriptionEnPlaceholder')}
                />
                {errors.descriptionEn && (
                  <p className="text-red-500 text-xs mt-1">{errors.descriptionEn}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.items.descriptionKa')} *
                </label>
                <textarea
                  name="descriptionKa"
                  value={formData.descriptionKa}
                  onChange={handleInputChange}
                  rows={4}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.descriptionKa ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('admin.items.descriptionKaPlaceholder')}
                />
                {errors.descriptionKa && (
                  <p className="text-red-500 text-xs mt-1">{errors.descriptionKa}</p>
                )}
              </div>
            </div>

            {/* Artist Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.items.selectArtist')} *
                </label>
                <div className="relative" ref={dropdownRef}>
                  <input
                    type="text"
                    value={artistSearchTerm}
                    onChange={(e) => {
                      setArtistSearchTerm(e.target.value);
                      setShowArtistDropdown(true);
                    }}
                    onFocus={() => setShowArtistDropdown(true)}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.artistEn ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder={t('admin.items.searchArtistPlaceholder')}
                  />
                  
                  {/* Hidden inputs for form submission */}
                  <input
                    type="hidden"
                    name="artistEn"
                    value={formData.artistEn}
                  />
                  <input
                    type="hidden"
                    name="artistKa"
                    value={formData.artistKa}
                  />
                  
                  {/* Dropdown */}
                  {showArtistDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                      {filteredArtists.length > 0 ? (
                        filteredArtists.map((artist, index) => (
                          <div
                            key={index}
                            onClick={() => handleArtistSelect(artist)}
                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                          >
                            <div className="font-medium text-gray-900">
                              {artist.artistNameEn}
                            </div>
                            {artist.artistNameKa && (
                              <div className="text-sm text-gray-500">
                                {artist.artistNameKa}
                              </div>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-gray-500">
                          {t('admin.items.noArtistsFound')}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {errors.artistEn && (
                  <p className="text-red-500 text-xs mt-1">{errors.artistEn}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.items.artistKa')} (Auto-filled)
                </label>
                <input
                  type="text"
                  value={formData.artistKa}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600"
                  placeholder={t('admin.items.artistKaAutoFill')}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {t('admin.items.artistKaAutoFillDesc')}
                </p>
              </div>
            </div>

            {/* Size, Medium, Price, Painted Date */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.items.size')} *
                </label>
                <input
                  type="text"
                  name="size"
                  value={formData.size}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.size ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('admin.items.sizePlaceholder')}
                />
                {errors.size && (
                  <p className="text-red-500 text-xs mt-1">{errors.size}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.items.medium')} *
                </label>
                <select
                  name="mediumId"
                  value={formData.mediumId}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.medium ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">{t('admin.items.selectMedium')}</option>
                  {mediums.map((medium) => (
                    <option key={medium.id} value={medium.id}>{medium.name}</option>
                  ))}
                </select>
                {errors.medium && (
                  <p className="text-red-500 text-xs mt-1">{errors.medium}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.items.price')} *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.price ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('admin.items.pricePlaceholder')}
                />
                {errors.price && (
                  <p className="text-red-500 text-xs mt-1">{errors.price}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.items.paintedDate')} *
                </label>
                <input
                  type="date"
                  name="paintedDate"
                  value={formData.paintedDate}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.paintedDate ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.paintedDate && (
                  <p className="text-red-500 text-xs mt-1">{errors.paintedDate}</p>
                )}
              </div>
            </div>

            {/* Status Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('admin.items.status')} {!isEditMode && '*'}
              </label>
              <select
                name="itemStatus"
                value={formData.itemStatus}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.itemStatus ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">{t('admin.items.selectStatus')}</option>
                <option value="AVAILABLE">{t('admin.items.available')}</option>
                <option value="SOLD">{t('admin.items.sold')}</option>
                <option value="RESERVED">{t('admin.items.reserved')}</option>
                <option value="UNAVAILABLE">{t('admin.items.unavailable')}</option>
                <option value="FOR_AUCTION">{t('admin.items.forAuction')}</option>
              </select>
              {errors.itemStatus && (
                <p className="text-red-500 text-xs mt-1">{errors.itemStatus}</p>
              )}
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('admin.items.image')} {!isEditMode && '*'}
              </label>
              
              {/* Current Image Display */}
              {formData.existingImageUrl && !formData.imageFile && (
                <div className="mb-4">
                  <img
                    src={formData.existingImageUrl}
                    alt="Current item image"
                    className="h-32 w-32 object-cover rounded-lg border"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {t('admin.items.currentImage')}
                  </p>
                </div>
              )}

              {/* New Image Preview */}
              {formData.imageFile && (
                <div className="mb-4">
                  <img
                    src={URL.createObjectURL(formData.imageFile)}
                    alt="New item image"
                    className="h-32 w-32 object-cover rounded-lg border"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {t('admin.items.newImage')}
                  </p>
                </div>
              )}

              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.image ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.image && (
                <p className="text-red-500 text-xs mt-1">{errors.image}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                {t('admin.items.imageHint')}
              </p>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {t('admin.items.cancel')}
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {t('admin.items.saving')}
                  </span>
                ) : (
                  isEditMode ? t('admin.items.update') : t('admin.items.create')
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminItemModal;
