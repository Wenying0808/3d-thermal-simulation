import { NextResponse, type NextRequest } from "next/server";
import { mockReadingsAtIso } from "@/lib/snapshotMock";

export const revalidate = 30;

export async function GET(req: NextRequest) {
  const at = req.nextUrl.searchParams.get("at");
  if (!at) {
    return NextResponse.json({ error: "missing ?at=ISO" }, { status: 400 });
  }

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    try {
      const { getServerSupabase } = await import("@/lib/supabase/server");
      const supabase = getServerSupabase();
      const { data, error } = await supabase
        .from("thermal_readings")
        .select("*")
        .eq("recorded_at", at);
      if (!error && data?.length) {
        return NextResponse.json({ readings: data, source: "supabase" });
      }
    } catch {
      // fall through to mock
    }
  }
  return NextResponse.json({
    readings: mockReadingsAtIso(at),
    source: "mock",
  });
}
