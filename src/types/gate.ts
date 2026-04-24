export type GateCreatePayload =
  | {
      name: string;
      gate_type: 'entry';
      zone_id: string;
      mode: string;
      location_desc: string;
      is_active: boolean;
    }
  | {
      name: string;
      gate_type: 'exit';
      zone_id: string;
      mode: string;
      location_desc: string;
      is_active: boolean;
    };

export type Gate = GateCreatePayload & {
  id: string;
  created_at?: string;
  updated_at?: string;
};
