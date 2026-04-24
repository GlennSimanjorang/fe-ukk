import React, { useState, useEffect } from 'react';
import { Input } from 'src/components/ui/input';
import { Button } from 'src/components/ui/button';
import { Badge } from 'src/components/ui/badge';
import { Card } from 'src/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from 'src/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/ui/select';
import { Icon } from '@iconify/react';
import { usePermission } from 'src/hooks/usePermission';
import { getUsers, getRoles, createUser, updateUser, deleteUser } from 'src/lib/userApi';
import type { User, Role, UserCreatePayload, UserUpdatePayload } from 'src/types/user';

function UserPage(): React.JSX.Element {
  const { hasPermission } = usePermission();
  const canManageUsers = hasPermission('user.manage');

  // ===== SHARED STATE =====
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);

  // ===== USER LIST STATE =====
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, per_page: 20, last_page: 1 });

  // ===== MODAL STATE =====
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ===== FORM STATE =====
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role_id: '',
  });

  // ===== DELETE CONFIRMATION STATE =====
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  // ===== FETCH ROLES ON MOUNT =====
  useEffect(() => {
    const fetchRoles = async () => {
      setIsLoadingRoles(true);
      try {
        const response = await getRoles();
        setRoles(response.data);
      } catch (error) {
        console.error('Failed to fetch roles:', error);
      } finally {
        setIsLoadingRoles(false);
      }
    };
    fetchRoles();
  }, []);

  // ===== FETCH USERS =====
  const fetchUsers = async (page: number = 1) => {
    setIsLoadingUsers(true);
    try {
      const response = await getUsers({ page });
      setUsers(response.data);
      setPagination({
        total: response.pagination.meta.total,
        per_page: response.pagination.meta.per_page,
        last_page: response.pagination.meta.last_page ?? 1,
      });
      setCurrentPage(page);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  // ===== FETCH USERS ON MOUNT =====
  useEffect(() => {
    fetchUsers(1);
  }, []);

  // ===== HANDLERS =====
  const handleAddClick = () => {
    setModalMode('create');
    setSelectedUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role_id: '',
    });
    setShowModal(true);
  };

  const handleEditClick = (user: User) => {
    setModalMode('edit');
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role_id: user.role.id,
    });
    setShowModal(true);
  };

  const handleDeleteClick = (user: User) => {
    setUserToDelete(user);
    setShowDeleteConfirm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.role_id) {
      alert('Please fill in all required fields');
      return;
    }

    if (modalMode === 'create' && !formData.password) {
      alert('Password is required for new users');
      return;
    }

    setIsSubmitting(true);
    try {
      if (modalMode === 'create') {
        const payload: UserCreatePayload = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role_id: formData.role_id,
        };
        await createUser(payload);
      } else if (selectedUser) {
        const payload: UserUpdatePayload = {
          name: formData.name,
          email: formData.email,
          role_id: formData.role_id,
        };
        await updateUser(selectedUser.id, payload);
      }

      setShowModal(false);
      fetchUsers(currentPage);
    } catch (error) {
      console.error('Failed to save user:', error);
      alert('Failed to save user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;

    setIsSubmitting(true);
    try {
      await deleteUser(userToDelete.id);
      setShowDeleteConfirm(false);
      setUserToDelete(null);
      fetchUsers(currentPage);
    } catch (error) {
      console.error('Failed to delete user:', error);
      alert('Failed to delete user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateStr: string): string => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manajemen Pengguna</h1>
          <p className="text-muted-foreground mt-1">Kelola pengguna aplikasi parkir</p>
        </div>
      </div>

      {/* Add Button */}
      <div className="flex justify-end">
        {canManageUsers && (
          <Button onClick={handleAddClick} className="gap-2">
            <Icon icon="solar:add-circle-bold" width={20} height={20} />
            Tambah Pengguna
          </Button>
        )}
      </div>

      {/* Table */}
      <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700 overflow-hidden">
        {isLoadingUsers ? (
          <div className="flex justify-center py-12">
            <div className="flex flex-col items-center gap-2">
              <Icon icon="solar:loading-1-bold" width={32} height={32} className="text-primary animate-spin" />
              <p className="text-muted-foreground">Loading...</p>
            </div>
          </div>
        ) : users.length === 0 ? (
          <div className="flex justify-center py-12">
            <div className="flex flex-col items-center gap-2">
              <Icon icon="solar:users-group-linear" width={48} height={48} className="text-muted-foreground" />
              <p className="text-muted-foreground">Belum ada pengguna</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border dark:border-slate-600">
                <tr>
                  <th className="text-left font-semibold p-3 text-foreground">Nama</th>
                  <th className="text-left font-semibold p-3 text-foreground">Username</th>
                  <th className="text-left font-semibold p-3 text-foreground">Email</th>
                  <th className="text-left font-semibold p-3 text-foreground">Role</th>
                  <th className="text-center font-semibold p-3 text-foreground">Status</th>
                  <th className="text-left font-semibold p-3 text-foreground">Dibuat</th>
                  <th className="text-center font-semibold p-3 text-foreground">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className="border-b border-border dark:border-slate-700 hover:bg-muted/50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="p-3 font-medium text-foreground">{user.name}</td>
                    <td className="p-3 text-muted-foreground">{user.username}</td>
                    <td className="p-3 text-muted-foreground">{user.email}</td>
                    <td className="p-3">
                      <Badge variant="outline">{user.role.name}</Badge>
                    </td>
                    <td className="p-3 text-center">
                      <Badge variant={user.is_active ? 'default' : 'secondary'} className="justify-center">
                        {user.is_active ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </td>
                    <td className="p-3 text-muted-foreground text-xs">{formatDate(user.created_at)}</td>
                    <td className="p-3 text-center">
                      {canManageUsers && (
                        <div className="flex gap-2 justify-center">
                          <button
                            type="button"
                            onClick={() => handleEditClick(user)}
                            className="p-2 rounded hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors text-blue-600 dark:text-blue-400"
                            title="Edit"
                          >
                            <Icon icon="solar:pen-bold" width={18} height={18} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteClick(user)}
                            className="p-2 rounded hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors text-red-600 dark:text-red-400"
                            title="Hapus"
                          >
                            <Icon icon="solar:trash-bin-trash-bold" width={18} height={18} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {users.length > 0 && (
          <div className="flex items-center justify-between border-t border-border dark:border-slate-700 p-4">
            <div className="text-sm text-muted-foreground">
              Menampilkan {(currentPage - 1) * pagination.per_page + 1}-{Math.min(currentPage * pagination.per_page, pagination.total)} dari {pagination.total} data
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchUsers(currentPage - 1)}
                disabled={currentPage === 1}
                className="rounded-md"
              >
                Sebelumnya
              </Button>
              <span className="text-sm font-medium">{currentPage} / {pagination.last_page}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchUsers(currentPage + 1)}
                disabled={currentPage === pagination.last_page}
                className="rounded-md"
              >
                Selanjutnya
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* User Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{modalMode === 'create' ? 'Tambah Pengguna' : 'Edit Pengguna'}</DialogTitle>
            <DialogDescription>
              {modalMode === 'create' ? 'Buat pengguna baru untuk aplikasi' : 'Ubah informasi pengguna'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nama */}
            <div>
              <label className="text-sm font-medium text-foreground">Nama *</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Nama lengkap pengguna"
                className="mt-1"
              />
            </div>

            {/* Email */}
            <div>
              <label className="text-sm font-medium text-foreground">Email *</label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="email@example.com"
                className="mt-1"
              />
            </div>

            {/* Password (hanya untuk create) */}
            {modalMode === 'create' && (
              <div>
                <label className="text-sm font-medium text-foreground">Password *</label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="••••••••"
                  className="mt-1"
                />
              </div>
            )}

            {/* Role */}
            <div>
              <label className="text-sm font-medium text-foreground">Role *</label>
              <Select value={formData.role_id} onValueChange={(value) => setFormData(prev => ({ ...prev, role_id: value }))}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Pilih role" />
                </SelectTrigger>
                <SelectContent>
                  {isLoadingRoles ? (
                    <SelectItem value="loading" disabled>
                      Loading...
                    </SelectItem>
                  ) : (
                    roles.map(role => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="flex gap-2 sm:justify-end">
              <Button variant="outline" onClick={() => setShowModal(false)} className="rounded-md">
                Batal
              </Button>
              <Button onClick={handleSubmit} disabled={isSubmitting} className="rounded-md">
                {isSubmitting ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Pengguna</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus pengguna "{userToDelete?.name}"? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex gap-2 sm:justify-end">
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)} className="rounded-md">
              Batal
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={isSubmitting} className="rounded-md">
              {isSubmitting ? 'Menghapus...' : 'Hapus'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default UserPage;
