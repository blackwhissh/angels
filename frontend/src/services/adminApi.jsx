import apiClient from './apiClient';

// Admin API service for user management
export const adminApi = {
  // Get all users with pagination
  getAllUsers: async (page = 0, size = 10, sort = 'registrationDate', direction = 'DESC') => {
    const response = await apiClient.get(`/auth/admin/users?page=${page}&size=${size}&sort=${sort}&direction=${direction}`);
    return response.data;
  },

  // Get user by ID
  getUserById: async (userId) => {
    const response = await apiClient.get(`/auth/admin/users/${userId}`);
    return response.data;
  },

  // Update user by admin
  updateUser: async (userId, userData) => {
    const response = await apiClient.post(`/auth/admin/edit/${userId}`, userData);
    return response.data;
  },

  // Delete user
  deleteUser: async (userId) => {
    const response = await apiClient.delete(`/auth/admin/delete?userId=${userId}`);
    return response.data;
  },

  // Activate user
  activateUser: async (userId) => {
    const response = await apiClient.post(`/auth/admin/activate?userId=${userId}`);
    return response.data;
  },

  // Deactivate user
  deactivateUser: async (userId) => {
    const response = await apiClient.post(`/auth/admin/deactivate?userId=${userId}`);
    return response.data;
  },

  // Check if user email is verified
  isUserEmailVerified: async (userId) => {
    const response = await apiClient.get(`/auth/user/${userId}/email-verified`);
    return response.data;
  },

  // Get current user info (for admin profile)
  getCurrentUser: async () => {
    const response = await apiClient.get('/auth/user');
    return response.data;
  }
};

export default adminApi;
