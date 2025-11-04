import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { artistAdminApi } from '../services/artistAdminApi';
import LoadingSpinner from './LoadingSpinner';
import ErrorDisplay from './ErrorDisplay';
import AdminArtistTable from './AdminArtistTable';
import AdminArtistModal from './AdminArtistModal';
import ConfirmationModal from './ConfirmationModal';

const AdminArtistManagement = ({ onRefresh }) => {
  const { t } = useTranslation();
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [selectedArtist, setSelectedArtist] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [sortBy, setSortBy] = useState('created');
  const [sortDirection, setSortDirection] = useState('DESC');
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, artistId: null });

  useEffect(() => {
    loadArtists();
  }, [currentPage, sortBy, sortDirection]);

  const loadArtists = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await artistAdminApi.getAllArtists(currentPage, 10, sortBy, sortDirection);
      
      setArtists(response.content || []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      setError(err.message || t('admin.artists.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleArtistAction = async (action, artistId, data = null) => {
    try {
      switch (action) {
        case 'view':
          const artist = await artistAdminApi.getArtistById(artistId);
          setSelectedArtist(artist);
          setIsModalOpen(true);
          break;
        case 'edit':
          const artistToEdit = await artistAdminApi.getArtistById(artistId);
          setSelectedArtist(artistToEdit);
          setIsModalOpen(true);
          break;
        case 'delete':
          setConfirmModal({ isOpen: true, artistId });
          break;
        default:
          break;
      }
    } catch (err) {
      setError(err.message || t('admin.artists.actionError'));
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedArtist(null);
  };

  const handleModalSave = async (artistData) => {
    try {
      if (selectedArtist?.artistId) {
        await artistAdminApi.updateArtist(selectedArtist.artistId, artistData);
      } else {
        await artistAdminApi.addArtist(artistData);
      }
      await loadArtists();
      onRefresh && onRefresh();
      handleModalClose();
    } catch (err) {
      setError(err.message || t('admin.artists.saveError'));
    }
  };

  const filteredArtists = artists.filter(artist => {
    const matchesSearch = !searchTerm || 
      artist.artistNameEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      artist.artistNameKa?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      artist.artistBioEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      artist.artistBioKa?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = !filterType || 
      (artist.artistTypes && artist.artistTypes.includes(filterType));
    
    return matchesSearch && matchesType;
  });

  if (loading && artists.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {t('admin.artists.title')}
          </h2>
          <p className="text-gray-600">
            {t('admin.artists.subtitle')}
          </p>
        </div>
        <button
          onClick={() => {
            setSelectedArtist(null);
            setIsModalOpen(true);
          }}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <span>➕</span>
          <span>{t('admin.artists.addArtist')}</span>
        </button>
      </div>

      {/* Filters and Sorting */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('admin.artists.search')}
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('admin.artists.searchPlaceholder')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('admin.artists.filterByType')}
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t('admin.artists.allTypes')}</option>
              <option value="PAINTER">{t('admin.artists.painter')}</option>
              <option value="SCULPTOR">{t('admin.artists.sculptor')}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('admin.artists.sortBy')}
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="created">{t('admin.artists.dateCreated')}</option>
              <option value="updated">{t('admin.artists.dateUpdated')}</option>
              <option value="artistNameEn">{t('admin.artists.name')}</option>
            </select>
          </div>
          <div className="flex items-end space-x-2">
            <select
              value={sortDirection}
              onChange={(e) => setSortDirection(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="DESC">{t('admin.artists.desc')}</option>
              <option value="ASC">{t('admin.artists.asc')}</option>
            </select>
            <button
              onClick={loadArtists}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
            >
              {t('admin.artists.refresh')}
            </button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && <ErrorDisplay message={error} />}

      {/* Artists Table */}
      <AdminArtistTable
        artists={filteredArtists}
        loading={loading}
        onArtistAction={handleArtistAction}
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={setCurrentPage}
      />

      {/* Artist Modal */}
      {isModalOpen && (
        <AdminArtistModal
          artist={selectedArtist}
          onClose={handleModalClose}
          onSave={handleModalSave}
        />
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, artistId: null })}
        onConfirm={async () => {
          try {
            await artistAdminApi.deleteArtist(confirmModal.artistId);
            await loadArtists();
            onRefresh && onRefresh();
            setConfirmModal({ isOpen: false, artistId: null });
          } catch (err) {
            setError(err.message || t('admin.artists.actionError'));
          }
        }}
        title={t('admin.artists.confirmDelete')}
        message={t('admin.artists.deleteMessage', 'Are you sure you want to delete this artist? This action cannot be undone.')}
        variant="danger"
      />
    </div>
  );
};

export default AdminArtistManagement;
