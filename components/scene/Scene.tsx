"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { Rack, Server, ThermalReading } from "@/lib/types";
import { Lights } from "./Lights";
import { Floor } from "./Floor";
import { RackFrames } from "./RackFrames";
import { ServerInstances } from "./ServerInstances";
import { CameraFocus } from "./CameraFocus";
import { slotPosition } from "@/lib/sceneConstants";

export function Scene({
  racks,
  servers,
  readings,
  hoveredId,
  focusedId,
  onHover,
  onClick,
}: {
  racks: Rack[];
  servers: Server[];
  readings: ThermalReading[];
  hoveredId: string | null;
  focusedId: string | null;
  onHover: (id: string | null) => void;
  onClick: (id: string) => void;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const focusTarget = useMemo<[number, number, number] | null>(() => {
    if (!focusedId) return null;
    const server = servers.find((s) => s.id === focusedId);
    if (!server) return null;
    const rack = racks.find((r) => r.id === server.rack_id);
    if (!rack) return null;
    return slotPosition(rack.position_x, rack.position_z, server.slot_index);
  }, [focusedId, servers, racks]);

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [7, 5, 10], fov: 45, near: 0.1, far: 200 }}
      gl={{ antialias: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.1;
      }}
    >
      <color attach="background" args={["#050810"]} />
      <fogExp2 attach="fog" args={["#050810", 0.012]} />
      <Lights />
      <Floor />
      <RackFrames racks={racks} />
      <ServerInstances
        racks={racks}
        servers={servers}
        readings={readings}
        hoveredId={hoveredId}
        focusedId={focusedId}
        onHover={onHover}
        onClick={onClick}
      />
      <OrbitControls
        ref={controlsRef}
        target={[0, 2, 0]}
        enableDamping
        dampingFactor={0.08}
        minDistance={6}
        maxDistance={40}
        maxPolarAngle={Math.PI / 2.1}
      />
      <CameraFocus target={focusTarget} controls={controlsRef} />
    </Canvas>
  );
}
