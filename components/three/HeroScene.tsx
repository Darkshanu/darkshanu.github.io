"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, TorusKnot, Environment, Ring } from "@react-three/drei";
import { useMousePosition } from "@/components/providers/MouseProvider";
import * as THREE from "three";

function FuturisticCenterpiece() {
  const meshRef = useRef<THREE.Group>(null);
  const { normalizedX, normalizedY } = useMousePosition();
  const targetRotation = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    if (!meshRef.current) return;
    
    // Smooth lerped mouse parallax
    targetRotation.current.y = normalizedX * 0.4;
    targetRotation.current.x = -normalizedY * 0.2;

    meshRef.current.rotation.y += (targetRotation.current.y - meshRef.current.rotation.y) * 0.05;
    meshRef.current.rotation.x += (targetRotation.current.x - meshRef.current.rotation.x) * 0.05;
    
    // Constant slow background rotation
    meshRef.current.rotation.z = state.clock.getElapsedTime() * 0.05;
  });

  return (
    <group ref={meshRef}>
      {/* Geodesic Torus Knot representating connection nodes */}
      <Float speed={3} rotationIntensity={0.5} floatIntensity={0.6}>
        <TorusKnot args={[0.8, 0.28, 128, 16]} scale={1.3}>
          <MeshDistortMaterial
            color="#2563eb"
            emissive="#1d4ed8"
            emissiveIntensity={0.5}
            roughness={0.1}
            metalness={0.9}
            distort={0.3}
            speed={2}
          />
        </TorusKnot>
      </Float>

      {/* Orbit ring A */}
      <Float speed={2} rotationIntensity={1.2} floatIntensity={0.4}>
        <mesh rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[1.8, 0.02, 16, 100]} />
          <meshStandardMaterial
            color="#60a5fa"
            emissive="#3b82f6"
            emissiveIntensity={0.8}
            roughness={0.1}
            metalness={1.0}
          />
        </mesh>
      </Float>

      {/* Orbit ring B */}
      <Float speed={1.5} rotationIntensity={0.8} floatIntensity={0.5}>
        <mesh rotation={[-Math.PI / 4, Math.PI / 4, 0]}>
          <torusGeometry args={[2.2, 0.015, 16, 80]} />
          <meshStandardMaterial
            color="#93c5fd"
            emissive="#60a5fa"
            emissiveIntensity={0.6}
            roughness={0.2}
            metalness={1.0}
          />
        </mesh>
      </Float>
    </group>
  );
}

function Starfield() {
  const count = 120;
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const coords = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      coords[i * 3] = (Math.random() - 0.5) * 15;     // X
      coords[i * 3 + 1] = (Math.random() - 0.5) * 15; // Y
      coords[i * 3 + 2] = (Math.random() - 0.5) * 15; // Z
    }
    return coords;
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.02;
    pointsRef.current.rotation.x = state.clock.getElapsedTime() * 0.01;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color="#60a5fa"
        transparent
        opacity={0.7}
        sizeAttenuation
      />
    </points>
  );
}

export default function HeroScene() {
  return (
    <div className="w-full h-full relative cursor-grab active:cursor-grabbing">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.4} />
        
        {/* Colorful accent lighting */}
        <directionalLight position={[5, 5, 5]} intensity={1.2} color="#ffffff" />
        <directionalLight position={[-6, -6, 5]} intensity={0.8} color="#2563eb" />
        <pointLight position={[0, -2, 3]} intensity={0.6} color="#60a5fa" />
        <spotLight position={[0, 5, 0]} angle={0.5} penumbra={1} intensity={0.5} color="#93c5fd" />
        
        <FuturisticCenterpiece />
        <Starfield />
        
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
