"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export function Lights() {
  const point1 = useRef<THREE.PointLight>(null);
  const point2 = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (point1.current) {
      point1.current.position.x = Math.sin(t * 0.4) * 8;
      point1.current.position.z = Math.cos(t * 0.3) * 5;
    }
    if (point2.current) {
      point2.current.position.x = Math.cos(t * 0.5) * 7;
      point2.current.position.z = Math.sin(t * 0.4) * 5;
    }
  });

  return (
    <>
      <hemisphereLight args={["#a4b8d8", "#1a2030", 0.9]} />
      <ambientLight color="#ffffff" intensity={0.35} />
      <directionalLight
        color="#ffffff"
        intensity={0.55}
        position={[10, 18, 8]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
      />
      <pointLight ref={point1} color="#3182ce" intensity={0.7} distance={28} />
      <pointLight
        ref={point2}
        color="#9f7aea"
        intensity={0.5}
        distance={28}
        position={[8, 6, 5]}
      />
    </>
  );
}
