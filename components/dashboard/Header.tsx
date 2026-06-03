"use client";

import { useThermalStore } from "@/lib/store";

export function Header() {
  const mode = useThermalStore((s) => s.mode);
  const setMode = useThermalStore((s) => s.setMode);

  return (
    <header
      style={{ gridColumn: "1 / -1" }}
      className="flex h-12 items-center gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-5"
    >
      <div className="flex items-center gap-2 font-[var(--font-jetbrains)] text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent)]">
        <div className="flex h-[22px] w-[22px] items-center justify-center rounded-[4px] bg-gradient-to-br from-[var(--accent)] to-[#9f7aea] text-[11px] text-white">
          △
        </div>
        Delta RI
      </div>
      <div className="flex-1 border-l border-[var(--border)] pl-4 text-xs font-semibold">
        3D Thermal Simulation Dashboard{" "}
        <span className="font-light text-[var(--muted)]">
          · AI Server Infrastructure
        </span>
      </div>

      <div className="flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface-2)] p-0.5 text-[10px] font-medium">
        <button
          onClick={() => setMode("snapshot")}
          className={`rounded px-3 py-1 transition ${
            mode === "snapshot"
              ? "bg-[var(--accent)]/15 text-[var(--accent)]"
              : "text-[var(--muted)] hover:text-[var(--text)]"
          }`}
        >
          REPLAY
        </button>
        <button
          onClick={() => setMode("live")}
          className={`rounded px-3 py-1 transition ${
            mode === "live"
              ? "bg-[var(--accent)]/15 text-[var(--accent)]"
              : "text-[var(--muted)] hover:text-[var(--text)]"
          }`}
        >
          LIVE
        </button>
      </div>

      <div className="flex items-center gap-1.5 rounded-full border border-[#68d39133] bg-[#68d39114] px-2.5 py-1 font-mono text-[10px] tracking-wider text-[var(--success)]">
        <span
          className={`h-1.5 w-1.5 rounded-full bg-[var(--success)] ${
            mode === "live" ? "pulse-dot" : ""
          }`}
        />
        {mode === "live" ? "LIVE SIM" : "REPLAY"}
      </div>
    </header>
  );
}
