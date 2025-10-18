import apiClient from './apiClient';

const orderAdminApi = {
  // Get all orders for admin
  getAllOrders: async (page = 0, size = 20, sort = 'createdAt,desc') => {
    const response = await apiClient.get('/order/admin/all', {
      params: { page, size, sort }
    });
    return response.data;
  },

  // Get order details by admin
  getOrderDetails: async (orderId) => {
    const response = await apiClient.get(`/order/admin/details/${orderId}`);
    return response.data;
  },

  // Get user's order history by admin
  getUserOrderHistory: async (userId, page = 0, size = 20, sort = 'createdAt,desc') => {
    const response = await apiClient.get(`/order/admin/history/${userId}`, {
      params: { page, size, sort }
    });
    return response.data;
  },

  // Approve order
  approveOrder: async (userId, orderId) => {
    const response = await apiClient.post('/order/admin/approve', null, {
      params: { userId, orderId }
    });
    return response.data;
  },

  // Cancel order by admin
  cancelOrder: async (userId, orderId) => {
    const response = await apiClient.delete('/order/admin/cancel', {
      params: { userId, orderId }
    });
    return response.data;
  },

  // Check admin status
  checkAdminStatus: async () => {
    const response = await apiClient.get('/order/admin/check');
    return response.data;
  }
};

export default orderAdminApi;
