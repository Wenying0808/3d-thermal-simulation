"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

export function CameraFocus({
  target,
  controls,
}: {
  target: [number, number, number] | null;
  controls: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const desiredTarget = useRef(new THREE.Vector3(0, 2, 0));
  const desiredCamera = useRef(new THREE.Vector3());
  desiredCamera.current.copy(camera.position);
  const active = useRef(false);

  useEffect(() => {
    if (!target) return;
    const [x, y, z] = target;
    desiredTarget.current.set(x, y, z);
    desiredCamera.current.set(x + 4, y + 3, z + 5);
    active.current = true;
  }, [target]);

  useFrame(() => {
    if (!active.current || !controls.current) return;
    const c = controls.current;
    camera.position.lerp(desiredCamera.current, 0.08);
    c.target.lerp(desiredTarget.current, 0.08);
    c.update();
    if (camera.position.distanceTo(desiredCamera.current) < 0.05) {
      active.current = false;
    }
  });

  return null;
}
