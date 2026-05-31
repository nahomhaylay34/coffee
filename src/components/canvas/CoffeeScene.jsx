import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, MeshWobbleMaterial } from "@react-three/drei";
import * as THREE from "three";

export default function CoffeeScene() {
  const beanGroup = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (beanGroup.current) {
      beanGroup.current.rotation.y = t * 0.1;
      beanGroup.current.position.y = Math.sin(t * 0.5) * 0.1;
    }
  });

  return (
    <group ref={beanGroup}>
      {/* 
          Placeholder for Coffee Beans. 
          We'll use distorted spheres to simulate organic bean shapes for now.
      */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        <mesh position={[2, 0, -2]} rotation={[Math.PI / 4, 0, 0]}>
          <sphereGeometry args={[0.6, 32, 32]} />
          <MeshDistortMaterial
            color="#4a3728"
            speed={2}
            distort={0.4}
            radius={1}
            roughness={0.2}
            metalness={0.1}
          />
        </mesh>
      </Float>

      <Float speed={1.5} rotationIntensity={1} floatIntensity={1}>
        <mesh position={[-2, 1, -3]}>
          <sphereGeometry args={[0.4, 32, 32]} />
          <MeshDistortMaterial
            color="#2d1e12"
            speed={3}
            distort={0.5}
            radius={1}
            roughness={0.3}
          />
        </mesh>
      </Float>

      <Float speed={2.5} rotationIntensity={0.2} floatIntensity={2}>
        <mesh position={[0, -2, -4]}>
          <sphereGeometry args={[0.8, 32, 32]} />
          <MeshDistortMaterial
            color="#1b120b"
            speed={1.5}
            distort={0.3}
            radius={1}
          />
        </mesh>
      </Float>
    </group>
  );
}
