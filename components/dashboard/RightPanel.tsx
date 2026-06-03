"use client";

import { useMemo } from "react";
import { useThermalStore } from "@/lib/store";
import type { Rack, ThermalReading } from "@/lib/types";
import { tempColor } from "@/lib/thermal/colormap";

export function RightPanel({
  racks,
  readings,
}: {
  racks: Rack[];
  readings: ThermalReading[];
}) {
  const setFocused = useThermalStore((s) => s.setFocused);

  const alerts = useMemo(() => {
    return readings
      .filter((r) => r.status !== "ok")
      .sort((a, b) => b.cpu_temp_c - a.cpu_temp_c)
      .slice(0, 8);
  }, [readings]);

  const rackPeaks = useMemo(() => {
    const byRack = new Map<string, number>();
    for (const r of readings) {
      const rackId = r.server_id.split("-slot-")[0];
      const cur = byRack.get(rackId) ?? 0;
      if (r.cpu_temp_c > cur) byRack.set(rackId, r.cpu_temp_c);
    }
    return racks.map((rack) => ({
      rack,
      peak: byRack.get(rack.id) ?? 0,
    }));
  }, [racks, readings]);

  return (
    <aside className="flex h-full flex-col gap-4 overflow-y-auto border-l border-[var(--border)] bg-[var(--surface)] p-4">
      <section>
        <div className="label-mono">Thermal Alerts</div>
        {alerts.length === 0 ? (
          <div className="py-4 text-center text-[11px] text-[var(--muted)]">
            ✓ No thermal alerts
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {alerts.map((a) => (
              <button
                key={a.server_id}
                onClick={() => setFocused(a.server_id)}
                className={`rounded-md border bg-[var(--surface-2)] p-2.5 text-left transition hover:border-[#fc818166] ${
                  a.status === "critical"
                    ? "border-l-[3px] border-l-[var(--danger)] border-[var(--border)]"
                    : "border-l-[3px] border-l-[var(--accent-2)] border-[var(--border)]"
                }`}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold">
                    {formatAlertId(a.server_id)}
                  </span>
                  <span
                    className={`rounded-sm px-1.5 py-px font-mono text-[9px] font-bold ${
                      a.status === "critical"
                        ? "bg-[#fc818126] text-[var(--danger)]"
                        : "bg-[#f6ad5526] text-[var(--accent-2)]"
                    }`}
                  >
                    {a.status.toUpperCase()}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--muted)]">
                  {a.cpu_temp_c.toFixed(1)}°C · CPU{" "}
                  {(a.cpu_utilization * 100).toFixed(0)}% · {a.power_watts}W
                </div>
                <div className="mt-1 font-mono text-[9px] text-[#71809599]">
                  Thermal threshold exceeded
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="label-mono">Rack Overview</div>
        <div className="grid grid-cols-3 gap-1">
          {rackPeaks.map(({ rack, peak }) => {
            const c = tempColor(peak);
            const hex = `#${c.getHexString()}`;
            return (
              <button
                key={rack.id}
                title={`${rack.label} · Peak ${peak.toFixed(0)}°C`}
                onClick={() => {
                  // Focus on the hottest server in this rack
                  const hottest = readings
                    .filter((r) => r.server_id.startsWith(rack.id))
                    .sort((a, b) => b.cpu_temp_c - a.cpu_temp_c)[0];
                  if (hottest) setFocused(hottest.server_id);
                }}
                style={{ background: hex }}
                className="flex aspect-square items-center justify-center rounded-[4px] border border-[var(--border)] font-mono text-[10px] font-bold text-[var(--bg)] transition hover:scale-105"
              >
                {rack.label.replace("Rack ", "")}
              </button>
            );
          })}
        </div>
      </section>
    </aside>
  );
}

function formatAlertId(serverId: string): string {
  const m = serverId.match(/rack-([A-Z])-slot-(\d+)/);
  if (!m) return serverId;
  return `RACK-${m[1]}.S${m[2]}`;
}
