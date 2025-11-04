import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../services/adminApi';
import LoadingSpinner from './LoadingSpinner';
import ErrorDisplay from './ErrorDisplay';
import AdminUserTable from './AdminUserTable';
import AdminUserModal from './AdminUserModal';
import ConfirmationModal from './ConfirmationModal';

const AdminUserManagement = ({ onRefresh }) => {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, userId: null });

  useEffect(() => {
    loadUsers();
  }, [currentPage]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminApi.getAllUsers(currentPage, 10);
      
      setUsers(response.content || []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      setError(err.message || t('admin.users.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleUserAction = async (action, userId, data = null) => {
    try {
      switch (action) {
        case 'view':
          const user = await adminApi.getUserById(userId);
          setSelectedUser(user);
          setIsModalOpen(true);
          break;
        case 'edit':
          const userToEdit = await adminApi.getUserById(userId);
          setSelectedUser(userToEdit);
          setIsModalOpen(true);
          break;
        case 'activate':
          await adminApi.activateUser(userId);
          await loadUsers();
          onRefresh && onRefresh();
          break;
        case 'deactivate':
          await adminApi.deactivateUser(userId);
          await loadUsers();
          onRefresh && onRefresh();
          break;
        case 'delete':
          setConfirmModal({ isOpen: true, userId });
          break;
        default:
          break;
      }
    } catch (err) {
      setError(err.message || t('admin.users.actionError'));
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedUser(null);
  };

  const handleModalSave = async (userData) => {
    try {
      if (selectedUser?.id) {
        await adminApi.updateUser(selectedUser.id, userData);
      }
      await loadUsers();
      onRefresh && onRefresh();
      handleModalClose();
    } catch (err) {
      setError(err.message || t('admin.users.updateError'));
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchTerm || 
      user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = !filterRole || user.role === filterRole;
    const matchesStatus = filterStatus === '' || 
      (filterStatus === 'active' && user.isActive) ||
      (filterStatus === 'inactive' && !user.isActive);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  if (loading && users.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {t('admin.users.title')}
          </h2>
          <p className="text-gray-600">
            {t('admin.users.subtitle')}
          </p>
        </div>
        <button
          onClick={() => {
            setSelectedUser(null);
            setIsModalOpen(true);
          }}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <span>➕</span>
          <span>{t('admin.users.addUser')}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('admin.users.search')}
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('admin.users.searchPlaceholder')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('admin.users.filterByRole')}
            </label>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t('admin.users.allRoles')}</option>
              <option value="USER">{t('admin.users.regularUser')}</option>
              <option value="ADMIN">{t('admin.users.admin')}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('admin.users.filterByStatus')}
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t('admin.users.allStatuses')}</option>
              <option value="active">{t('admin.users.active')}</option>
              <option value="inactive">{t('admin.users.inactive')}</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={loadUsers}
              className="w-full bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
            >
              {t('admin.users.refresh')}
            </button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && <ErrorDisplay message={error} />}

      {/* Users Table */}
      <AdminUserTable
        users={filteredUsers}
        loading={loading}
        onUserAction={handleUserAction}
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={setCurrentPage}
      />

      {/* User Modal */}
      {isModalOpen && (
        <AdminUserModal
          user={selectedUser}
          onClose={handleModalClose}
          onSave={handleModalSave}
        />
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, userId: null })}
        onConfirm={async () => {
          try {
            await adminApi.deleteUser(confirmModal.userId);
            await loadUsers();
            onRefresh && onRefresh();
            setConfirmModal({ isOpen: false, userId: null });
          } catch (err) {
            setError(err.message || t('admin.users.actionError'));
          }
        }}
        title={t('admin.users.confirmDelete')}
        message={t('admin.users.deleteMessage', 'Are you sure you want to delete this user? This action cannot be undone.')}
        variant="danger"
      />
    </div>
  );
};

export default AdminUserManagement;
