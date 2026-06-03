"use client";

import { useMemo } from "react";
import { useThermalStore } from "@/lib/store";
import type { ThermalReading } from "@/lib/types";

function formatTimeLabel(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

export function LeftPanel({ readings }: { readings: ThermalReading[] }) {
  const {
    mode,
    snapshotTimes,
    snapshotIndex,
    setSnapshotIndex,
    stepSnapshot,
    playing,
    togglePlay,
  } = useThermalStore();

  const stats = useMemo(() => {
    if (readings.length === 0) {
      return { peak: 0, avg: 0, critical: 0, totalPowerKw: 0, pue: 0 };
    }
    let peak = 0;
    let sum = 0;
    let critical = 0;
    let totalPower = 0;
    for (const r of readings) {
      if (r.cpu_temp_c > peak) peak = r.cpu_temp_c;
      sum += r.cpu_temp_c;
      if (r.status === "critical") critical += 1;
      totalPower += r.power_watts;
    }
    return {
      peak,
      avg: sum / readings.length,
      critical,
      totalPowerKw: totalPower / 1000,
      pue: 1.2 + (peak - 20) / 300,
    };
  }, [readings]);

  const peakHourSet = useMemo(() => {
    const peakIdxs = new Set<number>();
    snapshotTimes.forEach((iso, i) => {
      const h = new Date(iso).getUTCHours();
      if (h === 13 || h === 14 || h === 15) peakIdxs.add(i);
    });
    return peakIdxs;
  }, [snapshotTimes]);

  return (
    <aside className="flex h-full flex-col gap-4 overflow-y-auto border-r border-[var(--border)] bg-[var(--surface)] p-4">
      <section>
        <div className="label-mono">Time Sequence</div>
        <div className="flex flex-col gap-0.5">
          {snapshotTimes.map((iso, i) => {
            const active = i === snapshotIndex;
            const isPeak = peakHourSet.has(i);
            return (
              <button
                key={iso}
                disabled={mode !== "snapshot"}
                onClick={() => setSnapshotIndex(i)}
                className={`flex items-center gap-2.5 rounded-md border px-2.5 py-1.5 text-left font-mono text-[11px] transition disabled:opacity-50 ${
                  active
                    ? "border-[#63b3ed40] bg-[#63b3ed14] text-[var(--accent)]"
                    : "border-transparent text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                }`}
              >
                <span
                  className="h-2 w-2 flex-shrink-0 rounded-full"
                  style={{ background: isPeak ? "#fc8181" : "#63b3ed" }}
                />
                <span className="flex-1">T+{formatTimeLabel(iso)}</span>
                {isPeak && (
                  <span className="rounded-sm bg-[#fc818126] px-1.5 py-px text-[9px] font-bold text-[var(--danger)]">
                    PEAK
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <div className="label-mono">Playback</div>
        <div className="flex items-center gap-1.5">
          <IconButton
            disabled={mode !== "snapshot"}
            onClick={() => stepSnapshot(-1)}
            label="◀"
          />
          <IconButton
            disabled={mode !== "snapshot"}
            onClick={togglePlay}
            label={playing ? "⏸" : "▶"}
            active={playing}
          />
          <IconButton
            disabled={mode !== "snapshot"}
            onClick={() => stepSnapshot(1)}
            label="▶▶"
          />
          <span className="ml-auto font-mono text-[10px] text-[var(--muted)]">
            1×
          </span>
        </div>
      </section>

      <section>
        <div className="label-mono">Temperature Legend</div>
        <div
          className="h-2.5 w-full rounded"
          style={{
            background:
              "linear-gradient(to right, #3182ce, #63b3ed, #f6e05e, #ed8936, #e53e3e)",
          }}
        />
        <div className="mt-1 flex justify-between font-mono text-[9px] text-[var(--muted)]">
          <span>20°C</span>
          <span>35°C</span>
          <span>50°C</span>
          <span>65°C</span>
          <span>80°C+</span>
        </div>
      </section>

      <section>
        <div className="label-mono">Current Snapshot</div>
        <StatRow label="Peak Temp" value={`${stats.peak.toFixed(1)}°C`} tone="hot" />
        <StatRow label="Avg Temp" value={`${stats.avg.toFixed(1)}°C`} tone="warm" />
        <StatRow label="Critical Slots" value={`${stats.critical}`} tone="hot" />
        <StatRow
          label="Total Power"
          value={`${stats.totalPowerKw.toFixed(1)} kW`}
          tone="cool"
        />
        <StatRow label="PUE" value={stats.pue.toFixed(2)} />
      </section>

      <section>
        <div className="label-mono">Controls</div>
        <div className="space-y-1 text-[10px] leading-relaxed text-[var(--muted)]">
          <div>🖱 Drag · Rotate scene</div>
          <div>⚙ Scroll · Zoom in/out</div>
          <div>👆 Hover · Inspect slot</div>
        </div>
      </section>
    </aside>
  );
}

function IconButton({
  label,
  onClick,
  active,
  disabled,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex h-8 w-8 items-center justify-center rounded-md border text-[13px] transition disabled:opacity-40 ${
        active
          ? "border-[var(--accent)] bg-[#63b3ed26] text-[var(--accent)]"
          : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
      }`}
    >
      {label}
    </button>
  );
}

function StatRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "hot" | "warm" | "cool";
}) {
  const color =
    tone === "hot"
      ? "text-[var(--danger)]"
      : tone === "warm"
        ? "text-[var(--accent-2)]"
        : tone === "cool"
          ? "text-[var(--accent)]"
          : "text-[var(--text)]";
  return (
    <div className="flex items-center justify-between border-b border-white/[0.04] py-1.5">
      <span className="text-[11px] text-[var(--muted)]">{label}</span>
      <span className={`font-mono text-xs font-medium ${color}`}>{value}</span>
    </div>
  );
}
