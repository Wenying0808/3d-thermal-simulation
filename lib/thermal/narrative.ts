export const SNAPSHOT_HOURS = 24;
export const COOLING_EVENT_RACK_ID = "rack-C";
export const COOLING_EVENT_HOURS = [14, 15];

export function globalLoadAtHour(hour: number): number {
  const h = ((hour % 24) + 24) % 24;
  if (h < 6) return 0.15 + (h / 6) * 0.05;
  if (h < 12) return 0.2 + ((h - 6) / 6) * 0.55;
  if (h < 14) return 0.75 + ((h - 12) / 2) * 0.1;
  if (h < 16) return 0.85;
  if (h < 20) return 0.85 - ((h - 16) / 4) * 0.45;
  return 0.4 - ((h - 20) / 4) * 0.2;
}

export function coolingEventBoost(rackId: string, hour: number): number {
  if (rackId !== COOLING_EVENT_RACK_ID) return 0;
  if (!COOLING_EVENT_HOURS.includes(hour)) return 0;
  return hour === 14 ? 12 : 16;
}

export function rackPersonality(rackId: string): {
  loadBias: number;
  variability: number;
} {
  switch (rackId) {
    case "rack-A":
      return { loadBias: 0.05, variability: 0.08 };
    case "rack-B":
      return { loadBias: -0.05, variability: 0.05 };
    case "rack-C":
      return { loadBias: 0.1, variability: 0.12 };
    case "rack-D":
      return { loadBias: 0, variability: 0.07 };
    case "rack-E":
      return { loadBias: 0.08, variability: 0.1 };
    case "rack-F":
      return { loadBias: -0.1, variability: 0.04 };
    default:
      return { loadBias: 0, variability: 0.07 };
  }
}
