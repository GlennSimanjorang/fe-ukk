import React from 'react';
import { Navigate, Outlet } from 'react-router';
import { useAuth } from 'src/context/AuthContext';
import type { PermissionNode } from 'src/types/auth';
import Spinner from 'src/views/spinner/Spinner';

interface PrivateRouteProps {
  requiredPermission?: PermissionNode;
}

export function PrivateRoute({
  requiredPermission,
}: PrivateRouteProps): React.JSX.Element {
  const { isAuthenticated, isLoading, permissions } = useAuth();

  if (isLoading) {
    return <Spinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/auth2/login" replace />;
  }

  if (requiredPermission && !permissions.includes(requiredPermission)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
