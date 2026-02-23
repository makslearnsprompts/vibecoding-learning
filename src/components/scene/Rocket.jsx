import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function ExhaustParticles({ active }) {
  const count = 60;
  const meshRef = useRef();

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const speeds = useMemo(
    () => Array.from({ length: count }, () => 0.5 + Math.random() * 1.5),
    [],
  );
  const lifetimes = useMemo(
    () => Array.from({ length: count }, () => Math.random()),
    [],
  );
  const offsets = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 0.15,
        y: (Math.random() - 0.5) * 0.15,
      })),
    [],
  );

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      if (!active) {
        dummy.position.set(0, 0, 999);
        dummy.scale.setScalar(0.001);
      } else {
        const life = ((t * speeds[i] + lifetimes[i]) % 1);
        const z = life * 2.0;
        const scale = (1 - life) * 0.08;
        const spread = life * 0.3;
        dummy.position.set(offsets[i].x * spread, offsets[i].y * spread, z + 0.35);
        dummy.scale.setScalar(Math.max(scale, 0.001));
      }
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial
        color="#ff6b35"
        transparent
        opacity={0.8}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

const FLIGHT_DURATION = 3.0;

export default function Rocket() {
  const groupRef = useRef();
  const flameRef = useRef();
  const lightRef = useRef();
  const timeRef = useRef(0);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;

    timeRef.current += delta * 0.3;
    const t = timeRef.current;

    // Simple orbital animation around origin
    const radius = 25;
    const height = 5;
    const angle = t;

    groupRef.current.position.set(
      Math.cos(angle) * radius,
      Math.sin(t * 2) * height,
      Math.sin(angle) * radius
    );

    // Look in direction of travel
    const lookAhead = new THREE.Vector3(
      Math.cos(angle + 0.1) * radius,
      Math.sin((t + 0.05) * 2) * height,
      Math.sin(angle + 0.1) * radius
    );
    groupRef.current.lookAt(lookAhead);

    // Animate flame
    if (flameRef.current) {
      const flicker = 0.7 + Math.random() * 0.3;
      flameRef.current.scale.setScalar(flicker);
      flameRef.current.visible = true;
    }

    // Animate light
    if (lightRef.current) {
      lightRef.current.intensity = 4 + Math.sin(t * 10) * 2;
    }
  });

  return (
    <group ref={groupRef} scale={0.55}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.16, 0.7, 12]} />
        <meshStandardMaterial
          color="#e8e8e8"
          metalness={0.95}
          roughness={0.1}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.05]}>
        <cylinderGeometry args={[0.112, 0.112, 0.12, 12]} />
        <meshStandardMaterial
          color="#88ccff"
          emissive="#4488cc"
          emissiveIntensity={0.8}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>

      <mesh position={[0, 0, -0.52]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.1, 0.38, 12]} />
        <meshStandardMaterial
          color="#ff3333"
          emissive="#cc1111"
          emissiveIntensity={0.3}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((angle, i) => (
        <mesh
          key={i}
          position={[
            Math.sin(angle) * 0.16,
            Math.cos(angle) * 0.16,
            0.28,
          ]}
          rotation={[0, 0, angle]}
        >
          <boxGeometry args={[0.02, 0.22, 0.2]} />
          <meshStandardMaterial
            color="#ff3333"
            metalness={0.6}
            roughness={0.4}
          />
        </mesh>
      ))}

      <mesh position={[0, 0, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.08, 0.1, 12]} />
        <meshStandardMaterial
          color="#555555"
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      <group ref={flameRef} position={[0, 0, 0.5]}>
        <mesh>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshBasicMaterial
            color="#ffffff"
            toneMapped={false}
          />
        </mesh>
        <mesh scale={1.5}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshBasicMaterial
            color="#ffaa33"
            transparent
            opacity={0.7}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>

      <ExhaustParticles active={true} />

      <pointLight
        ref={lightRef}
        position={[0, 0, 0.6]}
        intensity={1}
        color="#ff6b35"
        distance={6}
      />
    </group>
  );
}
