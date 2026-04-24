'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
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
import { Label } from 'src/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/ui/select';
import { GateCreatePayload } from 'src/types/gate';

interface AddGateModalProps {
  zoneId: string;
  onSubmit?: (payload: GateCreatePayload) => Promise<void>;
  isLoading?: boolean;
  mode?: 'create' | 'edit';
  initialData?: GateCreatePayload & { id: string };
  onEdit?: (payload: Partial<GateCreatePayload>) => Promise<void>;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function AddGateModal({ zoneId, onSubmit, isLoading = false, mode = 'create', initialData, onEdit, open: controlledOpen, onOpenChange }: AddGateModalProps): React.JSX.Element {
  const [internalOpen, setInternalOpen] = useState(false);
  
  // Use controlled state if provided, otherwise use internal state
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = onOpenChange || setInternalOpen;

  // Common fields
  const [name, setName] = useState('');
  const [gateType, setGateType] = useState<'entry' | 'exit'>('entry');
  const [mode_field, setModeField] = useState('');
  const [locationDesc, setLocationDesc] = useState('');
  const [isActive, setIsActive] = useState(true);

  // Initialize with data when opening edit modal
  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setName(initialData.name);
      setGateType(initialData.gate_type);
      setModeField(initialData.mode);
      setLocationDesc(initialData.location_desc);
      setIsActive(initialData.gate_type === 'entry' ? initialData.is_active : true);
    }
  }, [open, mode, initialData]);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();

    if (!name.trim()) {
      alert('Gate name is required');
      return;
    }

    if (!mode_field.trim() || !locationDesc.trim()) {
      alert('Mode and Location Description are required');
      return;
    }

    try {
      let payload: GateCreatePayload & { id?: string };

      if (gateType === 'exit') {
        payload = {
          name: name.trim(),
          gate_type: 'exit',
          zone_id: zoneId,
          mode: mode_field.trim(),
          location_desc: locationDesc.trim(),
          is_active: isActive,
        };
      } else {
        payload = {
          name: name.trim(),
          gate_type: 'entry',
          zone_id: zoneId,
          mode: mode_field.trim(),
          location_desc: locationDesc.trim(),
          is_active: isActive,
        };
      }

      if (mode === 'edit' && onEdit && initialData) {
        // For edit, send only changed fields
        const editPayload: Partial<GateCreatePayload> = {
          name: payload.name,
          mode: payload.mode,
          location_desc: payload.location_desc,
          is_active: isActive,
        };
        await onEdit(editPayload);
      } else {
        if (!onSubmit) {
          throw new Error('onSubmit handler is required in create mode');
        }
        await onSubmit(payload);
      }

      resetForm();
      setOpen(false);
    } catch (error) {
      console.error('Error saving gate:', error);
      alert('Failed to save gate');
    }
  };

  const resetForm = (): void => {
    setName('');
    setGateType('entry');
    setModeField('');
    setLocationDesc('');
    setIsActive(true);
  };

  return (
    <>
      {mode === 'create' ? (
        <Button onClick={() => setOpen(true)} className="rounded-md">
          Add Gate
        </Button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="p-2 rounded hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors text-blue-600 dark:text-blue-400"
          title="Edit"
        >
          <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{mode === 'edit' ? 'Edit Gate' : 'Add New Gate'}</DialogTitle>
            <DialogDescription>{mode === 'edit' ? 'Update gate information.' : 'Create a new entry or exit gate.'}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Gate Name */}
            <div>
              <Label htmlFor="gate-name">Gate Name *</Label>
              <Input
                id="gate-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Gate 1"
                className="mt-1"
              />
            </div>

            {/* Gate Type */}
            {mode !== 'edit' && (
              <div>
                <Label htmlFor="gate-type">Gate Type *</Label>
                <Select value={gateType} onValueChange={(value) => setGateType(value as 'entry' | 'exit')}>
                  <SelectTrigger id="gate-type" className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="entry">Entry Gate</SelectItem>
                    <SelectItem value="exit">Exit Gate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Mode - for all gate types */}
            <div>
              <Label htmlFor="mode">Mode *</Label>
              <Input
                id="mode"
                value={mode_field}
                onChange={(e) => setModeField(e.target.value)}
                placeholder="e.g., Manual, Automatic"
                className="mt-1"
              />
            </div>

            {/* Location Description - for all gate types */}
            <div>
              <Label htmlFor="location-desc">Location Description *</Label>
              <Input
                id="location-desc"
                value={locationDesc}
                onChange={(e) => setLocationDesc(e.target.value)}
                placeholder="e.g., Main Entrance, Building A"
                className="mt-1"
              />
            </div>

            {/* Is Active - for all gate types */}
            <div className="flex items-center gap-2">
              <input
                id="is-active"
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4"
              />
              <Label htmlFor="is-active" className="mb-0 cursor-pointer">
                Active
              </Label>
            </div>
          </form>

          <DialogFooter className="flex gap-2 sm:justify-end">
            <Button
              type="submit"
              onClick={handleSubmit}
              disabled={isLoading}
              className="rounded-md"
            >
              {isLoading ? (mode === 'edit' ? 'Updating...' : 'Creating...') : mode === 'edit' ? 'Update' : 'Create'}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setOpen(false);
                resetForm();
              }}
              className="rounded-md"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
