import { NextResponse } from "next/server";
import { buildTopology } from "@/lib/topology";

export const revalidate = 3600;

export async function GET() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    try {
      const { getServerSupabase } = await import("@/lib/supabase/server");
      const supabase = getServerSupabase();
      const [racksRes, serversRes] = await Promise.all([
        supabase.from("racks").select("*").order("id"),
        supabase.from("servers").select("*").order("id"),
      ]);
      if (
        !racksRes.error &&
        !serversRes.error &&
        racksRes.data?.length &&
        serversRes.data?.length
      ) {
        return NextResponse.json({
          racks: racksRes.data,
          servers: serversRes.data,
          source: "supabase",
        });
      }
    } catch {
      // fall through to mock
    }
  }
  return NextResponse.json({ ...buildTopology(), source: "mock" });
}
