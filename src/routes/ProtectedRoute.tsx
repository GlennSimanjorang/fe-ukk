import React from 'react';
import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext';
import Spinner from '../views/spinner/Spinner';

const ProtectedRoute = (): React.JSX.Element => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <Spinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/auth2/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
