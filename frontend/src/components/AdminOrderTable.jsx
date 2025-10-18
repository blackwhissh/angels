import React from 'react';
import { useTranslation } from 'react-i18next';

const AdminOrderTable = ({ 
  orders, 
  onApprove, 
  onCancel, 
  onViewDetails, 
  selectedItems = [], 
  onSelectionChange 
}) => {
  const { t } = useTranslation();

  const getStatusBadge = (status) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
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
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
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

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      onSelectionChange(orders.map(order => order.orderId));
    } else {
      onSelectionChange([]);
    }
  };

  const handleSelectItem = (orderId, checked) => {
    if (checked) {
      onSelectionChange([...selectedItems, orderId]);
    } else {
      onSelectionChange(selectedItems.filter(id => id !== orderId));
    }
  };

  const isAllSelected = orders.length > 0 && selectedItems.length === orders.length;
  const isIndeterminate = selectedItems.length > 0 && selectedItems.length < orders.length;

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-md">
      <div className="px-4 py-5 sm:p-6">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    ref={input => {
                      if (input) input.indeterminate = isIndeterminate;
                    }}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminOrders.table.orderId')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminOrders.table.userId')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminOrders.table.totalPrice')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminOrders.table.status')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminOrders.table.deliveryType')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminOrders.table.date')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('adminOrders.table.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders.map((order) => (
                <tr key={order.orderId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(order.orderId)}
                      onChange={(e) => handleSelectItem(order.orderId, e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{order.orderId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {order.userId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${order.totalPrice?.toFixed(2) || '0.00'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={getStatusBadge(order.orderStatus)}>
                      {t(`adminOrders.status.${order.orderStatus?.toLowerCase()}`)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={getDeliveryTypeBadge(order.deliveryType)}>
                      {t(`adminOrders.deliveryType.${order.deliveryType?.toLowerCase()}`)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(order.date)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => onViewDetails(order)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      {t('adminOrders.table.viewDetails')}
                    </button>
                    {order.orderStatus === 'PENDING' && (
                      <>
                        <button
                          onClick={() => onApprove(order)}
                          className="text-green-600 hover:text-green-900"
                        >
                          {t('adminOrders.table.approve')}
                        </button>
                        <button
                          onClick={() => onCancel(order)}
                          className="text-red-600 hover:text-red-900"
                        >
                          {t('adminOrders.table.cancel')}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderTable;
