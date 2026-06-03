import type { Rack, Server } from "@/lib/types";

const RACK_GRID = [
  { id: "rack-A", label: "Rack A", col: 0, row: 0 },
  { id: "rack-B", label: "Rack B", col: 1, row: 0 },
  { id: "rack-C", label: "Rack C", col: 2, row: 0 },
  { id: "rack-D", label: "Rack D", col: 0, row: 1 },
  { id: "rack-E", label: "Rack E", col: 1, row: 1 },
  { id: "rack-F", label: "Rack F", col: 2, row: 1 },
] as const;

export const RACK_SPACING_X = 3.2;
export const AISLE_SPACING_Z = 4.0;
export const RACK_UNITS = 20;

const SERVER_MODELS = [
  "Delta AGX-2200",
  "Delta NVIDIA HGX H100",
  "Delta MGX-7800",
  "Delta DSX-9100",
  "Delta AI-Edge X4",
  "Delta CRPS-2400",
];

export function buildTopology(): { racks: Rack[]; servers: Server[] } {
  const xs = [-RACK_SPACING_X, 0, RACK_SPACING_X];
  const zs = [-AISLE_SPACING_Z / 2, AISLE_SPACING_Z / 2];

  const racks: Rack[] = RACK_GRID.map(({ id, label, col, row }) => ({
    id,
    label,
    position_x: xs[col],
    position_z: zs[row],
    rotation_y: row === 1 ? Math.PI : 0,
    rack_units: RACK_UNITS,
  }));

  const servers: Server[] = [];
  for (const rack of racks) {
    for (let slot = 0; slot < RACK_UNITS; slot++) {
      const modelIdx = (slot * 7 + rack.id.charCodeAt(rack.id.length - 1)) % SERVER_MODELS.length;
      servers.push({
        id: `${rack.id}-slot-${String(slot).padStart(2, "0")}`,
        rack_id: rack.id,
        slot_index: slot,
        model: SERVER_MODELS[modelIdx],
        max_power_watts: 580 + (slot % 3) * 30,
      });
    }
  }
  return { racks, servers };
}
