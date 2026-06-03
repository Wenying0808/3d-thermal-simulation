"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { Rack } from "@/lib/types";
import { rackChassisGeometry } from "@/lib/sceneConstants";

export function RackFrames({ racks }: { racks: Rack[] }) {
  const items = useMemo(
    () =>
      racks.map((rack) => {
        const dims = rackChassisGeometry(rack.rack_units);
        return { rack, dims };
      }),
    [racks],
  );

  return (
    <group>
      {items.map(({ rack, dims }) => {
        const cy = dims.height / 2;
        return (
          <group
            key={rack.id}
            position={[rack.position_x, cy, rack.position_z]}
            rotation={[0, rack.rotation_y, 0]}
          >
            <lineSegments>
              <edgesGeometry
                args={[
                  new THREE.BoxGeometry(dims.width, dims.height, dims.depth),
                ]}
              />
              <lineBasicMaterial color="#2a4a7a" transparent opacity={0.65} />
            </lineSegments>
          </group>
        );
      })}
    </group>
  );
}
