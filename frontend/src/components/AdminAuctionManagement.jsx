import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import auctionAdminApi from '../services/auctionAdminApi';
import AdminAuctionTable from './AdminAuctionTable';
import AdminAuctionModal from './AdminAuctionModal';
import AdminAuctionEditModal from './AdminAuctionEditModal';
import AdminAuctionCreateModal from './AdminAuctionCreateModal';

const AdminAuctionManagement = ({ onRefresh }) => {
  const { t } = useTranslation();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedAuction, setSelectedAuction] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const pageSize = 20;

  const loadAuctions = async () => {
    try {
      setLoading(true);
      setError(null);
      const sort = `${sortBy},${sortDirection}`;
      const response = await auctionAdminApi.getAllAuctions(currentPage, pageSize, sort);
      setAuctions(response.content || []);
      setTotalPages(response.totalPages || 0);
    } catch (err) {
      console.error('Error loading auctions:', err);
      setError(err.message || t('adminAuctions.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuctions();
  }, [currentPage, sortBy, sortDirection]);

  const handleAuctionAction = async (action, auction) => {
    try {
      switch (action) {
        case 'close':
          await auctionAdminApi.closeAuction(auction.auctionId);
          break;
        case 'delete':
          await auctionAdminApi.deleteAuction(auction.auctionId);
          break;
        default:
          break;
      }
      await loadAuctions();
      onRefresh && onRefresh();
    } catch (err) {
      console.error(`Error ${action}ing auction:`, err);
      setError(err.message || t(`adminAuctions.${action}Error`));
    }
  };

  const handleViewDetails = (auction) => {
    setSelectedAuction(auction);
    setShowModal(true);
  };


  const handleEdit = (auction) => {
    setSelectedAuction(auction);
    setShowEditModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setSelectedAuction(null);
  };

  const handleEditModalClose = () => {
    setShowEditModal(false);
    setSelectedAuction(null);
  };

  const handleCreateModalClose = () => {
    setShowCreateModal(false);
  };

  const handleCloseAuction = async (auction) => {
    await handleAuctionAction('close', auction);
  };

  const handleDelete = async (auction) => {
    await handleAuctionAction('delete', auction);
  };

  const handleSaveAuction = async (auctionId, updateData) => {
    try {
      await auctionAdminApi.updateAuction(auctionId, updateData);
      await loadAuctions();
      onRefresh && onRefresh();
    } catch (err) {
      console.error('Error updating auction:', err);
      throw err;
    }
  };

  const handleCreateAuction = async (auctionData) => {
    try {
      await auctionAdminApi.createAuction(auctionData);
      await loadAuctions();
      onRefresh && onRefresh();
    } catch (err) {
      console.error('Error creating auction:', err);
      throw err;
    }
  };

  const filteredAuctions = auctions.filter(auction => {
    const matchesSearch = !searchTerm || 
      auction.auctionId.toString().includes(searchTerm.toLowerCase()) ||
      auction.titleEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      auction.titleKa?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      auction.artistEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      auction.artistKa?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !filterStatus || auction.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDirection('asc');
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setFilterStatus('');
  };

  if (loading && auctions.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">{t('adminAuctions.loading')}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {t('adminAuctions.title')}
          </h2>
          <p className="text-gray-600">
            {t('adminAuctions.subtitle')}
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <span>➕</span>
          <span>{t('adminAuctions.addAuction')}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('adminAuctions.search')}
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t('adminAuctions.searchPlaceholder')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('adminAuctions.filterByStatus')}
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t('adminAuctions.allStatuses')}</option>
              <option value="SCHEDULED">{t('adminAuctions.status.scheduled')}</option>
              <option value="ACTIVE">{t('adminAuctions.status.active')}</option>
              <option value="ENDED">{t('adminAuctions.status.ended')}</option>
              <option value="CLOSED">{t('adminAuctions.status.closed')}</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleClearFilters}
              className="w-full px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              {t('adminAuctions.clearFilters')}
            </button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => setError(null)}
            className="mt-2 text-red-600 hover:text-red-800"
          >
            {t('adminAuctions.dismissError')}
          </button>
        </div>
      )}

      {/* Auctions Table */}
      <AdminAuctionTable
        auctions={filteredAuctions}
        onClose={(auction) => handleAuctionAction('close', auction)}
        onDelete={(auction) => handleAuctionAction('delete', auction)}
        onEdit={handleEdit}
        onViewDetails={handleViewDetails}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              {t('adminAuctions.showingPage')} {currentPage + 1} {t('adminAuctions.of')} {totalPages}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 0}
                className="px-3 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('adminAuctions.previous')}
              </button>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages - 1}
                className="px-3 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('adminAuctions.next')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auction Details Modal */}
      <AdminAuctionModal
        auction={selectedAuction}
        isOpen={showModal}
        onClose={handleModalClose}
        onCloseAuction={handleCloseAuction}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />

      {/* Auction Edit Modal */}
      <AdminAuctionEditModal
        auction={selectedAuction}
        isOpen={showEditModal}
        onClose={handleEditModalClose}
        onSave={handleSaveAuction}
      />

      {/* Auction Create Modal */}
      <AdminAuctionCreateModal
        isOpen={showCreateModal}
        onClose={handleCreateModalClose}
        onSave={handleCreateAuction}
      />
    </div>
  );
};

export default AdminAuctionManagement;
