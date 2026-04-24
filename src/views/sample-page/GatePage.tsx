import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router';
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
import { useToast } from 'src/lib/ToastContext';
import { getGates, createGate, updateGate, deleteGate } from 'src/lib/gateApi';
import {
  assignGateCashier,
  getGateCashierAssignment,
  unassignGateCashier,
  updateGateMode,
} from 'src/lib/gateCashierApi';
import { getZones } from 'src/lib/zoneApi';
import type { Gate, GateCreatePayload } from 'src/types/gate';
import type { GateCashierMode } from 'src/types/gateCashier';
import type { Zone } from 'src/types/zone';
import type { User } from 'src/types/user';
import { AddGateModal } from 'src/components/apps/notes/AddGateModal';
import { GateCashierModal } from 'src/components/shared/GateCashierModal';
import { PairingModal } from 'src/components/shared/PairingModal';

interface GateCashierRowState {
  user: User | null;
  isLoading: boolean;
  error: string;
}

function GatePage(): React.JSX.Element {
  const { hasPermission } = usePermission();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const pairingCodeFromUrl = searchParams.get('code');

  const [zones, setZones] = useState<Zone[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string>('');
  const [zonesLoading, setZonesLoading] = useState<boolean>(false);

  const [gates, setGates] = useState<Gate[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [, setPagination] = useState<{
    total: number;
    per_page: number;
  }>({
    total: 0,
    per_page: 20,
  });

  // Modal states
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [showPairingModal, setShowPairingModal] = useState<boolean>(false);
  const [selectedGate, setSelectedGate] = useState<Gate | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string>('');
  const [gateCashierByGateId, setGateCashierByGateId] = useState<Record<string, GateCashierRowState>>({});
  const [showModeDialog, setShowModeDialog] = useState<boolean>(false);
  const [showCashierDialog, setShowCashierDialog] = useState<boolean>(false);
  const [showUnassignConfirm, setShowUnassignConfirm] = useState<boolean>(false);
  const [selectedCashierGate, setSelectedCashierGate] = useState<Gate | null>(null);
  const [selectedGateMode, setSelectedGateMode] = useState<GateCashierMode>('manless');
  const [isCashierActionSubmitting, setIsCashierActionSubmitting] = useState<boolean>(false);
  const [cashierActionError, setCashierActionError] = useState<string>('');
  const canManageCashier = hasPermission('cashier.assign');

  const fetchZones = async () => {
    setZonesLoading(true);
    try {
      const response = await getZones({
        active: true,
      });

      setZones(response.data);

      // Auto-select first zone if available
      if (response.data.length > 0) {
        setSelectedZoneId(response.data[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch zones:', error);
    } finally {
      setZonesLoading(false);
    }
  };

  const updateGateCashierRowState = (
    gateId: string,
    nextState: Partial<GateCashierRowState>
  ): void => {
    setGateCashierByGateId((previousState) => {
      const currentState = previousState[gateId] ?? {
        user: null,
        isLoading: false,
        error: '',
      };

      return {
        ...previousState,
        [gateId]: {
          ...currentState,
          ...nextState,
        },
      };
    });
  };

  const loadGateCashierAssignments = async (zoneId: string, gateList: Gate[]): Promise<void> => {
    setGateCashierByGateId((previousState) => {
      const nextState: Record<string, GateCashierRowState> = { ...previousState };

      gateList.forEach((gate) => {
        nextState[gate.id] = {
          user: previousState[gate.id]?.user ?? null,
          isLoading: true,
          error: '',
        };
      });

      return nextState;
    });

    await Promise.all(
      gateList.map(async (gate) => {
        try {
          const assignment = await getGateCashierAssignment(zoneId, gate.id);
          updateGateCashierRowState(gate.id, {
            user: assignment.user,
            isLoading: false,
            error: '',
          });
        } catch (error) {
          updateGateCashierRowState(gate.id, {
            isLoading: false,
            error: error instanceof Error ? error.message : 'Gagal memuat assignment kasir',
          });
        }
      })
    );
  };

  const fetchGates = async (page: number = 1, search: string = '', zoneId: string = '') => {
    if (!zoneId) return;

    setIsLoading(true);
    setGateCashierByGateId({});
    try {
      const response = await getGates({
        page,
        search,
        zone_id: zoneId,
      });

      setGates(response.data);
      setPagination({
        total: response.pagination?.total ?? 0,
        per_page: response.pagination?.per_page ?? 20,
      });
      void loadGateCashierAssignments(zoneId, response.data);
    } catch (error) {
      console.error('Failed to fetch gates:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatGateModeLabel = (mode: string): string => {
    switch (mode) {
      case 'manless':
        return 'Manless';
      case 'with_cashier':
        return 'Dengan Kasir';
      default:
        return mode || '-';
    }
  };

  const getGateModeBadgeVariant = (
    mode: string
  ): 'outlineWarning' | 'outlineSuccess' | 'secondary' => {
    switch (mode) {
      case 'manless':
        return 'outlineWarning';
      case 'with_cashier':
        return 'outlineSuccess';
      default:
        return 'secondary';
    }
  };

  const normalizeGateMode = (mode: string): GateCashierMode => {
    return mode === 'with_cashier' ? 'with_cashier' : 'manless';
  };

  const getCashierBadgeVariant = (
    user: User | null,
    isLoading: boolean
  ): 'gray' | 'success' | 'outlineWarning' | 'info' => {
    if (isLoading) {
      return 'info';
    }

    if (!user) {
      return 'gray';
    }

    return user.is_active ? 'success' : 'outlineWarning';
  };

  useEffect(() => {
    fetchZones();
  }, []);

  // Handle deep-link from QR code with code query param
  useEffect(() => {
    if (pairingCodeFromUrl) {
      setShowPairingModal(true);
      // Remove code from URL after opening modal
      setSearchParams({});
    }
  }, [pairingCodeFromUrl, setSearchParams]);

  useEffect(() => {
    if (selectedZoneId) {
      fetchGates(1, searchTerm, selectedZoneId);
    }
  }, [selectedZoneId]);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleSearchSubmit = () => {
    if (selectedZoneId) {
      fetchGates(1, searchTerm, selectedZoneId);
    }
  };

  const handleAddGate = async (payload: GateCreatePayload) => {
    try {
      await createGate(payload);
      fetchGates(currentPage, searchTerm, selectedZoneId);
    } catch (error) {
      console.error('Failed to create gate:', error);
      throw error;
    }
  };

  const openEditModal = (gate: Gate) => {
    setSelectedGate(gate);
    setShowEditModal(true);
  };

  const handleEditGate = async (payload: Partial<GateCreatePayload>) => {
    if (!selectedGate) return;

    try {
      await updateGate(selectedZoneId, selectedGate.id, payload);
      setShowEditModal(false);
      setSelectedGate(null);
      fetchGates(currentPage, searchTerm, selectedZoneId);
    } catch (error) {
      console.error('Failed to update gate:', error);
      throw error;
    }
  };

  const openDeleteConfirm = (gate: Gate) => {
    setSelectedGate(gate);
    setDeleteError('');
    setShowDeleteConfirm(true);
  };

  const handleDelete = async () => {
    if (!selectedGate) return;

    setIsSubmitting(true);
    setDeleteError('');

    try {
      await deleteGate(selectedZoneId, selectedGate.id);
      setShowDeleteConfirm(false);
      setSelectedGate(null);
      fetchGates(currentPage, searchTerm, selectedZoneId);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Gagal menghapus gate';
      setDeleteError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openModeDialog = (gate: Gate): void => {
    setSelectedCashierGate(gate);
    setSelectedGateMode(normalizeGateMode(gate.mode));
    setCashierActionError('');
    setShowModeDialog(true);
  };

  const openCashierDialog = (gate: Gate): void => {
    setSelectedCashierGate(gate);
    setCashierActionError('');
    setShowCashierDialog(true);
  };

  const openUnassignConfirm = (gate: Gate): void => {
    setSelectedCashierGate(gate);
    setCashierActionError('');
    setShowUnassignConfirm(true);
  };

  const handleModeSubmit = async (): Promise<void> => {
    if (!selectedCashierGate) {
      setCashierActionError('Gate tidak ditemukan');
      return;
    }

    setIsCashierActionSubmitting(true);
    setCashierActionError('');
    updateGateCashierRowState(selectedCashierGate.id, {
      isLoading: true,
      error: '',
    });

    try {
      const updatedMode = await updateGateMode(selectedZoneId, selectedCashierGate.id, selectedGateMode);
      const nextMode = updatedMode ?? selectedGateMode;

      setGates((previousGates) =>
        previousGates.map((gate) =>
          gate.id === selectedCashierGate.id
            ? {
                ...gate,
                mode: nextMode,
              }
            : gate
        )
      );

      updateGateCashierRowState(selectedCashierGate.id, {
        isLoading: false,
        error: '',
      });

      addToast({
        variant: 'success',
        title: 'Mode gate berhasil diubah',
        description: `${selectedCashierGate.name} sekarang menggunakan mode ${formatGateModeLabel(nextMode)}`,
        duration: 5000,
      });

      setShowModeDialog(false);
      setSelectedCashierGate(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal mengubah mode gate';
      setCashierActionError(message);
      updateGateCashierRowState(selectedCashierGate.id, {
        isLoading: false,
        error: message,
      });
      addToast({
        variant: 'error',
        title: 'Gagal mengubah mode gate',
        description: message,
        duration: 6000,
      });
    } finally {
      setIsCashierActionSubmitting(false);
    }
  };

  const handleAssignCashier = async (user: User): Promise<void> => {
    if (!selectedCashierGate) {
      throw new Error('Gate tidak ditemukan');
    }

    updateGateCashierRowState(selectedCashierGate.id, {
      isLoading: true,
      error: '',
    });

    try {
      const assignment = await assignGateCashier(selectedZoneId, selectedCashierGate.id, user.id);
      const assignedUser = assignment.user ?? user;

      updateGateCashierRowState(selectedCashierGate.id, {
        user: assignedUser,
        isLoading: false,
        error: '',
      });

      addToast({
        variant: 'success',
        title: 'Kasir berhasil di-assign',
        description: `${assignedUser.name} ditugaskan ke ${selectedCashierGate.name}`,
        duration: 5000,
      });

      setSelectedCashierGate(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal assign cashier';
      updateGateCashierRowState(selectedCashierGate.id, {
        isLoading: false,
        error: message,
      });
      addToast({
        variant: 'error',
        title: 'Gagal assign cashier',
        description: message,
        duration: 6000,
      });
      throw error;
    }
  };

  const handleUnassignCashier = async (): Promise<void> => {
    if (!selectedCashierGate) {
      setCashierActionError('Gate tidak ditemukan');
      return;
    }

    setIsCashierActionSubmitting(true);
    setCashierActionError('');
    updateGateCashierRowState(selectedCashierGate.id, {
      isLoading: true,
      error: '',
    });

    try {
      await unassignGateCashier(selectedZoneId, selectedCashierGate.id);

      updateGateCashierRowState(selectedCashierGate.id, {
        user: null,
        isLoading: false,
        error: '',
      });

      addToast({
        variant: 'success',
        title: 'Kasir berhasil dihapus',
        description: `${selectedCashierGate.name} sekarang belum memiliki kasir assigned`,
        duration: 5000,
      });

      setShowUnassignConfirm(false);
      setSelectedCashierGate(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal unassign cashier';
      setCashierActionError(message);
      updateGateCashierRowState(selectedCashierGate.id, {
        isLoading: false,
        error: message,
      });
      addToast({
        variant: 'error',
        title: 'Gagal unassign cashier',
        description: message,
        duration: 6000,
      });
    } finally {
      setIsCashierActionSubmitting(false);
    }
  };

  const handleRefreshAssignment = async (gate: Gate): Promise<void> => {
    updateGateCashierRowState(gate.id, {
      isLoading: true,
      error: '',
    });

    try {
      const assignment = await getGateCashierAssignment(selectedZoneId, gate.id);

      updateGateCashierRowState(gate.id, {
        user: assignment.user,
        isLoading: false,
        error: '',
      });

      addToast({
        variant: 'info',
        title: 'Assignment berhasil diperbarui',
        description: `Data cashier untuk ${gate.name} sudah disegarkan`,
        duration: 4000,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal refresh assignment';
      updateGateCashierRowState(gate.id, {
        isLoading: false,
        error: message,
      });
      addToast({
        variant: 'error',
        title: 'Gagal refresh assignment',
        description: message,
        duration: 6000,
      });
    }
  };

  const closeModeDialog = (): void => {
    setShowModeDialog(false);
    setSelectedCashierGate(null);
    setCashierActionError('');
  };

  const closeUnassignDialog = (): void => {
    setShowUnassignConfirm(false);
    setSelectedCashierGate(null);
    setCashierActionError('');
  };

  const closeCashierDialog = (): void => {
    setShowCashierDialog(false);
    setSelectedCashierGate(null);
    setCashierActionError('');
  };

  const canManageGates = hasPermission('gate.manage');

  const getGateTypeBadge = (gate: Gate) => {
    const isEntry = gate.gate_type === 'entry';
    return (
      <Badge variant={isEntry ? 'default' : 'secondary'}>
        {isEntry ? 'Entry' : 'Exit'}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gate Parkir</h1>
          <p className="text-muted-foreground mt-1">Kelola gate entry dan exit parkir</p>
        </div>
        <div className="flex gap-2">
          {hasPermission('gate.pair') && selectedZoneId && (
            <Button
              onClick={() => setShowPairingModal(true)}
              className="gap-2"
            >
              <Icon icon="solar:qr-code-linear" width={20} height={20} />
              Pair Kiosk
            </Button>
          )}
          {canManageGates && selectedZoneId && <AddGateModal zoneId={selectedZoneId} onSubmit={handleAddGate} />}
        </div>
      </div>

      {/* Zone Selector */}
      <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-foreground">Pilih Zona</label>
          <Select value={selectedZoneId} onValueChange={setSelectedZoneId} disabled={zonesLoading || zones.length === 0}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Loading zones..." />
            </SelectTrigger>
            <SelectContent>
              {zones.map((zone) => (
                <SelectItem key={zone.id} value={zone.id}>
                  {zone.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Empty State - No Zone Selected */}
      {!selectedZoneId && (
        <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700">
          <div className="flex justify-center py-12">
            <div className="flex flex-col items-center gap-2">
              <Icon
                icon="solar:map-linear"
                width={48}
                height={48}
                className="text-muted-foreground"
              />
              <p className="text-muted-foreground">Pilih zona untuk melihat gates</p>
            </div>
          </div>
        </Card>
      )}

      {/* Search */}
      {selectedZoneId && (
        <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700">
          <div className="flex gap-2">
            <Input
              placeholder="Cari nama gate..."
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
      )}

      {/* Table */}
      {selectedZoneId && (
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
          ) : gates.length === 0 ? (
            <div className="flex justify-center py-12">
              <div className="flex flex-col items-center gap-2">
                <Icon
                  icon="solar:map-linear"
                  width={48}
                  height={48}
                  className="text-muted-foreground"
                />
                <p className="text-muted-foreground">Tidak ada gate ditemukan</p>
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
                      Tipe
                    </th>
                    <th className="text-left font-semibold p-3 text-foreground">
                      Mode
                    </th>
                    <th className="text-left font-semibold p-3 text-foreground">
                      Kasir
                    </th>
                    <th className="text-left font-semibold p-3 text-foreground">
                      Lokasi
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
                  {gates.map((gate) => (
                    <tr
                      key={gate.id}
                      className="border-b border-border dark:border-slate-700 hover:bg-muted/50 dark:hover:bg-slate-700/50 transition-colors"
                    >
                      <td className="p-3 font-medium text-foreground">
                        {gate.name}
                      </td>
                      <td className="p-3">{getGateTypeBadge(gate)}</td>
                      <td className="p-3">
                        <Badge variant={getGateModeBadgeVariant(gate.mode)}>
                          {formatGateModeLabel(gate.mode)}
                        </Badge>
                      </td>
                      <td className="p-3">
                        {(() => {
                          const cashierState = gateCashierByGateId[gate.id] ?? {
                            user: null,
                            isLoading: true,
                            error: '',
                          };
                          const hasCashierWarning =
                            gate.mode === 'manless' && Boolean(cashierState.user);

                          return (
                            <div className="flex flex-col gap-1">
                              {cashierState.isLoading ? (
                                <Badge variant="info" className="w-fit gap-2">
                                  <Icon icon="solar:loading-1-bold" width={14} height={14} className="animate-spin" />
                                  Memuat...
                                </Badge>
                              ) : cashierState.user ? (
                                <>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <Badge
                                      variant={getCashierBadgeVariant(cashierState.user, cashierState.isLoading)}
                                      className="w-fit"
                                    >
                                      {cashierState.user.name}
                                    </Badge>
                                    {!cashierState.user.is_active && (
                                      <Badge variant="outlineWarning" className="w-fit">
                                        Nonaktif
                                      </Badge>
                                    )}
                                  </div>
                                  <span className="text-xs text-muted-foreground">
                                    {cashierState.user.role.name || 'Tanpa role'}
                                  </span>
                                </>
                              ) : (
                                <Badge variant="gray" className="w-fit">
                                  Belum ada
                                </Badge>
                              )}

                              {hasCashierWarning && (
                                <span className="text-xs text-warning">
                                  Gate mode manless tapi masih ada cashier assigned.
                                </span>
                              )}

                              {cashierState.error && (
                                <span className="text-xs text-error">{cashierState.error}</span>
                              )}
                            </div>
                          );
                        })()}
                      </td>
                      <td className="p-3 text-muted-foreground max-w-xs truncate">
                        {gate.location_desc}
                      </td>
                      <td className="p-3 text-center">
                        <Badge
                          variant={gate.is_active ? 'default' : 'secondary'}
                          className="justify-center"
                        >
                          {gate.is_active ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex flex-wrap justify-center gap-2">
                          {canManageCashier && (() => {
                            const cashierState = gateCashierByGateId[gate.id] ?? {
                              user: null,
                              isLoading: true,
                              error: '',
                            };
                            const gateBusy =
                              cashierState.isLoading ||
                              (isCashierActionSubmitting && selectedCashierGate?.id === gate.id);

                            return (
                              <>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openModeDialog(gate)}
                                  disabled={gateBusy}
                                  className="gap-2"
                                >
                                  <Icon icon="solar:repeat-bold" width={16} height={16} />
                                  Ubah Mode
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openCashierDialog(gate)}
                                  disabled={gateBusy}
                                  className="gap-2"
                                >
                                  <Icon icon="solar:user-rounded-bold" width={16} height={16} />
                                  Assign Cashier
                                </Button>
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => openUnassignConfirm(gate)}
                                  disabled={gateBusy || !cashierState.user}
                                  className="gap-2"
                                >
                                  <Icon icon="solar:trash-bin-trash-bold" width={16} height={16} />
                                  Unassign
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => void handleRefreshAssignment(gate)}
                                  disabled={gateBusy}
                                  className="gap-2"
                                >
                                  <Icon icon="solar:refresh-circle-bold" width={16} height={16} />
                                  Refresh
                                </Button>
                              </>
                            );
                          })()}
                          {canManageGates && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(gate)}
                                className="p-2 rounded hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors text-blue-600 dark:text-blue-400"
                                title="Edit"
                              >
                                <Icon icon="solar:pen-bold" width={18} height={18} />
                              </button>
                              <button
                                type="button"
                                onClick={() => openDeleteConfirm(gate)}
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
      )}

      {/* Edit Gate Modal */}
      {selectedGate && (
        <AddGateModal
          zoneId={selectedZoneId}
          mode="edit"
          initialData={selectedGate}
          onEdit={handleEditGate}
          open={showEditModal}
          onOpenChange={setShowEditModal}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Gate</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus gate "{selectedGate?.name}"?
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900 rounded text-red-600 dark:text-red-400 text-sm">
              {deleteError}
            </div>
          )}

          <DialogFooter className="flex gap-2 sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(false)}
              disabled={isSubmitting}
              className="rounded-md"
            >
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isSubmitting}
              className="rounded-md"
            >
              {isSubmitting ? 'Menghapus...' : 'Hapus'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Mode Dialog */}
      <Dialog
        open={showModeDialog}
        onOpenChange={(open) => {
          if (open) {
            setShowModeDialog(true);
            return;
          }

          closeModeDialog();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ubah Mode Gate</DialogTitle>
            <DialogDescription>
              {selectedCashierGate
                ? `Ubah mode untuk gate "${selectedCashierGate.name}".`
                : 'Pilih gate terlebih dahulu.'}
            </DialogDescription>
          </DialogHeader>

          {cashierActionError && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400">
              {cashierActionError}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Mode *</label>
            <Select
              value={selectedGateMode}
              onValueChange={(value) => {
                if (value === 'manless' || value === 'with_cashier') {
                  setSelectedGateMode(value);
                }
              }}
              disabled={isCashierActionSubmitting}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih mode gate" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="manless">Manless</SelectItem>
                <SelectItem value="with_cashier">Dengan Kasir</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Mode ini dipakai di level gate. Assignment cashier tetap bisa dilihat terpisah.
            </p>
          </div>

          <DialogFooter className="flex gap-2 sm:justify-end">
            <Button
              variant="outline"
              onClick={closeModeDialog}
              disabled={isCashierActionSubmitting}
            >
              Batal
            </Button>
            <Button onClick={() => void handleModeSubmit()} disabled={isCashierActionSubmitting}>
              {isCashierActionSubmitting ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Unassign Cashier Confirmation */}
      <Dialog
        open={showUnassignConfirm}
        onOpenChange={(open) => {
          if (open) {
            setShowUnassignConfirm(true);
            return;
          }

          closeUnassignDialog();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Unassign Cashier</DialogTitle>
            <DialogDescription>
              {selectedCashierGate
                ? `Hapus assignment cashier dari gate "${selectedCashierGate.name}"?`
                : 'Pilih gate terlebih dahulu.'}
            </DialogDescription>
          </DialogHeader>

          {cashierActionError && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400">
              {cashierActionError}
            </div>
          )}

          <DialogFooter className="flex gap-2 sm:justify-end">
            <Button
              variant="outline"
              onClick={closeUnassignDialog}
              disabled={isCashierActionSubmitting}
            >
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={() => void handleUnassignCashier()}
              disabled={isCashierActionSubmitting}
            >
              {isCashierActionSubmitting ? 'Menghapus...' : 'Unassign'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cashier Assign Modal */}
      {selectedCashierGate && (
        <GateCashierModal
          open={showCashierDialog}
          onOpenChange={(open) => {
            if (open) {
              setShowCashierDialog(true);
              return;
            }

            closeCashierDialog();
          }}
          gateName={selectedCashierGate.name}
          currentCashier={gateCashierByGateId[selectedCashierGate.id]?.user ?? null}
          onSubmit={handleAssignCashier}
        />
      )}

      {/* Pairing Modal */}
      <PairingModal
        open={showPairingModal}
        onOpenChange={setShowPairingModal}
        gates={gates}
        selectedZoneId={selectedZoneId}
        initialCode={pairingCodeFromUrl || undefined}
      />
    </div>
  );
}

export default GatePage;
