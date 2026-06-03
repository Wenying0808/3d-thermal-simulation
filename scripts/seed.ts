import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { buildTopology } from "../lib/topology";
import { readingFor, seededRand } from "../lib/thermal/simulator";
import { SNAPSHOT_HOURS } from "../lib/thermal/narrative";
import type { ThermalReading } from "../lib/types";

dotenv.config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local",
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false },
});

const SEED_BASE_TS = Date.UTC(2026, 5, 1, 0, 0, 0); // 2026-06-01T00:00:00Z

async function main() {
  const { racks, servers } = buildTopology();
  const racksById = new Map(racks.map((r) => [r.id, r]));

  console.log(
    `Seeding ${racks.length} racks, ${servers.length} servers, ${SNAPSHOT_HOURS} hourly snapshots`,
  );

  console.log("→ Truncating existing rows...");
  // Delete with a filter that always matches (the .neq() trick lets supabase-js accept it).
  await supabase.from("thermal_readings").delete().neq("id", -1);
  await supabase.from("servers").delete().neq("id", "");
  await supabase.from("racks").delete().neq("id", "");

  console.log("→ Inserting racks...");
  {
    const { error } = await supabase.from("racks").insert(racks);
    if (error) throw error;
  }

  console.log("→ Inserting servers...");
  {
    const { error } = await supabase.from("servers").insert(servers);
    if (error) throw error;
  }

  console.log("→ Generating + inserting thermal readings...");
  const allReadings: ThermalReading[] = [];
  for (let hour = 0; hour < SNAPSHOT_HOURS; hour++) {
    const recordedAt = new Date(SEED_BASE_TS + hour * 3600 * 1000).toISOString();
    const rng = seededRand(hour * 9301 + 49297);
    for (const server of servers) {
      const rack = racksById.get(server.rack_id)!;
      allReadings.push(
        readingFor({ server, rack, hourFractional: hour, rng, recordedAt }),
      );
    }
  }

  const CHUNK = 500;
  for (let i = 0; i < allReadings.length; i += CHUNK) {
    const slice = allReadings.slice(i, i + CHUNK);
    const { error } = await supabase.from("thermal_readings").insert(slice);
    if (error) throw error;
    process.stdout.write(`  ${i + slice.length}/${allReadings.length}\r`);
  }
  console.log(`\n✓ Inserted ${allReadings.length} readings`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
