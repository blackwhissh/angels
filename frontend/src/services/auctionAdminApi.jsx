import apiClient from './apiClient';

const auctionAdminApi = {
  // Get all auctions for admin
  getAllAuctions: async (page = 0, size = 20, sort = 'createdAt,desc') => {
    const response = await apiClient.get('/auctions/admin/all', {
      params: { page, size, sort }
    });
    return response.data;
  },

  // Get auction details by admin
  getAuctionDetails: async (auctionId) => {
    const response = await apiClient.get(`/auctions/admin/details/${auctionId}`);
    return response.data;
  },

  // Get auction bids by admin
  getAuctionBids: async (auctionId) => {
    const response = await apiClient.get(`/auctions/admin/${auctionId}/bids`);
    return response.data;
  },

  // Create new auction
  createAuction: async (auctionData) => {
    console.log(auctionData);
    const response = await apiClient.post('/auctions/create', auctionData);
    return response.data;
  },

  // Update auction
  updateAuction: async (auctionId, updateData) => {
    const response = await apiClient.put(`/auctions/admin/update/${auctionId}`, updateData);
    return response.data;
  },

  // Close auction manually
  closeAuction: async (auctionId) => {
    const response = await apiClient.post(`/auctions/${auctionId}/close`);
    return response.data;
  },

  // Delete auction
  deleteAuction: async (auctionId) => {
    const response = await apiClient.delete(`/auctions/${auctionId}/delete`);
    return response.data;
  },

  // Check admin status
  checkAdminStatus: async () => {
    const response = await apiClient.get('/auctions/admin/check');
    return response.data;
  }
};

export default auctionAdminApi;
