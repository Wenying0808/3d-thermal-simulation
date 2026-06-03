"use client";

export function Floor() {
  return (
    <>
      <mesh
        rotation-x={-Math.PI / 2}
        receiveShadow
        position={[0, -0.001, 0]}
      >
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial
          color="#0a1024"
          roughness={0.95}
          metalness={0.05}
        />
      </mesh>
      <gridHelper
        args={[40, 32, "#1a2744", "#0f1a30"]}
        position={[0, 0, 0]}
      />
    </>
  );
}
