# 3D Data Center Thermal Simulation

Interactive 3D heatmap of an AI data center — built to demo how 3D visualization can turn raw simulation data into operational insight. Inspired by Delta Research Institute's work on AI server thermal/liquid-cooling research.

**Stack:** Next.js 16 · React 19 · React Three Fiber (R3F) · Three.js · Tailwind 4 · Supabase Postgres · TypeScript

---

## What it does

- Renders 6 server racks × 20 slots = **120 instanced server units** in one draw call
- Each slot is colored by CPU temperature (blue → cyan → yellow → orange → red, 20–80°C)
- **Replay mode**: scrub a 24-hour timeline with a built-in cooling-event spike at hours 14–15 on rack-C
- **Live mode**: a client-side seeded simulator drifts temperatures every 1.5s
- **Hover** any slot for model / temp / CPU% / power / fan RPM
- **Click an alert** to fly the camera to that server
- **Rack overview** mini-grid summarizes peak temp per rack

## Run locally

```bash
pnpm install
pnpm dev
# → http://localhost:3000
```

The app works **without any database** out of the box — API routes generate mock data on the fly using a seeded RNG. To use Supabase persistence, see below.

## Supabase setup (optional)

1. Create a project at [supabase.com](https://supabase.com), grab the URL + anon key from Project Settings → API.
2. Copy `.env.local.example` to `.env.local` and fill in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   ```
3. Run the migration in the Supabase SQL editor (paste `supabase/migrations/0001_init.sql`).
4. Seed:
   ```bash
   pnpm seed
   ```
   This inserts 6 racks + 120 servers + 2,880 thermal readings (24 snapshots × 120 servers).

The frontend will automatically use Supabase if env vars are set, falling back to mock data otherwise.

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│  Next.js App Router  (Vercel-ready)                          │
│                                                              │
│  ┌─────────────────────────┐    ┌────────────────────────┐  │
│  │  Client (R3F)           │    │  Route Handlers        │  │
│  │  - <Canvas> + R3F scene │←──→│  /api/topology         │  │
│  │  - InstancedMesh        │    │  /api/snapshots        │  │
│  │  - Time slider          │    │  /api/snapshots/times  │  │
│  │  - Live toggle          │    │                        │  │
│  └─────────────────────────┘    └──────────┬─────────────┘  │
│         │ live-mode tick (client-side sim) │                │
└─────────┼──────────────────────────────────┼────────────────┘
          │                                  │
          │                          ┌───────▼──────────┐
          │                          │ Supabase Postgres│
          │                          │ (or mock fallback)│
          │                          └──────────────────┘
          │
          └── No external calls in live mode — pure JS simulator
              (deterministic seeded RNG, runs at 1.5s tick)
```

### Why InstancedMesh for the slots?

120 individual meshes would be 120 draw calls and a perceptible stutter when scrubbing the time slider. One `InstancedMesh` with per-instance color via `instanceColor` is **a single draw call**, smooth at 60 fps even on integrated GPUs.

A subtle Three.js gotcha I hit: with `instanceColor` you must NOT set `vertexColors={true}` on the material — that flag makes the shader expect a per-vertex `color` attribute on the geometry (which BoxGeometry doesn't have), causing every fragment to multiply by zero and render black. `instanceColor` is detected automatically by the renderer.

### The simulator (`lib/thermal/simulator.ts`)

A single `readingFor()` function is used both by the **seed script** (called once per server per hour to populate Postgres) and the **live mode** (called on each client tick to drift temperatures). One simulator, two contexts. The function encodes:

- Hot/cold aisle layout (rack rotation)
- Heat rises (top slots run 3–5°C hotter)
- Per-rack personality (rack-C runs hot, rack-F runs cool, etc.)
- A cooling-event spike on rack-C at hours 14–15
- A 24-hour load curve: night idle → morning ramp → afternoon peak → recovery

## Project layout

```
app/                              # Next.js App Router
  page.tsx                        # RSC: fetches initial topology + frame
  api/
    topology/route.ts             # racks + servers
    snapshots/route.ts            # readings at a timestamp
    snapshots/times/route.ts      # available timestamps
components/
  scene/                          # R3F components
    Scene.tsx                     # <Canvas> root
    ServerInstances.tsx           # InstancedMesh with per-instance color
    RackFrames.tsx                # wireframe rack outlines
    Floor.tsx, Lights.tsx, CameraFocus.tsx
  dashboard/                      # Tailwind UI panels
    Dashboard.tsx, Header.tsx, LeftPanel.tsx, RightPanel.tsx, Tooltip.tsx
lib/
  thermal/
    colormap.ts                   # temp °C → THREE.Color (5-stop gradient)
    simulator.ts                  # readingFor + simulateNextTick
    narrative.ts                  # 24-hour curve + cooling event
  topology.ts                     # buildTopology() — 6 racks × 20 slots
  snapshotMock.ts                 # in-memory mock data path
  supabase/server.ts, browser.ts  # Supabase clients
  store.ts                        # zustand: mode, snapshotIndex, hover/focus
  types.ts                        # Rack, Server, ThermalReading
scripts/
  seed.ts                         # pnpm seed → populates Supabase
supabase/
  migrations/0001_init.sql        # schema
reference/
  datacenter-heatmap.html         # original vanilla-Three.js prototype
```

## Deploy to Vercel

Push to GitHub, import in Vercel, optionally set the three `NEXT_PUBLIC_SUPABASE_*` + `SUPABASE_SERVICE_ROLE_KEY` env vars. The app deploys with zero config.

## What I'd build next

- WebGL shader-based colormap (1D colormap texture, GPU-side lookup) for true HDR glow on critical slots
- Real-time channel from Supabase Realtime so multiple viewers see the same live state
- Post-processing pass for subtle bloom on the hottest slots
- Rack detail view: click a rack to fly into a "row" view with per-server cards
