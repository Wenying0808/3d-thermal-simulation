"use client";

import { useMemo } from "react";
import type { Rack, Server, ThermalReading } from "@/lib/types";
import { STATUS_HEX } from "@/lib/thermal/colormap";

export function Tooltip({
  hoveredId,
  servers,
  racks,
  readings,
}: {
  hoveredId: string | null;
  servers: Server[];
  racks: Rack[];
  readings: ThermalReading[];
}) {
  const data = useMemo(() => {
    if (!hoveredId) return null;
    const server = servers.find((s) => s.id === hoveredId);
    if (!server) return null;
    const rack = racks.find((r) => r.id === server.rack_id);
    const reading = readings.find((r) => r.server_id === hoveredId);
    if (!rack || !reading) return null;
    return { server, rack, reading };
  }, [hoveredId, servers, racks, readings]);

  if (!data) return null;
  const { server, rack, reading } = data;

  return (
    <div className="pointer-events-none absolute right-4 top-4 z-20 min-w-[200px] rounded-lg border border-[#63b3ed4d] bg-[#0a0f1ef2] p-3 shadow-[0_8px_32px_rgba(0,0,0,0.6)] backdrop-blur-sm">
      <div className="mb-2 border-b border-[var(--border)] pb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
        {rack.label} · Slot{" "}
        {String(server.slot_index + 1).padStart(2, "0")}
      </div>
      <TooltipRow k="Model" v={server.model} />
      <TooltipRow k="Temperature" v={`${reading.cpu_temp_c.toFixed(1)}°C`} />
      <TooltipRow k="Inlet" v={`${reading.inlet_temp_c.toFixed(1)}°C`} />
      <TooltipRow
        k="CPU Usage"
        v={`${(reading.cpu_utilization * 100).toFixed(0)}%`}
      />
      <TooltipRow k="Power" v={`${reading.power_watts} W`} />
      <TooltipRow k="Fan" v={`${reading.fan_rpm} RPM`} />
      <TooltipRow
        k="Status"
        v={reading.status.toUpperCase()}
        color={STATUS_HEX[reading.status]}
      />
    </div>
  );
}

function TooltipRow({
  k,
  v,
  color,
}: {
  k: string;
  v: string;
  color?: string;
}) {
  return (
    <div className="flex justify-between gap-4 py-0.5 text-[11px]">
      <span className="text-[var(--muted)]">{k}</span>
      <span
        className="font-mono font-medium"
        style={color ? { color } : undefined}
      >
        {v}
      </span>
    </div>
  );
}
