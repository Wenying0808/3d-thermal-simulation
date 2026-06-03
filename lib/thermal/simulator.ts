import type { Rack, Server, ThermalReading } from "@/lib/types";
import { statusForTemp } from "@/lib/thermal/colormap";
import {
  coolingEventBoost,
  globalLoadAtHour,
  rackPersonality,
} from "@/lib/thermal/narrative";

export function seededRand(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const RACK_AMBIENT_C = 22;

export function readingFor(args: {
  server: Server;
  rack: Rack;
  hourFractional: number;
  rng: () => number;
  recordedAt: string;
}): ThermalReading {
  const { server, rack, hourFractional, rng, recordedAt } = args;
  const hour = Math.floor(hourFractional);

  const base = globalLoadAtHour(hourFractional);
  const personality = rackPersonality(rack.id);
  const heightFactor = server.slot_index / (rack.rack_units - 1);

  const load = clamp01(
    base + personality.loadBias + (rng() - 0.5) * personality.variability,
  );

  const coolingBoost = coolingEventBoost(rack.id, hour);

  const inlet = RACK_AMBIENT_C + 2 + heightFactor * 1.5 + (rng() - 0.5) * 1.5;

  const cpuTemp =
    inlet +
    8 +
    load * 52 +
    heightFactor * 5 +
    coolingBoost +
    (rng() - 0.5) * 4;

  const cpuUtilization = clamp01(load * 0.9 + (rng() - 0.5) * 0.15);
  const powerWatts = Math.round(
    180 + cpuUtilization * (server.max_power_watts - 180) + (rng() - 0.5) * 30,
  );
  const fanRpm = Math.round(
    3200 + clamp01((cpuTemp - 40) / 45) * 8800 + (rng() - 0.5) * 600,
  );

  return {
    server_id: server.id,
    recorded_at: recordedAt,
    inlet_temp_c: round1(inlet),
    cpu_temp_c: round1(Math.min(95, cpuTemp)),
    cpu_utilization: clamp01(cpuUtilization),
    power_watts: powerWatts,
    fan_rpm: fanRpm,
    status: statusForTemp(cpuTemp),
  };
}

export function simulateNextTick(args: {
  previous: ThermalReading[];
  servers: Server[];
  racksById: Map<string, Rack>;
  hourFractional: number;
  dtSeconds: number;
  rng: () => number;
  recordedAt: string;
}): ThermalReading[] {
  const { previous, servers, racksById, hourFractional, dtSeconds, rng, recordedAt } =
    args;
  const prevByServer = new Map(previous.map((r) => [r.server_id, r]));
  const blend = Math.min(1, dtSeconds / 8);

  return servers.map((server) => {
    const rack = racksById.get(server.rack_id);
    if (!rack) throw new Error(`Rack not found: ${server.rack_id}`);
    const target = readingFor({ server, rack, hourFractional, rng, recordedAt });
    const prev = prevByServer.get(server.id);
    if (!prev) return target;

    const cpuTemp = lerp(prev.cpu_temp_c, target.cpu_temp_c, blend);
    return {
      ...target,
      inlet_temp_c: round1(lerp(prev.inlet_temp_c, target.inlet_temp_c, blend)),
      cpu_temp_c: round1(cpuTemp),
      cpu_utilization: clamp01(
        lerp(prev.cpu_utilization, target.cpu_utilization, blend),
      ),
      power_watts: Math.round(lerp(prev.power_watts, target.power_watts, blend)),
      fan_rpm: Math.round(lerp(prev.fan_rpm, target.fan_rpm, blend)),
      status: statusForTemp(cpuTemp),
    };
  });
}

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
function round1(x: number): number {
  return Math.round(x * 10) / 10;
}
