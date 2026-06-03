"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Rack, Server, ThermalReading } from "@/lib/types";
import { SLOT, slotPosition } from "@/lib/sceneConstants";
import { tempColor } from "@/lib/thermal/colormap";

export function ServerInstances({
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
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const racksById = useMemo(
    () => new Map(racks.map((r) => [r.id, r])),
    [racks],
  );

  const positions = useMemo(() => {
    return servers.map((server) => {
      const rack = racksById.get(server.rack_id);
      if (!rack) return [0, 0, 0] as [number, number, number];
      return slotPosition(rack.position_x, rack.position_z, server.slot_index);
    });
  }, [servers, racksById]);

  const readingByServer = useMemo(
    () => new Map(readings.map((r) => [r.server_id, r])),
    [readings],
  );

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < servers.length; i++) {
      const [x, y, z] = positions[i];
      dummy.position.set(x, y, z);
      const isHover = servers[i].id === hoveredId;
      const isFocus = servers[i].id === focusedId;
      const scale = isHover ? 1.06 : isFocus ? 1.1 : 1;
      dummy.scale.set(scale, scale, scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      const reading = readingByServer.get(servers[i].id);
      const temp = reading?.cpu_temp_c ?? 30;
      tempColor(temp, color);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
  }, [servers, positions, readingByServer, hoveredId, focusedId]);

  const slotW = SLOT.width - SLOT.margin * 2;
  const slotH = SLOT.height - SLOT.margin * 2;
  const slotD = SLOT.depth - SLOT.margin * 2;

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, servers.length]}
      frustumCulled={false}
      castShadow
      receiveShadow
      onPointerMove={(e) => {
        e.stopPropagation();
        if (e.instanceId == null) return;
        const id = servers[e.instanceId]?.id ?? null;
        if (id && id !== hoveredId) onHover(id);
      }}
      onPointerOut={() => onHover(null)}
      onClick={(e) => {
        e.stopPropagation();
        if (e.instanceId == null) return;
        const id = servers[e.instanceId]?.id;
        if (id) onClick(id);
      }}
    >
      <boxGeometry args={[slotW, slotH, slotD]} />
      <meshBasicMaterial color="#ffffff" toneMapped={false} fog={false} />
    </instancedMesh>
  );
}
