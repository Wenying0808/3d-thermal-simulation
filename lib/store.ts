"use client";

import { create } from "zustand";

export type ViewMode = "snapshot" | "live";

type State = {
  mode: ViewMode;
  snapshotIndex: number;
  snapshotTimes: string[];
  playing: boolean;
  hoveredServerId: string | null;
  focusedServerId: string | null;

  setMode: (mode: ViewMode) => void;
  setSnapshotTimes: (times: string[]) => void;
  setSnapshotIndex: (idx: number) => void;
  stepSnapshot: (delta: number) => void;
  togglePlay: () => void;
  setPlaying: (playing: boolean) => void;
  setHovered: (id: string | null) => void;
  setFocused: (id: string | null) => void;
};

export const useThermalStore = create<State>((set, get) => ({
  mode: "snapshot",
  snapshotIndex: 0,
  snapshotTimes: [],
  playing: false,
  hoveredServerId: null,
  focusedServerId: null,

  setMode: (mode) => set({ mode, playing: false }),
  setSnapshotTimes: (snapshotTimes) =>
    set({ snapshotTimes, snapshotIndex: 0 }),
  setSnapshotIndex: (snapshotIndex) => set({ snapshotIndex }),
  stepSnapshot: (delta) => {
    const { snapshotIndex, snapshotTimes } = get();
    if (snapshotTimes.length === 0) return;
    const n = snapshotTimes.length;
    set({ snapshotIndex: ((snapshotIndex + delta) % n + n) % n });
  },
  togglePlay: () => set((s) => ({ playing: !s.playing })),
  setPlaying: (playing) => set({ playing }),
  setHovered: (hoveredServerId) => set({ hoveredServerId }),
  setFocused: (focusedServerId) => set({ focusedServerId }),
}));
