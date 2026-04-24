import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { Button } from 'src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from 'src/components/ui/dialog';
import { Input } from 'src/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'src/components/ui/select';
import { Badge } from 'src/components/ui/badge';
import { getRoles, getUsers } from 'src/lib/userApi';
import type { Role, User } from 'src/types/user';

interface GateCashierModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gateName: string;
  currentCashier: User | null;
  onSubmit: (user: User) => Promise<void>;
}

function isCashierRole(role: Role): boolean {
  const haystack = `${role.name} ${role.description}`.toLowerCase();
  return haystack.includes('cashier') || haystack.includes('kasir');
}

function sortUsers(users: User[]): User[] {
  return [...users].sort((left, right) => {
    if (left.is_active !== right.is_active) {
      return left.is_active ? -1 : 1;
    }

    return left.name.localeCompare(right.name, 'id');
  });
}

export function GateCashierModal({
  open,
  onOpenChange,
  gateName,
  currentCashier,
  onSubmit,
}: GateCashierModalProps): React.JSX.Element {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const cashierRoleIds = useMemo(
    () => roles.filter(isCashierRole).map((role) => role.id),
    [roles]
  );

  const filteredUsers = useMemo(() => {
    if (cashierRoleIds.length === 0) {
      return sortUsers(users);
    }

    return sortUsers(users.filter((user) => cashierRoleIds.includes(user.role.id)));
  }, [cashierRoleIds, users]);

  const selectableUsers = useMemo(() => {
    if (!selectedUser) {
      return filteredUsers;
    }

    if (filteredUsers.some((user) => user.id === selectedUser.id)) {
      return filteredUsers;
    }

    return sortUsers([selectedUser, ...filteredUsers]);
  }, [filteredUsers, selectedUser]);

  const loadUsers = useCallback(async (query: string): Promise<void> => {
    setIsLoading(true);
    setError('');

    try {
      const [rolesResult, usersResult] = await Promise.allSettled([
        getRoles(),
        getUsers({
          page: 1,
          search: query,
          sort_by: 'name',
          sort_order: 'asc',
        }),
      ]);

      if (rolesResult.status === 'fulfilled') {
        setRoles(rolesResult.value.data);
      } else {
        setRoles([]);
      }

      if (usersResult.status === 'fulfilled') {
        setUsers(usersResult.value.data);

        if (currentCashier && !usersResult.value.data.some((user) => user.id === currentCashier.id)) {
          setUsers((previousUsers) => sortUsers([currentCashier, ...previousUsers]));
        }

        return;
      }

      throw usersResult.reason;
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Gagal memuat daftar kasir');
    } finally {
      setIsLoading(false);
    }
  }, [currentCashier]);

  useEffect(() => {
    if (!open) {
      setSearchTerm('');
      setUsers([]);
      setRoles([]);
      setSelectedUser(null);
      setError('');
      setIsSubmitting(false);
      return;
    }

    setSearchTerm('');
    setSelectedUser(currentCashier);
    void loadUsers('');
  }, [currentCashier, loadUsers, open]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    void loadUsers(searchTerm.trim());
  };

  const handleSubmit = async (): Promise<void> => {
    if (!selectedUser) {
      setError('Pilih user kasir terlebih dahulu');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await onSubmit(selectedUser);
      onOpenChange(false);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Gagal menyimpan assignment kasir');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Assign Cashier</DialogTitle>
          <DialogDescription>{`Pilih user kasir untuk gate ${gateName}.`}</DialogDescription>
        </DialogHeader>

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <form onSubmit={handleSearch} className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Cari nama, username, atau email"
              className="flex-1"
              disabled={isLoading || isSubmitting}
            />
            <Button type="submit" variant="outline" disabled={isLoading || isSubmitting}>
              <Icon icon="solar:magnifer-bold" width={18} height={18} />
              Cari
            </Button>
          </form>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">User kasir *</label>
            <Select
              value={selectedUser?.id ?? ''}
              onValueChange={(value) => {
                const pickedUser = selectableUsers.find((user) => user.id === value) ?? null;
                setSelectedUser(pickedUser);
              }}
              disabled={isLoading || isSubmitting || selectableUsers.length === 0}
            >
              <SelectTrigger>
                <SelectValue placeholder={isLoading ? 'Memuat user...' : 'Pilih user kasir'} />
              </SelectTrigger>
              <SelectContent>
                {selectableUsers.length === 0 ? (
                  <SelectItem value="empty" disabled>
                    {isLoading ? 'Memuat...' : 'Tidak ada user kasir'}
                  </SelectItem>
                ) : (
                  selectableUsers.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      <span className="flex items-center gap-2">
                        <span>{user.name}</span>
                        <span className="text-muted-foreground">({user.role.name || 'Tanpa role'})</span>
                        {!user.is_active && (
                          <Badge variant="outlineWarning" className="ml-1">
                            Nonaktif
                          </Badge>
                        )}
                      </span>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Hanya user dengan role kasir yang ditampilkan. User nonaktif tetap ditandai di label.
            </p>
          </div>

          {selectedUser && (
            <div className="rounded-lg bg-muted p-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{selectedUser.name}</span>
                <Badge variant={selectedUser.is_active ? 'success' : 'outlineWarning'}>
                  {selectedUser.is_active ? 'Aktif' : 'Nonaktif'}
                </Badge>
              </div>
              <p className="mt-1 text-muted-foreground">{selectedUser.role.name || 'Tanpa role'}</p>
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-2 sm:justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Batal
          </Button>
          <Button onClick={() => void handleSubmit()} disabled={isLoading || isSubmitting || !selectedUser}>
            {isSubmitting ? (
              <>
                <Icon icon="solar:loading-1-bold" width={18} height={18} className="animate-spin" />
                Menyimpan...
              </>
            ) : (
              'Simpan'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
