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
import { Icon } from '@iconify/react';
import { usePermission } from 'src/hooks/usePermission';
import {
  getZones,
  createZone,
  updateZone,
  deleteZone,
  toggleZoneStatus,
} from 'src/lib/zoneApi';
import type {
  Zone,
  ZoneListResponse,
  ZoneCreatePayload,
  ZoneUpdatePayload,
} from 'src/types/zone';

function ZonePage(): React.JSX.Element {
  const { hasPermission } = usePermission();

  const [zones, setZones] = useState<Zone[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pagination, setPagination] = useState<{
    total: number;
    per_page: number;
    last_page: number;
    current_page: number;
  }>({
    total: 0,
    per_page: 20,
    last_page: 1,
    current_page: 1,
  });

  // Modal states
  const [showFormModal, setShowFormModal] = useState<boolean>(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [showToggleConfirm, setShowToggleConfirm] = useState<boolean>(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string>('');
  const [togglingZoneId, setTogglingZoneId] = useState<string | null>(null);

  // Form states
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    capacity: string;
    additional_fee: string;
  }>({
    name: '',
    description: '',
    capacity: '',
    additional_fee: '',
  });

  const fetchZones = async (page: number = 1, search: string = '') => {
    setIsLoading(true);
    try {
      const response: ZoneListResponse = await getZones({
        page,
        search,
        active: true,
      });

      setZones(response.data);
      setPagination({
        total: response.pagination.meta.total,
        per_page: response.pagination.meta.per_page,
        last_page: response.pagination.meta.last_page,
        current_page: response.pagination.meta.current_page,
      });
    } catch (error) {
      console.error('Failed to fetch zones:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchZones(1, searchTerm);
  }, []);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleSearchSubmit = () => {
    fetchZones(1, searchTerm);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchZones(page, searchTerm);
  };

  const openCreateModal = () => {
    setFormMode('create');
    setFormData({
      name: '',
      description: '',
      capacity: '',
      additional_fee: '',
    });
    setShowFormModal(true);
  };

  const openEditModal = (zone: Zone) => {
    setFormMode('edit');
    setSelectedZone(zone);
    setFormData({
      name: zone.name,
      description: zone.description,
      capacity: String(zone.capacity),
      additional_fee: String(zone.additional_fee),
    });
    setShowFormModal(true);
  };

  const closeFormModal = () => {
    setShowFormModal(false);
    setFormData({
      name: '',
      description: '',
      capacity: '',
      additional_fee: '',
    });
    setSelectedZone(null);
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        capacity: Number(formData.capacity),
        additional_fee: Number(formData.additional_fee),
      };

      if (formMode === 'create') {
        await createZone(payload as ZoneCreatePayload);
      } else if (formMode === 'edit' && selectedZone) {
        await updateZone(selectedZone.id, payload as ZoneUpdatePayload);
      }

      closeFormModal();
      fetchZones(currentPage, searchTerm);
    } catch (error) {
      console.error('Failed to save zone:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openDeleteConfirm = (zone: Zone) => {
    setSelectedZone(zone);
    setDeleteError('');
    setShowDeleteConfirm(true);
  };

  const handleDelete = async () => {
    if (!selectedZone) return;

    setIsSubmitting(true);
    setDeleteError('');

    try {
      await deleteZone(selectedZone.id);
      setShowDeleteConfirm(false);
      setSelectedZone(null);
      fetchZones(currentPage, searchTerm);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Gagal menghapus zona';
      setDeleteError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openToggleConfirm = (zone: Zone) => {
    setSelectedZone(zone);
    setShowToggleConfirm(true);
  };

  const handleToggleStatus = async () => {
    if (!selectedZone) return;

    setTogglingZoneId(selectedZone.id);

    try {
      const newStatus = !selectedZone.is_active;
      await toggleZoneStatus(selectedZone.id, newStatus);
      setShowToggleConfirm(false);
      setSelectedZone(null);
      fetchZones(currentPage, searchTerm);
    } catch (error) {
      console.error('Failed to toggle zone status:', error);
    } finally {
      setTogglingZoneId(null);
    }
  };

  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const canManageZones = hasPermission('zone.manage');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Zona Parkir</h1>
          <p className="text-muted-foreground mt-1">
            Kelola zona dan kapasitas parkir
          </p>
        </div>
        {canManageZones && (
          <Button onClick={openCreateModal} className="gap-2">
            <Icon icon="solar:add-circle-bold" width={20} height={20} />
            Tambah Zona
          </Button>
        )}
      </div>

      {/* Search */}
      <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700">
        <div className="flex gap-2">
          <Input
            placeholder="Cari nama zona..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
            className="flex-1"
          />
          <Button
            onClick={handleSearchSubmit}
            variant="outline"
            className="gap-2"
          >
            <Icon icon="solar:magnifer-bold" width={20} height={20} />
            Cari
          </Button>
        </div>
      </Card>

      {/* Table */}
      <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700 overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="flex flex-col items-center gap-2">
              <Icon
                icon="solar:loading-1-bold"
                width={32}
                height={32}
                className="text-primary animate-spin"
              />
              <p className="text-muted-foreground">Loading...</p>
            </div>
          </div>
        ) : zones.length === 0 ? (
          <div className="flex justify-center py-12">
            <div className="flex flex-col items-center gap-2">
              <Icon
                icon="solar:map-linear"
                width={48}
                height={48}
                className="text-muted-foreground"
              />
              <p className="text-muted-foreground">Tidak ada zona ditemukan</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border dark:border-slate-600">
                <tr>
                  <th className="text-left font-semibold p-3 text-foreground">
                    Nama
                  </th>
                  <th className="text-left font-semibold p-3 text-foreground">
                    Deskripsi
                  </th>
                  <th className="text-right font-semibold p-3 text-foreground">
                    Kapasitas
                  </th>
                  <th className="text-right font-semibold p-3 text-foreground">
                    Biaya Tambahan
                  </th>
                  <th className="text-center font-semibold p-3 text-foreground">
                    Status
                  </th>
                  <th className="text-center font-semibold p-3 text-foreground">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {zones.map((zone) => (
                  <tr
                    key={zone.id}
                    className="border-b border-border dark:border-slate-700 hover:bg-muted/50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <td className="p-3 font-medium text-foreground">
                      {zone.name}
                    </td>
                    <td className="p-3 text-muted-foreground max-w-xs truncate">
                      {zone.description}
                    </td>
                    <td className="p-3 text-right text-foreground">
                      {zone.capacity}
                    </td>
                    <td className="p-3 text-right text-foreground">
                      {formatRupiah(zone.additional_fee)}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() => openToggleConfirm(zone)}
                        disabled={togglingZoneId === zone.id}
                        className="cursor-pointer hover:opacity-80 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Badge
                          variant={zone.is_active ? 'default' : 'secondary'}
                          className="justify-center"
                        >
                          {togglingZoneId === zone.id ? (
                            <Icon icon="mdi:loading" className="animate-spin mr-1" />
                          ) : null}
                          {zone.is_active ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </button>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex justify-center gap-2">
                        {canManageZones && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(zone)}
                              className="p-2 rounded hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors text-blue-600 dark:text-blue-400"
                              title="Edit"
                            >
                              <Icon icon="solar:pen-bold" width={18} height={18} />
                            </button>
                            <button
                              type="button"
                              onClick={() => openDeleteConfirm(zone)}
                              className="p-2 rounded hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors text-red-600 dark:text-red-400"
                              title="Hapus"
                            >
                              <Icon
                                icon="solar:trash-bin-trash-bold"
                                width={18}
                                height={18}
                              />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Pagination */}
      {!isLoading && zones.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Menampilkan {(pagination.current_page - 1) * pagination.per_page + 1}{' '}
            hingga{' '}
            {Math.min(
              pagination.current_page * pagination.per_page,
              pagination.total
            )}{' '}
            dari {pagination.total} zona
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(pagination.current_page - 1)}
              disabled={pagination.current_page === 1}
              className="gap-1"
            >
              <Icon icon="solar:alt-arrow-left-bold" width={16} height={16} />
              Sebelumnya
            </Button>

            <div className="flex gap-1">
              {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map(
                (page) => (
                  <Button
                    key={page}
                    variant={
                      page === pagination.current_page ? 'default' : 'outline'
                    }
                    size="sm"
                    onClick={() => handlePageChange(page)}
                    className="min-w-10"
                  >
                    {page}
                  </Button>
                )
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(pagination.current_page + 1)}
              disabled={pagination.current_page === pagination.last_page}
              className="gap-1"
            >
              Selanjutnya
              <Icon icon="solar:alt-arrow-right-bold" width={16} height={16} />
            </Button>
          </div>
        </div>
      )}

      {/* Form Modal */}
      <Dialog open={showFormModal} onOpenChange={setShowFormModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {formMode === 'create' ? 'Tambah Zona Baru' : 'Edit Zona'}
            </DialogTitle>
            <DialogDescription>
              {formMode === 'create'
                ? 'Isi informasi zona parkir baru'
                : 'Perbarui informasi zona'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-1">
                Nama Zona
              </label>
              <Input
                id="name"
                name="name"
                placeholder="Contoh: Area A"
                value={formData.name}
                onChange={handleFormChange}
                required
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium mb-1"
              >
                Deskripsi
              </label>
              <textarea
                id="description"
                name="description"
                placeholder="Deskripsi zona..."
                value={formData.description}
                onChange={handleFormChange}
                rows={3}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="capacity"
                  className="block text-sm font-medium mb-1"
                >
                  Kapasitas
                </label>
                <Input
                  id="capacity"
                  name="capacity"
                  type="number"
                  placeholder="100"
                  value={formData.capacity}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="additional_fee"
                  className="block text-sm font-medium mb-1"
                >
                  Biaya Tambahan (Rp)
                </label>
                <Input
                  id="additional_fee"
                  name="additional_fee"
                  type="number"
                  placeholder="0"
                  value={formData.additional_fee}
                  onChange={handleFormChange}
                  required
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={closeFormModal}
                disabled={isSubmitting}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting} className="gap-2">
                {isSubmitting && (
                  <Icon icon="solar:loading-1-bold" width={16} height={16} className="animate-spin" />
                )}
                {formMode === 'create' ? 'Tambah' : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Hapus Zona</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus zona{' '}
              <strong>{selectedZone?.name}</strong>? Tindakan ini tidak dapat
              dibatalkan.
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-sm text-red-700 dark:text-red-400">
              {deleteError}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowDeleteConfirm(false)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isSubmitting}
              className="gap-2"
            >
              {isSubmitting && (
                <Icon icon="solar:loading-1-bold" width={16} height={16} className="animate-spin" />
              )}
              Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Toggle Status Confirmation Dialog */}
      <Dialog open={showToggleConfirm} onOpenChange={setShowToggleConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {selectedZone?.is_active ? 'Nonaktifkan Zona' : 'Aktifkan Zona'}
            </DialogTitle>
            <DialogDescription>
              {selectedZone?.is_active
                ? `Nonaktifkan zona "${selectedZone?.name}"? Zona tidak akan ditampilkan dalam sistem.`
                : `Aktifkan zona "${selectedZone?.name}"? Zona akan tersedia kembali dalam sistem.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowToggleConfirm(false)}
              disabled={togglingZoneId !== null}
            >
              Batal
            </Button>
            <Button
              type="button"
              onClick={handleToggleStatus}
              disabled={togglingZoneId !== null}
              variant={selectedZone?.is_active ? 'destructive' : 'default'}
            >
              {togglingZoneId !== null && (
                <Icon icon="solar:loading-1-bold" width={16} height={16} className="animate-spin mr-2" />
              )}
              {selectedZone?.is_active ? 'Nonaktifkan' : 'Aktifkan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ZonePage;
