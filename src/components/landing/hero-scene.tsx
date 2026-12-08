"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sphere } from "@react-three/drei";
import { useMemo, useRef } from "react";
import type { Group, Mesh } from "three";

function OrbitingNodes() {
  const group = useRef<Group>(null);
  const nodes = useMemo(
    () =>
      Array.from({ length: 8 }).map((_, i) => ({
        angle: (i / 8) * Math.PI * 2,
        radius: 2.2 + (i % 2) * 0.35,
        size: 0.12 + (i % 3) * 0.04,
      })),
    []
  );

  useFrame((_, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.35;
      group.current.rotation.x = Math.sin(Date.now() * 0.0004) * 0.15;
    }
  });

  return (
    <group ref={group}>
      {nodes.map((node, index) => (
        <mesh
          key={index}
          position={[
            Math.cos(node.angle) * node.radius,
            Math.sin(node.angle * 1.4) * 0.55,
            Math.sin(node.angle) * node.radius,
          ]}
        >
          <sphereGeometry args={[node.size, 24, 24]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? "#1aa3b3" : "#ffe14a"}
            roughness={0.35}
            metalness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

function CoreOrb() {
  const mesh = useRef<Mesh>(null);
  useFrame((state) => {
    if (!mesh.current) return;
    mesh.current.rotation.y = state.clock.elapsedTime * 0.2;
  });

  return (
    <Float speed={1.4} rotationIntensity={0.4} floatIntensity={1.1}>
      <Sphere ref={mesh} args={[1.15, 64, 64]}>
        <MeshDistortMaterial
          color="#157f90"
          attach="material"
          distort={0.35}
          speed={2.2}
          roughness={0.2}
          metalness={0.25}
        />
      </Sphere>
    </Float>
  );
}

export function HeroScene() {
  return (
    <div className="absolute inset-0">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6.2], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 5, 2]} intensity={1.2} color="#ffffff" />
        <pointLight position={[-3, -2, 2]} intensity={0.8} color="#1aa3b3" />
        <CoreOrb />
        <OrbitingNodes />
      </Canvas>
    </div>
  );
}
