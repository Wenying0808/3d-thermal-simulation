"use client";

import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { useThermalStore } from "@/lib/store";
import type { Rack, Server, ThermalReading, Topology } from "@/lib/types";
import { Scene } from "@/components/scene/Scene";
import { Header } from "./Header";
import { LeftPanel } from "./LeftPanel";
import { RightPanel } from "./RightPanel";
import { Tooltip } from "./Tooltip";
import {
  seededRand,
  simulateNextTick,
} from "@/lib/thermal/simulator";

const swrFetcher = (url: string) => fetch(url).then((r) => r.json());

const LIVE_TICK_MS = 1500;
const LIVE_HOURS_PER_TICK = 0.05;

export function Dashboard({
  topology,
  initialReadings,
  initialTimes,
}: {
  topology: Topology;
  initialReadings: ThermalReading[];
  initialTimes: string[];
}) {
  const {
    mode,
    snapshotTimes,
    snapshotIndex,
    setSnapshotTimes,
    playing,
    stepSnapshot,
    hoveredServerId,
    focusedServerId,
    setHovered,
    setFocused,
  } = useThermalStore();

  useEffect(() => {
    setSnapshotTimes(initialTimes);
  }, [initialTimes, setSnapshotTimes]);

  const currentTimeIso =
    snapshotTimes[snapshotIndex] ?? initialTimes[0] ?? "";

  const swrKey =
    mode === "snapshot" && currentTimeIso
      ? `/api/snapshots?at=${encodeURIComponent(currentTimeIso)}`
      : null;

  const { data: snapshotResp } = useSWR<{ readings: ThermalReading[] }>(
    swrKey,
    swrFetcher,
    {
      keepPreviousData: true,
      fallbackData:
        snapshotIndex === 0 ? { readings: initialReadings } : undefined,
    },
  );

  const [liveReadings, setLiveReadings] = useState<ThermalReading[]>(
    initialReadings,
  );

  useEffect(() => {
    if (mode !== "live") return;
    const seed = (Date.now() & 0xffffff) || 1;
    const rng = seededRand(seed);
    let prev = (snapshotResp?.readings ?? liveReadings).slice();
    setLiveReadings(prev);

    const startWallSec = Date.now() / 1000;
    const startHour = snapshotIndex;

    const racksById = new Map(topology.racks.map((r) => [r.id, r]));
    const id = window.setInterval(() => {
      const elapsedSec = Date.now() / 1000 - startWallSec;
      const hourFractional =
        (startHour + elapsedSec * (LIVE_HOURS_PER_TICK / (LIVE_TICK_MS / 1000))) %
        24;
      const next = simulateNextTick({
        previous: prev,
        servers: topology.servers,
        racksById,
        hourFractional,
        dtSeconds: LIVE_TICK_MS / 1000,
        rng,
        recordedAt: new Date().toISOString(),
      });
      prev = next;
      setLiveReadings(next);
    }, LIVE_TICK_MS);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, topology]);

  useEffect(() => {
    if (mode !== "snapshot" || !playing) return;
    const id = window.setInterval(() => {
      stepSnapshot(1);
    }, 1100);
    return () => window.clearInterval(id);
  }, [mode, playing, stepSnapshot]);

  const readings: ThermalReading[] =
    mode === "live"
      ? liveReadings
      : (snapshotResp?.readings ?? initialReadings);

  const racks = topology.racks;
  const servers = topology.servers;

  const dataSource = useMemo(() => {
    if (mode === "live") return "Live simulator";
    return snapshotResp ? "Snapshot" : "Loading…";
  }, [mode, snapshotResp]);

  return (
    <div
      className="grid h-screen w-screen overflow-hidden"
      style={{
        gridTemplateRows: "48px 1fr",
        gridTemplateColumns: "260px 1fr 280px",
      }}
    >
      <Header />
      <LeftPanel readings={readings} />
      <div
        className="relative overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, #0d1535 0%, #050810 70%)",
        }}
      >
        <Scene
          racks={racks}
          servers={servers}
          readings={readings}
          hoveredId={hoveredServerId}
          focusedId={focusedServerId}
          onHover={setHovered}
          onClick={(id) => setFocused(id)}
        />
        <div className="pointer-events-none absolute left-4 top-4 z-10 font-mono text-[9px] uppercase tracking-wider text-[#63b3ed66]">
          <strong className="text-[#63b3edb3]">RACK VIEW</strong> · 3D Thermal
          Map · {dataSource} ·{" "}
          {currentTimeIso ? formatTimeLabel(currentTimeIso) : ""}
        </div>
        <Tooltip
          hoveredId={hoveredServerId}
          servers={servers}
          racks={racks}
          readings={readings}
        />
      </div>
      <RightPanel racks={racks} readings={readings} />
    </div>
  );
}

function formatTimeLabel(iso: string): string {
  const d = new Date(iso);
  return `T+${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}
