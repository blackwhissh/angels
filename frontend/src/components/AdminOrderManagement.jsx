import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import orderAdminApi from '../services/orderAdminApi';
import AdminOrderTable from './AdminOrderTable';
import AdminOrderModal from './AdminOrderModal';

const AdminOrderManagement = ({ onRefresh }) => {
  const { t } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDeliveryType, setFilterDeliveryType] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const pageSize = 20;

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const sort = `${sortBy},${sortDirection}`;
      const response = await orderAdminApi.getAllOrders(currentPage, pageSize, sort);
      setOrders(response.content || []);
      setTotalPages(response.totalPages || 0);
    } catch (err) {
      console.error('Error loading orders:', err);
      setError(err.message || t('adminOrders.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [currentPage, sortBy, sortDirection]);

  const handleOrderAction = async (action, order) => {
    try {
      switch (action) {
        case 'approve':
          await orderAdminApi.approveOrder(order.userId, order.orderId);
          break;
        case 'cancel':
          await orderAdminApi.cancelOrder(order.userId, order.orderId);
          break;
        default:
          break;
      }
      await loadOrders();
      onRefresh && onRefresh();
    } catch (err) {
      console.error(`Error ${action}ing order:`, err);
      setError(err.message || t(`adminOrders.${action}Error`));
    }
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setSelectedOrder(null);
  };

  const handleApprove = async (order) => {
    await handleOrderAction('approve', order);
  };

  const handleCancel = async (order) => {
    await handleOrderAction('cancel', order);
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = !searchTerm || 
      order.orderId.toString().includes(searchTerm.toLowerCase()) ||
      order.userId.toString().includes(searchTerm.toLowerCase()) ||
      order.totalPrice.toString().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !filterStatus || order.orderStatus === filterStatus;
    const matchesDeliveryType = !filterDeliveryType || order.deliveryType === filterDeliveryType;
    
    return matchesSearch && matchesStatus && matchesDeliveryType;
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
    setFilterDeliveryType('');
  };

  if (loading && orders.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">{t('adminOrders.loading')}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('adminOrders.search')}
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t('adminOrders.searchPlaceholder')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('adminOrders.filterByStatus')}
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t('adminOrders.allStatuses')}</option>
              <option value="PENDING">{t('adminOrders.status.pending')}</option>
              <option value="ACCEPTED">{t('adminOrders.status.accepted')}</option>
              <option value="REJECTED">{t('adminOrders.status.rejected')}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('adminOrders.filterByDeliveryType')}
            </label>
            <select
              value={filterDeliveryType}
              onChange={(e) => setFilterDeliveryType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t('adminOrders.allDeliveryTypes')}</option>
              <option value="ONSITE">{t('adminOrders.deliveryType.onsite')}</option>
              <option value="TBILISI">{t('adminOrders.deliveryType.tbilisi')}</option>
              <option value="OUT">{t('adminOrders.deliveryType.out')}</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleClearFilters}
              className="w-full px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              {t('adminOrders.clearFilters')}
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
            {t('adminOrders.dismissError')}
          </button>
        </div>
      )}

      {/* Orders Table */}
      <AdminOrderTable
        orders={filteredOrders}
        onApprove={(order) => handleOrderAction('approve', order)}
        onCancel={(order) => handleOrderAction('cancel', order)}
        onViewDetails={handleViewDetails}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              {t('adminOrders.showingPage')} {currentPage + 1} {t('adminOrders.of')} {totalPages}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 0}
                className="px-3 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('adminOrders.previous')}
              </button>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages - 1}
                className="px-3 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('adminOrders.next')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      <AdminOrderModal
        order={selectedOrder}
        isOpen={showModal}
        onClose={handleModalClose}
        onApprove={handleApprove}
        onCancel={handleCancel}
      />
    </div>
  );
};

export default AdminOrderManagement;
