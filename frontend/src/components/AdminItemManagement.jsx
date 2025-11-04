import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { itemAdminApi } from '../services/itemAdminApi';
import LoadingSpinner from './LoadingSpinner';
import ErrorDisplay from './ErrorDisplay';
import AdminItemTable from './AdminItemTable';
import AdminItemModal from './AdminItemModal';
import AdminMediumsModal from './AdminMediumsModal';
import ConfirmationModal from './ConfirmationModal';

const AdminItemManagement = ({ onRefresh }) => {
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterArtist, setFilterArtist] = useState('');
  const [filterMedium, setFilterMedium] = useState('');
  const [sortBy, setSortBy] = useState('publishDate');
  const [sortDirection, setSortDirection] = useState('DESC');
  const [artists, setArtists] = useState([]);
  const [mediums, setMediums] = useState([]);
  const [adminMediums, setAdminMediums] = useState([]);
  const [isMediumsModalOpen, setIsMediumsModalOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, action: null, data: null });

  useEffect(() => {
    loadItems();
    loadArtistsAndMediums();
  }, [currentPage, sortBy, sortDirection]);

  const loadItems = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await itemAdminApi.getAllItems(currentPage, 10, sortBy, sortDirection);
      
      setItems(response.content || []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      setError(err.message || t('admin.items.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const loadArtistsAndMediums = async () => {
    try {
      const [artistsResponse, mediumsNamesResponse, mediumsAdminResponse] = await Promise.all([
        itemAdminApi.getAllArtistsWithNames(),
        itemAdminApi.getAllMediums(),
        itemAdminApi.getAdminMediums()
      ]);
      setArtists(artistsResponse);
      setMediums(mediumsNamesResponse);
      setAdminMediums(mediumsAdminResponse);
    } catch (err) {
      console.error('Failed to load artists and mediums:', err);
    }
  };

  const handleItemAction = async (action, itemId, data = null) => {
    try {
      switch (action) {
        case 'view':
          const item = await itemAdminApi.getItemDetails(itemId);
          setSelectedItem(item);
          setIsModalOpen(true);
          break;
        case 'edit':
          const itemToEdit = await itemAdminApi.getItemDetails(itemId);
          setSelectedItem(itemToEdit);
          setIsModalOpen(true);
          break;
        case 'delete':
          setConfirmModal({
            isOpen: true,
            action: 'delete',
            data: { itemId }
          });
          break;
        case 'bulkStatusChange':
          for (const id of data.itemIds) {
            await itemAdminApi.updateItem({ id, itemStatus: data.status });
          }
          setSelectedItems([]);
          await loadItems();
          onRefresh && onRefresh();
          break;
        case 'bulkDelete':
          setConfirmModal({
            isOpen: true,
            action: 'bulkDelete',
            data: { itemIds: data.itemIds }
          });
          break;
        default:
          break;
      }
    } catch (err) {
      let errorMessage = t('admin.items.actionError');
      const status = err?.response?.status;
      const serverMessage = err?.response?.data?.message || err?.response?.data?.error || err?.message;

      if (status === 409 && serverMessage) {
        // Show descriptive backend message (e.g., auction not closed)
        errorMessage = serverMessage;
      } else if (status === 400 && serverMessage) {
        errorMessage = serverMessage;
      } else if (serverMessage) {
        errorMessage = serverMessage;
      }

      setError(errorMessage);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedItem(null);
  };

  const handleModalSave = async (itemData) => {
    try {
      if (selectedItem?.itemId) {
        await itemAdminApi.updateItem({ ...itemData, id: selectedItem.itemId });
      } else {
        await itemAdminApi.addItem(itemData);
      }
      await loadItems();
      onRefresh && onRefresh();
      handleModalClose();
    } catch (err) {
      console.error('Error saving item:', err);
      let errorMessage = t('admin.items.saveError');
      
      if (err.response?.status === 400) {
        if (err.response.data?.message?.includes('Invalid artist name')) {
          errorMessage = t('admin.items.errors.invalidArtist');
        } else if (err.response.data?.message) {
          errorMessage = err.response.data.message;
        } else {
          errorMessage = t('admin.items.errors.validationError');
        }
      }
      
      setError(errorMessage);
    }
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = !searchTerm || 
      item.titleEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.titleKa?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.descriptionEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.descriptionKa?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.artistEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.artistKa?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !filterStatus || item.itemStatus === filterStatus;
    const matchesArtist = !filterArtist || item.artistEn === filterArtist;
    const matchesMedium = !filterMedium || item.medium?.name === filterMedium;
    
    return matchesSearch && matchesStatus && matchesArtist && matchesMedium;
  });

  if (loading && items.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {t('admin.items.title')}
          </h2>
          <p className="text-gray-600">
            {t('admin.items.subtitle')}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsMediumsModalOpen(true)}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            {t('admin.items.manageMediums', { defaultValue: 'Manage Mediums' })}
          </button>
          <button
            onClick={() => {
              setSelectedItem(null);
              setIsModalOpen(true);
            }}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <span>➕</span>
            <span>{t('admin.items.addItem')}</span>
          </button>
        </div>
      </div>

      {/* Filters and Sorting */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('admin.items.search')}
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('admin.items.searchPlaceholder')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('admin.items.filterByStatus')}
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t('admin.items.allStatuses')}</option>
              <option value="AVAILABLE">{t('admin.items.available')}</option>
              <option value="UNAVAILABLE">{t('admin.items.unavailable')}</option>
              <option value="SOLD">{t('admin.items.sold')}</option>
              <option value="RESERVED">{t('admin.items.reserved')}</option>
              <option value="FOR_AUCTION">{t('admin.items.forAuction')}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('admin.items.filterByArtist')}
            </label>
            <select
              value={filterArtist}
              onChange={(e) => setFilterArtist(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t('admin.items.allArtists')}</option>
              {artists.map((artist, index) => (
                <option key={index} value={artist.artistNameEn}>{artist.artistNameEn}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('admin.items.filterByMedium')}
            </label>
            <select
              value={filterMedium}
              onChange={(e) => setFilterMedium(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t('admin.items.allMediums')}</option>
              {mediums.map((medium, index) => (
                <option key={index} value={medium}>{medium}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('admin.items.sortBy')}
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="publishDate">{t('admin.items.datePublished')}</option>
              <option value="titleEn">{t('admin.items.title')}</option>
              <option value="price">{t('admin.items.price')}</option>
              <option value="artistEn">{t('admin.items.artist')}</option>
            </select>
          </div>
          <div className="flex items-end space-x-2">
            <select
              value={sortDirection}
              onChange={(e) => setSortDirection(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="DESC">{t('admin.items.desc')}</option>
              <option value="ASC">{t('admin.items.asc')}</option>
            </select>
            <button
              onClick={loadItems}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
            >
              {t('admin.items.refresh')}
            </button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && <ErrorDisplay message={error} />}

      {/* Bulk Actions */}
      {selectedItems.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-blue-800">
                {t('admin.items.selectedItems', { count: selectedItems.length })}
              </span>
              <button
                onClick={() => setSelectedItems([])}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                {t('admin.items.clearSelection')}
              </button>
            </div>
            <div className="flex items-center space-x-2">
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    handleItemAction('bulkStatusChange', null, { 
                      itemIds: selectedItems, 
                      status: e.target.value 
                    });
                    e.target.value = '';
                  }
                }}
                className="px-3 py-1 border border-blue-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">{t('admin.items.bulkStatusChange')}</option>
                <option value="AVAILABLE">{t('admin.items.setAvailable')}</option>
                <option value="SOLD">{t('admin.items.setSold')}</option>
                <option value="RESERVED">{t('admin.items.setReserved')}</option>
                <option value="UNAVAILABLE">{t('admin.items.setUnavailable')}</option>
                <option value="FOR_AUCTION">{t('admin.items.setForAuction')}</option>
              </select>
              <button
                onClick={() => handleItemAction('bulkDelete', null, { itemIds: selectedItems })}
                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm transition-colors"
              >
                {t('admin.items.bulkDelete')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Items Table */}
      <AdminItemTable
        items={filteredItems}
        loading={loading}
        onItemAction={handleItemAction}
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={setCurrentPage}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
      />

      {/* Item Modal */}
      {isModalOpen && (
        <AdminItemModal
          item={selectedItem}
          artists={artists}
          mediums={adminMediums}
          onClose={handleModalClose}
          onSave={handleModalSave}
        />
      )}

      {isMediumsModalOpen && (
        <AdminMediumsModal
          onClose={async () => {
            setIsMediumsModalOpen(false);
            await loadArtistsAndMediums();
          }}
        />
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, action: null, data: null })}
        onConfirm={async () => {
          try {
            if (confirmModal.action === 'delete') {
              await itemAdminApi.deleteItem(confirmModal.data.itemId);
              await loadItems();
              onRefresh && onRefresh();
            } else if (confirmModal.action === 'bulkDelete') {
              await itemAdminApi.deleteItems(confirmModal.data.itemIds);
              setSelectedItems([]);
              await loadItems();
              onRefresh && onRefresh();
            }
            setConfirmModal({ isOpen: false, action: null, data: null });
          } catch (err) {
            setError(err.message || t('admin.items.actionError'));
          }
        }}
        title={confirmModal.action === 'bulkDelete' 
          ? t('admin.items.confirmBulkDelete', { count: confirmModal.data?.itemIds?.length || 0 })
          : t('admin.items.confirmDelete')}
        message={confirmModal.action === 'bulkDelete'
          ? t('admin.items.bulkDeleteMessage', { count: confirmModal.data?.itemIds?.length || 0 })
          : t('admin.items.deleteMessage')}
        variant="danger"
      />
    </div>
  );
};

export default AdminItemManagement;
