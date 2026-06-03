import { NextResponse } from "next/server";
import { mockSnapshotTimes } from "@/lib/snapshotMock";

export const revalidate = 60;

export async function GET() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    try {
      const { getServerSupabase } = await import("@/lib/supabase/server");
      const supabase = getServerSupabase();
      const { data, error } = await supabase
        .from("thermal_readings")
        .select("recorded_at")
        .order("recorded_at", { ascending: true });
      if (!error && data?.length) {
        const unique = Array.from(
          new Set(data.map((r: { recorded_at: string }) => r.recorded_at)),
        );
        return NextResponse.json({ times: unique, source: "supabase" });
      }
    } catch {
      // fall through to mock
    }
  }
  return NextResponse.json({ times: mockSnapshotTimes(), source: "mock" });
}
