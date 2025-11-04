import apiClient from './apiClient';

// Item Admin API service for item management
export const itemAdminApi = {
  // Get all items with pagination
  getAllItems: async (page = 0, size = 10, sort = 'publishDate', direction = 'DESC') => {
    const response = await apiClient.get(`/item/admin/items?page=${page}&size=${size}&sort=${sort}&direction=${direction}`);
    return response.data;
  },

  // Get item by ID
  getItemById: async (itemId) => {
    const response = await apiClient.get(`/item/get/${itemId}`);
    return response.data;
  },

  // Get item details by ID
  getItemDetails: async (itemId) => {
    const response = await apiClient.get(`/item/details/${itemId}`);
    return response.data;
  },

  // Add new item
  addItem: async (itemData) => {
    console.log('Adding item with data:', itemData);
    
    const formData = new FormData();
    
    // Add text fields
    formData.append('titleEn', itemData.titleEn);
    formData.append('titleKa', itemData.titleKa);
    formData.append('descriptionEn', itemData.descriptionEn);
    formData.append('descriptionKa', itemData.descriptionKa);
    formData.append('size', itemData.size);
    formData.append('mediumId', itemData.mediumId);
    formData.append('price', itemData.price.toString());
    formData.append('artistEn', itemData.artistEn);
    formData.append('artistKa', itemData.artistKa);
    formData.append('artistId', itemData.artistId);
    formData.append('paintedDate', itemData.paintedDate);
    
    // Add image file
    if (itemData.imageFile) {
      formData.append('imageFile', itemData.imageFile);
    }

    // Log form data for debugging
    console.log('FormData entries:');
    for (let [key, value] of formData.entries()) {
      console.log(key, value);
    }

    try {
      const response = await apiClient.post('/item/admin/add', formData);
      return response.data;
    } catch (error) {
      console.error('Error adding item:', error);
      console.error('Error response:', error.response?.data);
      throw error;
    }
  },

  // Update item
  updateItem: async (itemData) => {
    const formData = new FormData();
    
    // Add text fields only if they have values
    if (itemData.titleEn !== undefined && itemData.titleEn !== '') {
      formData.append('titleEn', itemData.titleEn);
    }
    if (itemData.titleKa !== undefined && itemData.titleKa !== '') {
      formData.append('titleKa', itemData.titleKa);
    }
    if (itemData.descriptionEn !== undefined && itemData.descriptionEn !== '') {
      formData.append('descriptionEn', itemData.descriptionEn);
    }
    if (itemData.descriptionKa !== undefined && itemData.descriptionKa !== '') {
      formData.append('descriptionKa', itemData.descriptionKa);
    }
    if (itemData.size !== undefined && itemData.size !== '') {
      formData.append('size', itemData.size);
    }
    if (itemData.mediumId !== undefined && itemData.mediumId !== '') {
      formData.append('mediumId', itemData.mediumId);
    }
    if (itemData.price !== undefined && itemData.price !== '') {
      formData.append('price', itemData.price.toString());
    }
    if (itemData.artistEn !== undefined && itemData.artistEn !== '') {
      formData.append('artistEn', itemData.artistEn);
    }
    if (itemData.artistKa !== undefined && itemData.artistKa !== '') {
      formData.append('artistKa', itemData.artistKa);
    }
    if (itemData.paintedDate !== undefined && itemData.paintedDate !== '') {
      formData.append('paintedDate', itemData.paintedDate);
    }
    
    // Add image file if provided
    if (itemData.imageFile) {
      formData.append('imageFile', itemData.imageFile);
    }
    
    // Add status if provided
    if (itemData.itemStatus !== undefined && itemData.itemStatus !== '') {
      formData.append('itemStatus', itemData.itemStatus);
    }

    const response = await apiClient.patch(`/item/admin/update?id=${itemData.id}`, formData);
    return response.data;
  },

  // Delete item
  deleteItem: async (itemId) => {
    const response = await apiClient.delete(`/item/admin/delete?itemId=${itemId}`);
    return response.data;
  },

  // Delete multiple items
  deleteItems: async (itemIds) => {
    const response = await apiClient.delete('/item/admin/delete-items', {
      data: itemIds
    });
    return response.data;
  },

  // Get all artists from artist service (with both EN and KA names)
  getAllArtistsWithNames: async () => {
    const response = await apiClient.get('/artist/get-all?size=1000'); // Get all artists
    return response.data.content || [];
  },

  // Get all artists (legacy method for compatibility)
  getAllArtists: async (lang = 'en') => {
    const response = await apiClient.get(`/item/artists/${lang}`);
    return response.data;
  },

  // Get all mediums
  getAllMediums: async () => {
    const response = await apiClient.get('/item/mediums');
    return response.data;
  },

  // Admin mediums (full objects)
  getAdminMediums: async () => {
    const response = await apiClient.get('/item/admin/mediums');
    return response.data;
  },

  createMedium: async (payload) => {
    const response = await apiClient.post('/item/admin/mediums', payload);
    return response.data;
  },

  // Get items by status
  getItemsByStatus: async (status, page = 0, size = 1000) => {
    const response = await apiClient.get(`/item/admin/items/by-status?status=${status}&page=${page}&size=${size}`);
    return response.data;
  },

  // Check admin status for item service
  checkAdminStatus: async () => {
    const response = await apiClient.get('/item/admin/check');
    return response.data;
  }
};

export default itemAdminApi;
