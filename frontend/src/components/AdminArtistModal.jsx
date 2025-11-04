import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const AdminArtistModal = ({ artist, onClose, onSave }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    artistNameEn: '',
    artistNameKa: '',
    artistBioEn: '',
    artistBioKa: '',
    artistTypes: [],
    imageFile: null,
    existingImageUrl: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (artist) {
      setFormData({
        artistNameEn: artist.artistNameEn || '',
        artistNameKa: artist.artistNameKa || '',
        artistBioEn: artist.artistBioEn || '',
        artistBioKa: artist.artistBioKa || '',
        artistTypes: artist.artistTypes || [],
        imageFile: null,
        existingImageUrl: artist.imageUrl || ''
      });
    } else {
      setFormData({
        artistNameEn: '',
        artistNameKa: '',
        artistBioEn: '',
        artistBioKa: '',
        artistTypes: [],
        imageFile: null,
        existingImageUrl: ''
      });
    }
    setErrors({});
  }, [artist]);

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

  const handleTypeChange = (type) => {
    setFormData(prev => ({
      ...prev,
      artistTypes: prev.artistTypes.includes(type)
        ? prev.artistTypes.filter(t => t !== type)
        : [...prev.artistTypes, type]
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.artistNameEn.trim() && !formData.artistNameKa.trim()) {
      newErrors.artistName = t('admin.artists.errors.nameRequired');
    }

    if (!artist && !formData.imageFile && !formData.existingImageUrl) {
      newErrors.image = t('admin.artists.errors.imageRequired');
    }

    if (formData.artistTypes.length === 0) {
      newErrors.artistTypes = t('admin.artists.errors.typesRequired');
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
      await onSave(formData);
    } catch (error) {
      console.error('Error saving artist:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const isEditMode = !!artist;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-2/3 xl:w-1/2 shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
        <div className="mt-3">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-gray-900">
              {isEditMode ? t('admin.artists.editArtist') : t('admin.artists.addArtist')}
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
            {/* Artist Names */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.artists.nameEn')} *
                </label>
                <input
                  type="text"
                  name="artistNameEn"
                  value={formData.artistNameEn}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.artistName ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('admin.artists.nameEnPlaceholder')}
                />
                {errors.artistName && (
                  <p className="text-red-500 text-xs mt-1">{errors.artistName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.artists.nameKa')}
                </label>
                <input
                  type="text"
                  name="artistNameKa"
                  value={formData.artistNameKa}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={t('admin.artists.nameKaPlaceholder')}
                />
              </div>
            </div>

            {/* Artist Bios */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.artists.bioEn')}
                </label>
                <textarea
                  name="artistBioEn"
                  value={formData.artistBioEn}
                  onChange={handleInputChange}
                  rows={8}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 whitespace-pre-wrap"
                  placeholder={t('admin.artists.bioEnPlaceholder')}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.artists.bioKa')}
                </label>
                <textarea
                  name="artistBioKa"
                  value={formData.artistBioKa}
                  onChange={handleInputChange}
                  rows={8}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 whitespace-pre-wrap"
                  placeholder={t('admin.artists.bioKaPlaceholder')}
                />
              </div>
            </div>

            {/* Artist Types */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('admin.artists.types')} *
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.artistTypes.includes('PAINTER')}
                    onChange={() => handleTypeChange('PAINTER')}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    {t('admin.artists.painter')}
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.artistTypes.includes('SCULPTOR')}
                    onChange={() => handleTypeChange('SCULPTOR')}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    {t('admin.artists.sculptor')}
                  </span>
                </label>
              </div>
              {errors.artistTypes && (
                <p className="text-red-500 text-xs mt-1">{errors.artistTypes}</p>
              )}
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('admin.artists.image')} {!isEditMode && '*'}
              </label>
              
              {/* Current Image Display */}
              {formData.existingImageUrl && !formData.imageFile && (
                <div className="mb-4">
                  <img
                    src={formData.existingImageUrl}
                    alt="Current artist image"
                    className="h-32 w-32 object-cover rounded-lg border"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {t('admin.artists.currentImage')}
                  </p>
                </div>
              )}

              {/* New Image Preview */}
              {formData.imageFile && (
                <div className="mb-4">
                  <img
                    src={URL.createObjectURL(formData.imageFile)}
                    alt="New artist image"
                    className="h-32 w-32 object-cover rounded-lg border"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {t('admin.artists.newImage')}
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
                {t('admin.artists.imageHint')}
              </p>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {t('admin.artists.cancel')}
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {t('admin.artists.saving')}
                  </span>
                ) : (
                  isEditMode ? t('admin.artists.update') : t('admin.artists.create')
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminArtistModal;
