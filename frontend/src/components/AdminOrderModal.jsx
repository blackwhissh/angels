import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import orderAdminApi from '../services/orderAdminApi';

const AdminOrderModal = ({ order, isOpen, onClose, onApprove, onCancel }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && order) {
      loadOrderDetails();
    }
  }, [isOpen, order]);

  const loadOrderDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const details = await orderAdminApi.getOrderDetails(order.orderId);
      setOrderDetails(details);
    } catch (err) {
      console.error('Error loading order details:', err);
      setError(err.message || t('adminOrders.details.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      await onApprove(order);
      onClose();
    } catch (err) {
      console.error('Error approving order:', err);
    }
  };

  const handleCancel = async () => {
    try {
      await onCancel(order);
      onClose();
    } catch (err) {
      console.error('Error canceling order:', err);
    }
  };

  const handleItemClick = (itemId) => {
    // Close the modal first
    onClose();
    // Navigate to the item details page
    navigate(`/item/get/${itemId}`);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const getStatusBadge = (status) => {
    const baseClasses = "px-3 py-1 rounded-full text-sm font-medium";
    switch (status) {
      case 'PENDING':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'ACCEPTED':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'REJECTED':
        return `${baseClasses} bg-red-100 text-red-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const getDeliveryTypeBadge = (deliveryType) => {
    const baseClasses = "px-3 py-1 rounded-full text-sm font-medium";
    switch (deliveryType) {
      case 'ONSITE':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case 'TBILISI':
        return `${baseClasses} bg-purple-100 text-purple-800`;
      case 'OUT':
        return `${baseClasses} bg-orange-100 text-orange-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              {t('adminOrders.details.title')} #{order?.orderId}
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

          {loading && (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">{t('adminOrders.details.loading')}</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
              <p className="text-red-600">{error}</p>
              <button
                onClick={loadOrderDetails}
                className="mt-2 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
              >
                {t('adminOrders.details.retry')}
              </button>
            </div>
          )}

          {orderDetails && !loading && (
            <div className="space-y-6">
              {/* Order Summary */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-md font-semibold text-gray-900 mb-3">
                  {t('adminOrders.details.summary')}
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {t('adminOrders.details.orderId')}
                    </label>
                    <p className="mt-1 text-sm text-gray-900">#{orderDetails.orderId}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {t('adminOrders.details.userId')}
                    </label>
                    <p className="mt-1 text-sm text-gray-900">{orderDetails.userId}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {t('adminOrders.details.totalPrice')}
                    </label>
                    <p className="mt-1 text-sm text-gray-900">
                      ${orderDetails.totalPrice?.toFixed(2) || '0.00'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {t('adminOrders.details.createdAt')}
                    </label>
                    <p className="mt-1 text-sm text-gray-900">
                      {formatDate(orderDetails.createdAt)}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {t('adminOrders.details.status')}
                    </label>
                    <div className="mt-1">
                      <span className={getStatusBadge(orderDetails.orderStatus)}>
                        {t(`adminOrders.status.${orderDetails.orderStatus?.toLowerCase()}`)}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {t('adminOrders.details.deliveryType')}
                    </label>
                    <div className="mt-1">
                      <span className={getDeliveryTypeBadge(orderDetails.deliveryType)}>
                        {t(`adminOrders.deliveryType.${orderDetails.deliveryType?.toLowerCase()}`)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">
                  {t('adminOrders.details.items')} ({orderDetails.items?.length || 0})
                </h4>
                <div className="space-y-3">
                  {orderDetails.items?.map((item, index) => (
                    <div 
                      key={index} 
                      className="border rounded-lg p-4 cursor-pointer hover:bg-gray-50 hover:border-blue-300 transition-colors duration-200"
                      onClick={() => handleItemClick(item.itemId)}
                      title={t('adminOrders.details.clickToViewItem')}
                    >
                      <div className="flex items-center space-x-4">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.titleEn}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        )}
                        <div className="flex-1">
                          <h5 className="text-sm font-medium text-gray-900 hover:text-blue-600">
                            {item.titleEn}
                          </h5>
                          {item.titleKa && (
                            <p className="text-sm text-gray-600">
                              {item.titleKa}
                            </p>
                          )}
                          <p className="text-sm text-gray-500">
                            {t('adminOrders.details.by')} {item.artistEn}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">
                            ${item.priceSnapshot?.toFixed(2) || '0.00'}
                          </p>
                          <div className="flex items-center mt-1 text-xs text-blue-600">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            {t('adminOrders.details.viewItem')}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          {orderDetails && orderDetails.orderStatus === 'PENDING' && (
            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
              <button
                onClick={handleCancel}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                {t('adminOrders.details.cancelOrder')}
              </button>
              <button
                onClick={handleApprove}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                {t('adminOrders.details.approveOrder')}
              </button>
            </div>
          )}

          {orderDetails && orderDetails.orderStatus !== 'PENDING' && (
            <div className="flex justify-end mt-6 pt-4 border-t">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                {t('adminOrders.details.close')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOrderModal;
