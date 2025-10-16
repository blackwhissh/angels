import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const AdminProtectedRoute = ({ children }) => {
  const { user, accessToken, verifyAdminStatus } = useAuth();
  const [isAdmin, setIsAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!accessToken || !user) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      try {
        // Double-check admin status with backend
        const adminStatus = await verifyAdminStatus();
        setIsAdmin(adminStatus);
      } catch (error) {
        console.error('Failed to verify admin status:', error);
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };

    checkAdminStatus();
  }, [accessToken, user, verifyAdminStatus]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user || !accessToken) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminProtectedRoute;
