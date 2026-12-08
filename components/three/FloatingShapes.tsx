"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sphere, TorusKnot, OrbitControls } from "@react-three/drei";
import { useMousePosition } from "@/components/providers/MouseProvider";
import * as THREE from "three";

function RotatingShape() {
  const meshRef = useRef<THREE.Group>(null);
  const { normalizedX, normalizedY } = useMousePosition();
  const targetRotation = useRef({ x: 0, y: 0 });

  useFrame(() => {
    if (!meshRef.current) return;
    
    // Parallax rotation based on cursor
    targetRotation.current.y = normalizedX * 0.45;
    targetRotation.current.x = -normalizedY * 0.25;

    meshRef.current.rotation.y += (targetRotation.current.y - meshRef.current.rotation.y) * 0.05;
    meshRef.current.rotation.x += (targetRotation.current.x - meshRef.current.rotation.x) * 0.05;
  });

  return (
    <group ref={meshRef}>
      {/* Abstract Torus Knot representation representing deep AI connection nodes */}
      <Float speed={2.5} rotationIntensity={0.6} floatIntensity={1}>
        <mesh position={[0, 0, 0]} scale={1.25}>
          <torusKnotGeometry args={[1.0, 0.35, 128, 16]} />
          <MeshDistortMaterial
            color="#3b82f6"
            emissive="#1d4ed8"
            emissiveIntensity={0.4}
            roughness={0.1}
            metalness={0.9}
            distort={0.25}
            speed={1.5}
          />
        </mesh>
      </Float>

      {/* Secondary orbital ring */}
      <Float speed={1.5} rotationIntensity={1.2} floatIntensity={0.5}>
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[2.0, 0.04, 16, 100]} />
          <meshStandardMaterial
            color="#00f0ff"
            emissive="#00f0ff"
            emissiveIntensity={0.8}
            roughness={0.1}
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
      coords[i * 3] = (Math.random() - 0.5) * 20;     // X
      coords[i * 3 + 1] = (Math.random() - 0.5) * 20; // Y
      coords[i * 3 + 2] = (Math.random() - 0.5) * 20; // Z
    }
    return coords;
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.03;
    pointsRef.current.rotation.x = state.clock.getElapsedTime() * 0.015;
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
        size={0.06}
        color="#00a2ff"
        transparent
        opacity={0.7}
        sizeAttenuation
      />
    </points>
  );
}

export default function FloatingShapes() {
  return (
    <div className="w-full h-full relative cursor-grab active:cursor-grabbing">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.4} />
        
        {/* Neon blue and ice spot lights */}
        <pointLight position={[5, 5, 5]} intensity={0.9} color="#ffffff" />
        <pointLight position={[-6, -6, 5]} intensity={0.6} color="#00f0ff" />
        <pointLight position={[0, 4, -4]} intensity={0.4} color="#3b82f6" />
        
        <RotatingShape />
        <Starfield />
        
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  );
}
