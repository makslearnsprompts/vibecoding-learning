import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useStore } from '../../store';

function MeteorTrail() {
  const count = 30;
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(() => {
    if (!meshRef.current) return;
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const scale = (1 - t) * 0.5;
      dummy.position.set(0, 0, t * 4);
      dummy.scale.setScalar(Math.max(scale, 0.01));
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial
        color="#4488ff"
        transparent
        opacity={0.25}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

export default function Satellite() {
  const groupRef = useRef();
  const glowRef = useRef();
  const toggleLeaderboard = useStore((s) => s.toggleLeaderboard);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.055;
    const radius = 44;

    if (groupRef.current) {
      groupRef.current.position.x = Math.cos(t) * radius;
      groupRef.current.position.z = Math.sin(t) * radius * 0.85;
      groupRef.current.position.y = Math.sin(t * 2.5) * 7;

      const nextT = t + 0.01;
      const nextX = Math.cos(nextT) * radius;
      const nextZ = Math.sin(nextT) * radius * 0.85;
      const nextY = Math.sin(nextT * 2.5) * 7;
      groupRef.current.lookAt(nextX, nextY, nextZ);
    }

    if (glowRef.current) {
      const pulse = 1.2 + Math.sin(clock.getElapsedTime() * 2.5) * 0.3;
      glowRef.current.scale.setScalar(pulse);
      glowRef.current.material.opacity =
        0.15 + Math.sin(clock.getElapsedTime() * 2.5) * 0.08;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          toggleLeaderboard();
        }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}
      >
        <dodecahedronGeometry args={[0.8, 1]} />
        <meshStandardMaterial
          color="#66bbff"
          emissive="#3377dd"
          emissiveIntensity={1.5}
          roughness={0.3}
          metalness={0.7}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={glowRef}>
        <dodecahedronGeometry args={[0.8, 1]} />
        <meshBasicMaterial
          color="#4488ff"
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <MeteorTrail />

      <pointLight intensity={10} color="#4488ff" distance={12} />

      <Html
        center
        distanceFactor={20}
        position={[0, 1.8, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div
          style={{
            background: 'rgba(8, 12, 28, 0.92)',
            backdropFilter: 'blur(12px)',
            borderRadius: 8,
            padding: '5px 12px',
            whiteSpace: 'nowrap',
            fontSize: '11px',
            fontFamily: 'Inter, sans-serif',
            color: '#66bbff',
            border: '1px solid rgba(100,180,255,0.15)',
            textAlign: 'center',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            fontWeight: 600,
            boxShadow: '0 2px 16px rgba(68,136,255,0.2)',
          }}
        >
          Leaderboard
        </div>
      </Html>
    </group>
  );
}
