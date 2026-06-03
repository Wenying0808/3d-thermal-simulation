export type Rack = {
  id: string;
  label: string;
  position_x: number;
  position_z: number;
  rotation_y: number;
  rack_units: number;
};

export type Server = {
  id: string;
  rack_id: string;
  slot_index: number;
  model: string;
  max_power_watts: number;
};

export type ThermalStatus = "ok" | "warning" | "critical";

export type ThermalReading = {
  server_id: string;
  recorded_at: string;
  inlet_temp_c: number;
  cpu_temp_c: number;
  cpu_utilization: number;
  power_watts: number;
  fan_rpm: number;
  status: ThermalStatus;
};

export type Topology = {
  racks: Rack[];
  servers: Server[];
};

export type Snapshot = {
  recorded_at: string;
  readings: ThermalReading[];
};
