import { buildTopology } from "@/lib/topology";
import { readingFor, seededRand } from "@/lib/thermal/simulator";
import { SNAPSHOT_HOURS } from "@/lib/thermal/narrative";
import type { ThermalReading } from "@/lib/types";

export const MOCK_BASE_TS = Date.UTC(2026, 5, 1, 0, 0, 0);

export function mockSnapshotTimes(): string[] {
  return Array.from({ length: SNAPSHOT_HOURS }, (_, h) =>
    new Date(MOCK_BASE_TS + h * 3600 * 1000).toISOString(),
  );
}

export function mockReadingsAtIso(iso: string): ThermalReading[] {
  const ts = new Date(iso).getTime();
  const hour = Math.round((ts - MOCK_BASE_TS) / (3600 * 1000));
  return mockReadingsAtHour(hour);
}

export function mockReadingsAtHour(hour: number): ThermalReading[] {
  const { racks, servers } = buildTopology();
  const racksById = new Map(racks.map((r) => [r.id, r]));
  const recordedAt = new Date(MOCK_BASE_TS + hour * 3600 * 1000).toISOString();
  const rng = seededRand(hour * 9301 + 49297);
  return servers.map((server) => {
    const rack = racksById.get(server.rack_id)!;
    return readingFor({ server, rack, hourFractional: hour, rng, recordedAt });
  });
}
