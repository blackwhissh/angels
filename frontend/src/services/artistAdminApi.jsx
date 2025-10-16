import apiClient from './apiClient';

// Artist Admin API service for artist management
export const artistAdminApi = {
  // Get all artists with pagination
  getAllArtists: async (page = 0, size = 10, sort = 'created', direction = 'DESC') => {
    const response = await apiClient.get(`/artist/get-all?page=${page}&size=${size}&sort=${sort}&direction=${direction}`);
    return response.data;
  },

  // Get artist by ID
  getArtistById: async (artistId) => {
    const response = await apiClient.get(`/artist/get/${artistId}`);
    return response.data;
  },

  // Add new artist
  addArtist: async (artistData) => {
    const formData = new FormData();
    
    // Add text fields
    formData.append('artistNameEn', artistData.artistNameEn);
    formData.append('artistNameKa', artistData.artistNameKa);
    formData.append('artistBioEn', artistData.artistBioEn);
    formData.append('artistBioKa', artistData.artistBioKa);
    
    // Add artist types
    if (artistData.artistTypes && artistData.artistTypes.length > 0) {
      artistData.artistTypes.forEach(type => {
        formData.append('artistTypes', type);
      });
    }
    
    // Add image file
    if (artistData.imageFile) {
      formData.append('imageFile', artistData.imageFile);
    }

    const response = await apiClient.post('/artist/admin/add', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Update artist
  updateArtist: async (artistId, artistData) => {
    const formData = new FormData();
    
    // Add text fields only if they have values
    if (artistData.artistNameEn !== undefined && artistData.artistNameEn !== '') {
      formData.append('artistNameEn', artistData.artistNameEn);
    }
    if (artistData.artistNameKa !== undefined && artistData.artistNameKa !== '') {
      formData.append('artistNameKa', artistData.artistNameKa);
    }
    if (artistData.artistBioEn !== undefined && artistData.artistBioEn !== '') {
      formData.append('artistBioEn', artistData.artistBioEn);
    }
    if (artistData.artistBioKa !== undefined && artistData.artistBioKa !== '') {
      formData.append('artistBioKa', artistData.artistBioKa);
    }
    
    // Add artist types if provided
    if (artistData.artistTypes && artistData.artistTypes.length > 0) {
      artistData.artistTypes.forEach(type => {
        formData.append('artistTypes', type);
      });
    }
    
    // Add image file if provided
    if (artistData.imageFile) {
      formData.append('imageFile', artistData.imageFile);
    }

    const response = await apiClient.patch(`/artist/admin/update?artistId=${artistId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete artist
  deleteArtist: async (artistId) => {
    const response = await apiClient.delete(`/artist/admin/delete?artistId=${artistId}`);
    return response.data;
  },

  // Delete multiple artists
  deleteArtists: async (artistIds) => {
    const response = await apiClient.delete('/artist/admin/delete-artists', {
      data: artistIds
    });
    return response.data;
  },

  // Check if artist exists
  checkArtistExists: async (artistName) => {
    const response = await apiClient.get(`/artist/exists?artistName=${encodeURIComponent(artistName)}`);
    return response.data;
  },

  // Check admin status for artist service
  checkAdminStatus: async () => {
    const response = await apiClient.get('/artist/admin/check');
    return response.data;
  }
};

export default artistAdminApi;
