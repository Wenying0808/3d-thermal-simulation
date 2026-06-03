import * as THREE from "three";
import type { ThermalStatus } from "@/lib/types";

export const TEMP_MIN = 20;
export const TEMP_MAX = 80;

export const STATUS_THRESHOLDS = {
  warning: 55,
  critical: 70,
} as const;

export function statusForTemp(cpuTempC: number): ThermalStatus {
  if (cpuTempC >= STATUS_THRESHOLDS.critical) return "critical";
  if (cpuTempC >= STATUS_THRESHOLDS.warning) return "warning";
  return "ok";
}

export function tempColor(tempC: number, out?: THREE.Color): THREE.Color {
  const color = out ?? new THREE.Color();
  const t = Math.max(0, Math.min(1, (tempC - TEMP_MIN) / (TEMP_MAX - TEMP_MIN)));
  let r: number, g: number, b: number;
  if (t < 0.25) {
    const s = t / 0.25;
    r = 0.1;
    g = 0.4 + s * 0.4;
    b = 0.9 - s * 0.1;
  } else if (t < 0.5) {
    const s = (t - 0.25) / 0.25;
    r = s * 0.8;
    g = 0.85;
    b = 0.5 - s * 0.4;
  } else if (t < 0.75) {
    const s = (t - 0.5) / 0.25;
    r = 0.85 + s * 0.1;
    g = 0.85 - s * 0.5;
    b = 0.1;
  } else {
    const s = (t - 0.75) / 0.25;
    r = 0.95;
    g = 0.35 - s * 0.3;
    b = 0.05;
  }
  return color.setRGB(r, g, b);
}

export const STATUS_HEX: Record<ThermalStatus, string> = {
  ok: "#63b3ed",
  warning: "#f6ad55",
  critical: "#fc8181",
};
