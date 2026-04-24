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
import { getFeeConfigs, createFeeConfig, updateFeeConfig, deleteFeeConfig, getHolidayRates, createHolidayRate, updateHolidayRate, deleteHolidayRate, getVehicleTypes } from 'src/lib/feeApi';
import { getZones } from 'src/lib/zoneApi';
import type { FeeConfig, FeeConfigCreatePayload, FeeTierPayload, HolidayRate, HolidayRateCreatePayload, VehicleType } from 'src/types/fee';
import type { Zone } from 'src/types/zone';

function FeePage(): React.JSX.Element {
  const { hasPermission } = usePermission();
  const canEditFee = hasPermission('fee.edit');

  // ===== SHARED STATE =====
  const [zones, setZones] = useState<Zone[]>([]);
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>([]);
  const [, setIsLoadingMeta] = useState(true);

  // ===== TAB STATE =====
  const [activeTab, setActiveTab] = useState<'configs' | 'holidays'>('configs');

  // ===== FEE CONFIG STATE =====
  const [feeConfigs, setFeeConfigs] = useState<FeeConfig[]>([]);
  const [isLoadingConfigs, setIsLoadingConfigs] = useState(false);
  const [currentConfigPage, setCurrentConfigPage] = useState(1);
  const [configPagination, setConfigPagination] = useState({ total: 0, per_page: 20, last_page: 1 });
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [isSubmittingConfig, setIsSubmittingConfig] = useState(false);
  const [configMode, setConfigMode] = useState<'create' | 'edit'>('create');
  const [selectedConfig, setSelectedConfig] = useState<FeeConfig | null>(null);
  const [showConfigDeleteConfirm, setShowConfigDeleteConfirm] = useState(false);

  // Config form state
  const [configForm, setConfigForm] = useState({
    zone_id: '',
    vehicle_type_id: '',
    base_fee: '',
    grace_period_minutes: '',
    effective_from: '',
    effective_until: '',
    tiers: [{ tier_order: 1, duration_minutes: 60, fee_amount: 5000, is_last_tier: true }] as FeeTierPayload[],
  });

  // ===== HOLIDAY RATE STATE =====
  const [holidayRates, setHolidayRates] = useState<HolidayRate[]>([]);
  const [isLoadingHolidays, setIsLoadingHolidays] = useState(false);
  const [currentHolidayPage, setCurrentHolidayPage] = useState(1);
  const [holidayPagination, setHolidayPagination] = useState({ total: 0, per_page: 20, last_page: 1 });
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [isSubmittingHoliday, setIsSubmittingHoliday] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedHoliday, setSelectedHoliday] = useState<HolidayRate | null>(null);
  const [holidayMode, setHolidayMode] = useState<'create' | 'edit'>('create');

  // Holiday form state
  const [holidayForm, setHolidayForm] = useState({
    name: '',
    date_start: '',
    date_end: '',
    rate_type: 'multiplier' as 'multiplier' | 'override',
    multiplier: '',
    override_fee: '',
    applies_to_zone_id: '',
    applies_to_vehicle_type_id: '',
  });

  // ===== FETCH METADATA =====
  useEffect(() => {
    const fetchMetadata = async () => {
      setIsLoadingMeta(true);
      try {
        const [zonesRes, vehicleTypesRes] = await Promise.all([
          getZones({ active: true }),
          getVehicleTypes(),
        ]);
        setZones(zonesRes.data);
        setVehicleTypes(vehicleTypesRes);
      } catch (error) {
        console.error('Failed to fetch metadata:', error);
      } finally {
        setIsLoadingMeta(false);
      }
    };
    fetchMetadata();
  }, []);

  // ===== FETCH FEE CONFIGS =====
  const fetchFeeConfigs = async (page: number = 1) => {
    setIsLoadingConfigs(true);
    try {
      const response = await getFeeConfigs({ page });
      setFeeConfigs(response.data);
      setConfigPagination({
        total: response.pagination.meta.total,
        per_page: response.pagination.meta.per_page,
        last_page: response.pagination.meta.last_page,
      });
      setCurrentConfigPage(page);
    } catch (error) {
      console.error('Failed to fetch fee configs:', error);
    } finally {
      setIsLoadingConfigs(false);
    }
  };

  // ===== FETCH HOLIDAY RATES =====
  const fetchHolidayRates = async (page: number = 1) => {
    setIsLoadingHolidays(true);
    try {
      const response = await getHolidayRates({ page });
      setHolidayRates(response.data);
      setHolidayPagination({
        total: response.pagination.meta.total,
        per_page: response.pagination.meta.per_page,
        last_page: response.pagination.meta.last_page,
      });
      setCurrentHolidayPage(page);
    } catch (error) {
      console.error('Failed to fetch holiday rates:', error);
    } finally {
      setIsLoadingHolidays(false);
    }
  };

  // Fetch on tab change
  useEffect(() => {
    if (activeTab === 'configs') {
      fetchFeeConfigs(1);
    } else {
      fetchHolidayRates(1);
    }
  }, [activeTab]);

  // ===== FEE CONFIG HANDLERS =====
  const handleAddConfigClick = () => {
    setConfigMode('create');
    setSelectedConfig(null);
    setConfigForm({
      zone_id: '',
      vehicle_type_id: '',
      base_fee: '',
      grace_period_minutes: '',
      effective_from: '',
      effective_until: '',
      tiers: [{ tier_order: 1, duration_minutes: 60, fee_amount: 5000, is_last_tier: true }],
    });
    setShowConfigModal(true);
  };

  const handleEditConfigClick = (config: FeeConfig) => {
    setConfigMode('edit');
    setSelectedConfig(config);
    setConfigForm({
      zone_id: config.zone_id,
      vehicle_type_id: config.vehicle_type_id,
      base_fee: String(config.base_fee),
      grace_period_minutes: String(config.grace_period_minutes),
      effective_from: config.effective_from.split('T')[0],
      effective_until: config.effective_until ? config.effective_until.split('T')[0] : '',
      tiers: config.tiers,
    });
    setShowConfigModal(true);
  };

  const handleAddTier = () => {
    const newTierOrder = Math.max(...configForm.tiers.map(t => t.tier_order), 0) + 1;
    setConfigForm(prev => ({
      ...prev,
      tiers: [
        ...prev.tiers.map(t => ({ ...t, is_last_tier: false })),
        { tier_order: newTierOrder, duration_minutes: 120, fee_amount: 10000, is_last_tier: true },
      ],
    }));
  };

  const handleRemoveTier = (index: number) => {
    if (configForm.tiers.length > 1) {
      const newTiers = configForm.tiers.filter((_, i) => i !== index);
      // Ensure exactly one tier has is_last_tier: true
      newTiers[newTiers.length - 1] = { ...newTiers[newTiers.length - 1], is_last_tier: true };
      setConfigForm(prev => ({ ...prev, tiers: newTiers }));
    }
  };

  const handleUpdateTier = (index: number, field: string, value: any) => {
    const newTiers = [...configForm.tiers];
    newTiers[index] = { ...newTiers[index], [field]: field === 'is_last_tier' ? value : value === '' ? value : field === 'tier_order' || field === 'duration_minutes' ? parseInt(value) : parseFloat(value) };
    
    // Ensure only one is_last_tier: true
    if (field === 'is_last_tier' && value) {
      newTiers.forEach((t, i) => {
        if (i !== index) t.is_last_tier = false;
      });
    }
    
    setConfigForm(prev => ({ ...prev, tiers: newTiers }));
  };

  const handleSubmitConfig = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!configForm.zone_id || !configForm.vehicle_type_id || !configForm.base_fee || !configForm.effective_from) {
      alert('Please fill in all required fields');
      return;
    }

    if (configForm.tiers.length === 0) {
      alert('At least 1 tier is required');
      return;
    }

    const lastTierCount = configForm.tiers.filter(t => t.is_last_tier).length;
    if (lastTierCount !== 1) {
      alert('Exactly 1 tier must be marked as last tier');
      return;
    }

    setIsSubmittingConfig(true);
    try {
      const payload: FeeConfigCreatePayload = {
        zone_id: configForm.zone_id,
        vehicle_type_id: configForm.vehicle_type_id,
        base_fee: parseInt(configForm.base_fee),
        grace_period_minutes: parseInt(configForm.grace_period_minutes || '0'),
        effective_from: new Date(configForm.effective_from).toISOString(),
        effective_until: configForm.effective_until ? new Date(configForm.effective_until).toISOString() : null,
        tiers: configForm.tiers,
      };

      if (configMode === 'create') {
        await createFeeConfig(payload);
      } else if (selectedConfig) {
        await updateFeeConfig(selectedConfig.id, payload);
      }

      setShowConfigModal(false);
      fetchFeeConfigs(currentConfigPage);
    } catch (error) {
      console.error('Failed to save fee config:', error);
      alert('Failed to save fee config');
    } finally {
      setIsSubmittingConfig(false);
    }
  };

  const handleDeleteConfig = async (config: FeeConfig) => {
    setSelectedConfig(config);
    setShowConfigDeleteConfirm(true);
  };

  const confirmDeleteConfig = async () => {
    if (!selectedConfig) return;

    setIsSubmittingConfig(true);
    try {
      await deleteFeeConfig(selectedConfig.id);
      setShowConfigDeleteConfirm(false);
      setSelectedConfig(null);
      fetchFeeConfigs(currentConfigPage);
    } catch (error) {
      console.error('Failed to delete fee config:', error);
      alert('Failed to delete fee config');
    } finally {
      setIsSubmittingConfig(false);
    }
  };

  // ===== HOLIDAY RATE HANDLERS =====
  const handleAddHolidayClick = () => {
    setHolidayMode('create');
    setSelectedHoliday(null);
    setHolidayForm({
      name: '',
      date_start: '',
      date_end: '',
      rate_type: 'multiplier',
      multiplier: '',
      override_fee: '',
      applies_to_zone_id: '',
      applies_to_vehicle_type_id: '',
    });
    setShowHolidayModal(true);
  };

  const handleEditHolidayClick = (holiday: HolidayRate) => {
    setHolidayMode('edit');
    setSelectedHoliday(holiday);
    setHolidayForm({
      name: holiday.name,
      date_start: holiday.date_start.split('T')[0],
      date_end: holiday.date_end.split('T')[0],
      rate_type: holiday.rate_type,
      multiplier: holiday.rate_type === 'multiplier' ? String(holiday.multiplier) : '',
      override_fee: holiday.rate_type === 'override' ? String(holiday.override_fee) : '',
      applies_to_zone_id: holiday.applies_to_zone_id || '',
      applies_to_vehicle_type_id: holiday.applies_to_vehicle_type_id || '',
    });
    setShowHolidayModal(true);
  };

  const handleSubmitHoliday = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!holidayForm.name || !holidayForm.date_start || !holidayForm.date_end) {
      alert('Please fill in all required fields');
      return;
    }

    setIsSubmittingHoliday(true);
    try {
      let payload: HolidayRateCreatePayload;

      if (holidayForm.rate_type === 'multiplier') {
        if (!holidayForm.multiplier) {
          alert('Please enter multiplier value');
          return;
        }
        payload = {
          name: holidayForm.name,
          date_start: holidayForm.date_start,
          date_end: holidayForm.date_end,
          rate_type: 'multiplier',
          multiplier: parseFloat(holidayForm.multiplier),
          applies_to_zone_id: holidayForm.applies_to_zone_id || null,
          applies_to_vehicle_type_id: holidayForm.applies_to_vehicle_type_id || null,
        };
      } else {
        if (!holidayForm.override_fee) {
          alert('Please enter override fee');
          return;
        }
        payload = {
          name: holidayForm.name,
          date_start: holidayForm.date_start,
          date_end: holidayForm.date_end,
          rate_type: 'override',
          override_fee: parseInt(holidayForm.override_fee),
          applies_to_zone_id: holidayForm.applies_to_zone_id || null,
          applies_to_vehicle_type_id: holidayForm.applies_to_vehicle_type_id || null,
        };
      }

      if (holidayMode === 'create') {
        await createHolidayRate(payload);
      } else if (selectedHoliday) {
        await updateHolidayRate(selectedHoliday.id, payload);
      }

      setShowHolidayModal(false);
      fetchHolidayRates(currentHolidayPage);
    } catch (error) {
      console.error('Failed to save holiday rate:', error);
      alert('Failed to save holiday rate');
    } finally {
      setIsSubmittingHoliday(false);
    }
  };

  const handleDeleteHoliday = async () => {
    if (!selectedHoliday) return;

    try {
      await deleteHolidayRate(selectedHoliday.id);
      setShowDeleteConfirm(false);
      setSelectedHoliday(null);
      fetchHolidayRates(currentHolidayPage);
    } catch (error) {
      console.error('Failed to delete holiday rate:', error);
      alert('Failed to delete holiday rate');
    }
  };

  // ===== HELPER FUNCTIONS =====
  const formatRupiah = (amount: number | string): string => {
    const num = typeof amount === 'string' ? parseInt(amount) : amount;
    if (isNaN(num)) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  const getZoneName = (zoneId: string) => zones.find(z => z.id === zoneId)?.name || '-';
  const getVehicleTypeName = (typeId: string) => vehicleTypes.find(v => v.id === typeId)?.name || '-';
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tarif Parkir</h1>
          <p className="text-muted-foreground mt-1">Kelola konfigurasi tarif dan tarif hari libur</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border dark:border-slate-600">
        <button
          onClick={() => setActiveTab('configs')}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'configs'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Konfigurasi Tarif
        </button>
        <button
          onClick={() => setActiveTab('holidays')}
          className={`px-4 py-2 font-medium border-b-2 transition-colors hidden ${
            activeTab === 'holidays'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Tarif Hari Libur
        </button>
      </div>

      {/* TAB 1: KONFIGURASI TARIF */}
      {activeTab === 'configs' && (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex justify-end">
            {canEditFee && (
              <Button onClick={handleAddConfigClick} className="gap-2">
                <Icon icon="solar:add-circle-bold" width={20} height={20} />
                Tambah Konfigurasi
              </Button>
            )}
          </div>

          {/* Table */}
          <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700 overflow-hidden">
            {isLoadingConfigs ? (
              <div className="flex justify-center py-12">
                <div className="flex flex-col items-center gap-2">
                  <Icon icon="solar:loading-1-bold" width={32} height={32} className="text-primary animate-spin" />
                  <p className="text-muted-foreground">Loading...</p>
                </div>
              </div>
            ) : feeConfigs.length === 0 ? (
              <div className="flex justify-center py-12">
                <div className="flex flex-col items-center gap-2">
                  <Icon icon="solar:tag-linear" width={48} height={48} className="text-muted-foreground" />
                  <p className="text-muted-foreground">Belum ada konfigurasi tarif</p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-border dark:border-slate-600">
                    <tr>
                      <th className="text-left font-semibold p-3 text-foreground">Zona</th>
                      <th className="text-left font-semibold p-3 text-foreground">Tipe Kendaraan</th>
                      <th className="text-right font-semibold p-3 text-foreground">Base Fee</th>
                      <th className="text-left font-semibold p-3 text-foreground">Grace Period</th>
                      <th className="text-left font-semibold p-3 text-foreground">Berlaku Dari</th>
                      <th className="text-center font-semibold p-3 text-foreground">Status</th>
                      <th className="text-center font-semibold p-3 text-foreground">Tiers</th>
                      <th className="text-center font-semibold p-3 text-foreground">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feeConfigs.map(config => (
                      <tr key={config.id} className="border-b border-border dark:border-slate-700 hover:bg-muted/50 dark:hover:bg-slate-700/50 transition-colors">
                        <td className="p-3 font-medium text-foreground">{getZoneName(config.zone_id)}</td>
                        <td className="p-3 text-muted-foreground">{getVehicleTypeName(config.vehicle_type_id)}</td>
                        <td className="p-3 text-right text-foreground">{formatRupiah(config.base_fee)}</td>
                        <td className="p-3 text-muted-foreground">{config.grace_period_minutes} min</td>
                        <td className="p-3 text-muted-foreground">{formatDate(config.effective_from)}</td>
                        <td className="p-3 text-center">
                          <Badge variant={config.is_active ? 'default' : 'secondary'} className="justify-center">
                            {config.is_active ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                        </td>
                        <td className="p-3 text-center">
                          <Badge variant="outline">{config.tiers.length} tier</Badge>
                        </td>
                        <td className="p-3 text-center">
                          {canEditFee && (
                            <div className="flex justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleEditConfigClick(config)}
                                className="p-2 rounded hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors text-blue-600 dark:text-blue-400"
                                title="Edit"
                              >
                                <Icon icon="solar:pen-bold" width={18} height={18} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteConfig(config)}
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

            {/* Pagination for fee configs */}
            {feeConfigs.length > 0 && (
              <div className="flex items-center justify-between border-t border-border dark:border-slate-700 p-4">
                <div className="text-sm text-muted-foreground">
                  Menampilkan {(currentConfigPage - 1) * configPagination.per_page + 1}-{Math.min(currentConfigPage * configPagination.per_page, configPagination.total)} dari {configPagination.total} data
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchFeeConfigs(currentConfigPage - 1)}
                    disabled={currentConfigPage === 1}
                    className="rounded-md"
                  >
                    Sebelumnya
                  </Button>
                  <span className="text-sm font-medium">{currentConfigPage} / {configPagination.last_page}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchFeeConfigs(currentConfigPage + 1)}
                    disabled={currentConfigPage === configPagination.last_page}
                    className="rounded-md"
                  >
                    Selanjutnya
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {/* Config Modal */}
          <Dialog open={showConfigModal} onOpenChange={setShowConfigModal}>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{configMode === 'edit' ? 'Edit Konfigurasi Tarif' : 'Tambah Konfigurasi Tarif'}</DialogTitle>
                <DialogDescription>Buat konfigurasi tarif baru untuk zona dan tipe kendaraan</DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmitConfig} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {/* Zona */}
                  <div>
                    <label className="text-sm font-medium text-foreground">Zona *</label>
                    <Select value={configForm.zone_id} onValueChange={(value) => setConfigForm(prev => ({ ...prev, zone_id: value }))}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Pilih zona" />
                      </SelectTrigger>
                      <SelectContent>
                        {zones.map(zone => (
                          <SelectItem key={zone.id} value={zone.id}>{zone.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Tipe Kendaraan */}
                  <div>
                    <label className="text-sm font-medium text-foreground">Tipe Kendaraan *</label>
                    <Select value={configForm.vehicle_type_id} onValueChange={(value) => setConfigForm(prev => ({ ...prev, vehicle_type_id: value }))}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Pilih tipe" />
                      </SelectTrigger>
                      <SelectContent>
                        {vehicleTypes.map(vt => (
                          <SelectItem key={vt.id} value={vt.id}>{vt.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Base Fee */}
                  <div>
                    <label className="text-sm font-medium text-foreground">Base Fee (Rp) *</label>
                    <Input
                      type="number"
                      value={configForm.base_fee}
                      onChange={(e) => setConfigForm(prev => ({ ...prev, base_fee: e.target.value }))}
                      placeholder="5000"
                      className="mt-1"
                    />
                  </div>

                  {/* Grace Period */}
                  <div>
                    <label className="text-sm font-medium text-foreground">Grace Period (menit)</label>
                    <Input
                      type="number"
                      value={configForm.grace_period_minutes}
                      onChange={(e) => setConfigForm(prev => ({ ...prev, grace_period_minutes: e.target.value }))}
                      placeholder="15"
                      className="mt-1"
                    />
                  </div>

                  {/* Effective From */}
                  <div>
                    <label className="text-sm font-medium text-foreground">Berlaku Dari *</label>
                    <Input
                      type="date"
                      value={configForm.effective_from}
                      onChange={(e) => setConfigForm(prev => ({ ...prev, effective_from: e.target.value }))}
                      className="mt-1"
                    />
                  </div>

                  {/* Effective Until */}
                  <div>
                    <label className="text-sm font-medium text-foreground">Berlaku Hingga</label>
                    <Input
                      type="date"
                      value={configForm.effective_until}
                      onChange={(e) => setConfigForm(prev => ({ ...prev, effective_until: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                </div>

                {/* Tiers */}
                <div className="border-t border-border dark:border-slate-600 pt-4">
                  <div className="flex justify-between items-center mb-3">
                    <label className="text-sm font-medium text-foreground">Tiers *</label>
                    <Button type="button" size="sm" variant="outline" onClick={handleAddTier} className="gap-1">
                      <Icon icon="solar:add-circle-bold" width={16} height={16} />
                      Tambah Tier
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {configForm.tiers.map((tier, index) => (
                      <div key={index} className="flex gap-2 items-end p-3 bg-muted/50 dark:bg-slate-700/50 rounded border border-border dark:border-slate-600">
                        <div className="flex-1">
                          <label className="text-xs font-medium text-muted-foreground">Durasi (menit)</label>
                          <Input
                            type="number"
                            value={tier.duration_minutes}
                            onChange={(e) => handleUpdateTier(index, 'duration_minutes', e.target.value)}
                            placeholder="60"
                            className="mt-1"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="text-xs font-medium text-muted-foreground">Fee (Rp)</label>
                          <Input
                            type="number"
                            value={tier.fee_amount}
                            onChange={(e) => handleUpdateTier(index, 'fee_amount', e.target.value)}
                            placeholder="5000"
                            className="mt-1"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={tier.is_last_tier}
                            onChange={(e) => handleUpdateTier(index, 'is_last_tier', e.target.checked)}
                            className="h-4 w-4"
                            title="Last tier"
                          />
                          <span className="text-xs text-muted-foreground">Last</span>
                        </div>
                        {configForm.tiers.length > 1 && (
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRemoveTier(index)}
                            className="h-10 w-10 p-0"
                          >
                            <Icon icon="solar:trash-bin-trash-bold" width={16} height={16} />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </form>

              <DialogFooter className="flex gap-2 sm:justify-end">
                <Button variant="outline" onClick={() => setShowConfigModal(false)} className="rounded-md">
                  Batal
                </Button>
                <Button onClick={handleSubmitConfig} disabled={isSubmittingConfig} className="rounded-md">
                  {isSubmittingConfig ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {/* TAB 2: TARIF HARI LIBUR */}
      {activeTab === 'holidays' && (
        <div className="space-y-6 hidden">
          {/* Header */}
          <div className="flex justify-end">
            {canEditFee && (
              <Button onClick={handleAddHolidayClick} className="gap-2">
                <Icon icon="solar:calendar-mark-bold" width={20} height={20} />
                Tambah Tarif Libur
              </Button>
            )}
          </div>

          {/* Table */}
          <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700 overflow-hidden">
            {isLoadingHolidays ? (
              <div className="flex justify-center py-12">
                <div className="flex flex-col items-center gap-2">
                  <Icon icon="solar:loading-1-bold" width={32} height={32} className="text-primary animate-spin" />
                  <p className="text-muted-foreground">Loading...</p>
                </div>
              </div>
            ) : holidayRates.length === 0 ? (
              <div className="flex justify-center py-12">
                <div className="flex flex-col items-center gap-2">
                  <Icon icon="solar:calendar-linear" width={48} height={48} className="text-muted-foreground" />
                  <p className="text-muted-foreground">Belum ada tarif hari libur</p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-border dark:border-slate-600">
                    <tr>
                      <th className="text-left font-semibold p-3 text-foreground">Nama</th>
                      <th className="text-left font-semibold p-3 text-foreground">Tanggal Mulai</th>
                      <th className="text-left font-semibold p-3 text-foreground">Tanggal Selesai</th>
                      <th className="text-left font-semibold p-3 text-foreground">Tipe</th>
                      <th className="text-right font-semibold p-3 text-foreground">Nilai</th>
                      <th className="text-left font-semibold p-3 text-foreground">Zona</th>
                      <th className="text-left font-semibold p-3 text-foreground">Tipe Kendaraan</th>
                      <th className="text-center font-semibold p-3 text-foreground">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holidayRates.map(rate => (
                      <tr key={rate.id} className="border-b border-border dark:border-slate-700 hover:bg-muted/50 dark:hover:bg-slate-700/50 transition-colors">
                        <td className="p-3 font-medium text-foreground">{rate.name}</td>
                        <td className="p-3 text-muted-foreground">{formatDate(rate.date_start)}</td>
                        <td className="p-3 text-muted-foreground">{formatDate(rate.date_end)}</td>
                        <td className="p-3">
                          <Badge variant={rate.rate_type === 'multiplier' ? 'default' : 'secondary'}>
                            {rate.rate_type === 'multiplier' ? 'Multiplier' : 'Override'}
                          </Badge>
                        </td>
                        <td className="p-3 text-right text-foreground">
                          {rate.rate_type === 'multiplier' ? `${rate.multiplier}x` : formatRupiah(rate.override_fee || 0)}
                        </td>
                        <td className="p-3 text-muted-foreground">{rate.applies_to_zone_id ? getZoneName(rate.applies_to_zone_id) : 'Semua'}</td>
                        <td className="p-3 text-muted-foreground">{rate.applies_to_vehicle_type_id ? getVehicleTypeName(rate.applies_to_vehicle_type_id) : 'Semua'}</td>
                        <td className="p-3 text-center">
                          {canEditFee && (
                            <div className="flex gap-2 justify-center">
                              <button
                                type="button"
                                onClick={() => handleEditHolidayClick(rate)}
                                className="p-2 rounded hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors text-blue-600 dark:text-blue-400"
                                title="Edit"
                              >
                                <Icon icon="solar:pen-bold" width={18} height={18} />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedHoliday(rate);
                                  setShowDeleteConfirm(true);
                                }}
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

            {/* Pagination for holiday rates */}
            {holidayRates.length > 0 && (
              <div className="flex items-center justify-between border-t border-border dark:border-slate-700 p-4">
                <div className="text-sm text-muted-foreground">
                  Menampilkan {(currentHolidayPage - 1) * holidayPagination.per_page + 1}-{Math.min(currentHolidayPage * holidayPagination.per_page, holidayPagination.total)} dari {holidayPagination.total} data
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchHolidayRates(currentHolidayPage - 1)}
                    disabled={currentHolidayPage === 1}
                    className="rounded-md"
                  >
                    Sebelumnya
                  </Button>
                  <span className="text-sm font-medium">{currentHolidayPage} / {holidayPagination.last_page}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchHolidayRates(currentHolidayPage + 1)}
                    disabled={currentHolidayPage === holidayPagination.last_page}
                    className="rounded-md"
                  >
                    Selanjutnya
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {/* Holiday Modal */}
          <Dialog open={showHolidayModal} onOpenChange={setShowHolidayModal}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>{holidayMode === 'create' ? 'Tambah Tarif Hari Libur' : 'Edit Tarif Hari Libur'}</DialogTitle>
                <DialogDescription>Buat tarif khusus untuk hari libur atau tanggal istimewa</DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmitHoliday} className="space-y-4">
                {/* Nama */}
                <div>
                  <label className="text-sm font-medium text-foreground">Nama Tarif *</label>
                  <Input
                    value={holidayForm.name}
                    onChange={(e) => setHolidayForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Hari Raya, Liburan Panjang, dll"
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Tanggal Mulai */}
                  <div>
                    <label className="text-sm font-medium text-foreground">Tanggal Mulai *</label>
                    <Input
                      type="date"
                      value={holidayForm.date_start}
                      onChange={(e) => setHolidayForm(prev => ({ ...prev, date_start: e.target.value }))}
                      className="mt-1"
                    />
                  </div>

                  {/* Tanggal Selesai */}
                  <div>
                    <label className="text-sm font-medium text-foreground">Tanggal Selesai *</label>
                    <Input
                      type="date"
                      value={holidayForm.date_end}
                      onChange={(e) => setHolidayForm(prev => ({ ...prev, date_end: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                </div>

                {/* Rate Type */}
                <div>
                  <label className="text-sm font-medium text-foreground">Tipe Rate *</label>
                  <Select value={holidayForm.rate_type} onValueChange={(value) => setHolidayForm(prev => ({ ...prev, rate_type: value as 'multiplier' | 'override' }))}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="multiplier">Multiplier (pengali)</SelectItem>
                      <SelectItem value="override">Override (tarif tetap)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Conditional: Multiplier or Override */}
                {holidayForm.rate_type === 'multiplier' ? (
                  <div>
                    <label className="text-sm font-medium text-foreground">Pengali *</label>
                    <Input
                      type="number"
                      step="0.1"
                      value={holidayForm.multiplier}
                      onChange={(e) => setHolidayForm(prev => ({ ...prev, multiplier: e.target.value }))}
                      placeholder="1.5"
                      className="mt-1"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Contoh: 1.5x = tarif normal × 1.5</p>
                  </div>
                ) : (
                  <div>
                    <label className="text-sm font-medium text-foreground">Tarif Tetap (Rp) *</label>
                    <Input
                      type="number"
                      value={holidayForm.override_fee}
                      onChange={(e) => setHolidayForm(prev => ({ ...prev, override_fee: e.target.value }))}
                      placeholder="50000"
                      className="mt-1"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  {/* Zona (optional) */}
                  <div>
                    <label className="text-sm font-medium text-foreground">Zona (opsional)</label>
                    <Select value={holidayForm.applies_to_zone_id || 'none'} onValueChange={(value) => setHolidayForm(prev => ({ ...prev, applies_to_zone_id: value === 'none' ? '' : value }))}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Semua zona" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Semua zona</SelectItem>
                        {zones.map(zone => (
                          <SelectItem key={zone.id} value={zone.id}>{zone.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Tipe Kendaraan (optional) */}
                  <div>
                    <label className="text-sm font-medium text-foreground">Tipe Kendaraan (opsional)</label>
                    <Select value={holidayForm.applies_to_vehicle_type_id || 'none'} onValueChange={(value) => setHolidayForm(prev => ({ ...prev, applies_to_vehicle_type_id: value === 'none' ? '' : value }))}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Semua tipe" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Semua tipe</SelectItem>
                        {vehicleTypes.map(vt => (
                          <SelectItem key={vt.id} value={vt.id}>{vt.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </form>

              <DialogFooter className="flex gap-2 sm:justify-end">
                <Button variant="outline" onClick={() => setShowHolidayModal(false)} className="rounded-md">
                  Batal
                </Button>
                <Button onClick={handleSubmitHoliday} disabled={isSubmittingHoliday} className="rounded-md">
                  {isSubmittingHoliday ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Config Delete Confirmation Modal */}
          <Dialog open={showConfigDeleteConfirm} onOpenChange={setShowConfigDeleteConfirm}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Hapus konfigurasi tarif</DialogTitle>
                <DialogDescription>
                  Apakah Anda yakin ingin menghapus konfigurasi tarif untuk {selectedConfig && `${getZoneName(selectedConfig.zone_id)} - ${getVehicleTypeName(selectedConfig.vehicle_type_id)}`}?
                </DialogDescription>
              </DialogHeader>

              <DialogFooter className="flex gap-2 sm:justify-end">
                <Button variant="outline" onClick={() => setShowConfigDeleteConfirm(false)} className="rounded-md">
                  Batal
                </Button>
                <Button variant="destructive" onClick={confirmDeleteConfig} className="rounded-md">
                  Hapus
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Delete Confirmation Modal */}
          <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Hapus Tarif Hari Libur</DialogTitle>
                <DialogDescription>Apakah Anda yakin ingin menghapus "{selectedHoliday?.name}"?</DialogDescription>
              </DialogHeader>

              <DialogFooter className="flex gap-2 sm:justify-end">
                <Button variant="outline" onClick={() => setShowDeleteConfirm(false)} className="rounded-md">
                  Batal
                </Button>
                <Button variant="destructive" onClick={handleDeleteHoliday} className="rounded-md">
                  Hapus
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </div>
  );
}

export default FeePage;
