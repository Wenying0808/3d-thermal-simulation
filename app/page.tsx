import { Dashboard } from "@/components/dashboard/Dashboard";
import { buildTopology } from "@/lib/topology";
import { mockReadingsAtIso, mockSnapshotTimes } from "@/lib/snapshotMock";
import type { Topology, ThermalReading } from "@/lib/types";

export const dynamic = "force-dynamic";

async function fetchTopology(): Promise<Topology> {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    try {
      const { getServerSupabase } = await import("@/lib/supabase/server");
      const supabase = getServerSupabase();
      const [racks, servers] = await Promise.all([
        supabase.from("racks").select("*").order("id"),
        supabase.from("servers").select("*").order("id"),
      ]);
      if (racks.data?.length && servers.data?.length) {
        return { racks: racks.data, servers: servers.data };
      }
    } catch {
      /* fall through */
    }
  }
  return buildTopology();
}

async function fetchInitialSnapshot(): Promise<{
  times: string[];
  readings: ThermalReading[];
}> {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    try {
      const { getServerSupabase } = await import("@/lib/supabase/server");
      const supabase = getServerSupabase();
      const times = await supabase
        .from("thermal_readings")
        .select("recorded_at")
        .order("recorded_at", { ascending: true });
      if (times.data?.length) {
        const unique = Array.from(
          new Set(times.data.map((r: { recorded_at: string }) => r.recorded_at)),
        );
        const initial = await supabase
          .from("thermal_readings")
          .select("*")
          .eq("recorded_at", unique[0]);
        if (initial.data?.length) {
          return { times: unique, readings: initial.data };
        }
      }
    } catch {
      /* fall through */
    }
  }
  const times = mockSnapshotTimes();
  return { times, readings: mockReadingsAtIso(times[0]) };
}

export default async function HomePage() {
  const [topology, snap] = await Promise.all([
    fetchTopology(),
    fetchInitialSnapshot(),
  ]);

  return (
    <Dashboard
      topology={topology}
      initialReadings={snap.readings}
      initialTimes={snap.times}
    />
  );
}
