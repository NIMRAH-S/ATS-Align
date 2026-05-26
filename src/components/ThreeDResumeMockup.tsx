import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, ContactShadows, PresentationControls } from '@react-three/drei';
import * as THREE from 'three';

function ResumeGeometry() {
  const meshRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <group ref={meshRef}>
      {/* Paper Base */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3, 4.2, 0.05]} />
        <meshStandardMaterial color="#ffffff" roughness={0.1} />
      </mesh>
      
      {/* Header Block */}
      <mesh position={[0, 1.5, 0.03]} castShadow>
        <boxGeometry args={[2.5, 0.6, 0.02]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.2} metalness={0.5} />
      </mesh>
      
      {/* Avatar Block */}
      <mesh position={[-0.8, 1.5, 0.05]} castShadow>
        <circleGeometry args={[0.2, 32]} />
        <meshStandardMaterial color="#8b5cf6" roughness={0.3} />
      </mesh>
      
      {/* Content Lines */}
      {[0.5, 0.1, -0.3, -0.7, -1.1, -1.5].map((y, i) => (
        <group key={i} position={[0, y, 0.03]}>
          <mesh position={[-0.2, 0, 0]} castShadow>
            <boxGeometry args={[2, 0.08, 0.02]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
          </mesh>
          <mesh position={[-0.9, -0.15, 0]} castShadow>
            <boxGeometry args={[0.6, 0.04, 0.02]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Fancy Floating Elements */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1} position={[1.5, 1, 0.5]}>
        <mesh>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color="#f59e0b" wireframe />
        </mesh>
      </Float>
      
      <Float speed={1.5} rotationIntensity={1} floatIntensity={1.5} position={[-1.5, -1, 0.5]}>
        <mesh>
          <torusGeometry args={[0.15, 0.05, 16, 32]} />
          <meshStandardMaterial color="#3b82f6" metalness={0.8} roughness={0.2} />
        </mesh>
      </Float>
    </group>
  );
}

export default function ThreeDResumeMockup() {
  return (
    <div className="w-full h-full min-h-[400px]">
      <Canvas shadows camera={{ position: [0, 0, 6], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        <PresentationControls
          global
          rotation={[0.1, 0.5, 0]}
          polar={[-0.4, 0.2]}
          azimuth={[-1, 0.75]}
          config={{ mass: 2, tension: 400 }}
          snap={{ mass: 4, tension: 400 }}
        >
          <Float rotationIntensity={0.4}>
            <ResumeGeometry />
          </Float>
        </PresentationControls>
        
        <ContactShadows position={[0, -2.5, 0]} opacity={0.4} scale={10} blur={2} far={4} />
      </Canvas>
    </div>
  );
}
