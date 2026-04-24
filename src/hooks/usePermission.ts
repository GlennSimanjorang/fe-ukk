import { useAuth } from 'src/context/AuthContext';
import type { PermissionNode } from 'src/types/auth';

interface UsePermissionReturn {
  hasPermission: (node: PermissionNode) => boolean;
  permissions: PermissionNode[];
}

export function usePermission(): UsePermissionReturn {
  const { permissions } = useAuth();

  const hasPermission = (node: PermissionNode): boolean => {
    return permissions.includes(node);
  };

  return {
    hasPermission,
    permissions,
  };
}
