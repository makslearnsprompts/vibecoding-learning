import { useRef, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { Stars } from '@react-three/drei';

function SpaceDust() {
  const count = 150;
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 20 + Math.random() * 80;
      arr.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi),
        size: 0.02 + Math.random() * 0.06,
        speed: 0.0002 + Math.random() * 0.0005,
        offset: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const p = particles[i];
      const drift = Math.sin(t * p.speed * 100 + p.offset) * 0.5;
      dummy.position.set(p.x + drift, p.y, p.z);
      const pulse = p.size * (0.8 + Math.sin(t * 0.5 + p.offset) * 0.2);
      dummy.scale.setScalar(pulse);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial
        color="#aabbdd"
        transparent
        opacity={0.4}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

function MilkyWaySphere() {
  const texture = useLoader(THREE.TextureLoader, '/textures/2k_stars_milky_way.jpg');
  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
  }, [texture]);

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[180, 32, 32]} />
      <meshBasicMaterial
        map={texture}
        side={THREE.BackSide}
        toneMapped={false}
        opacity={0.6}
        transparent
      />
    </mesh>
  );
}

export default function SpaceEnvironment() {
  return (
    <group>
      <MilkyWaySphere />
      <Stars
        radius={140}
        depth={60}
        count={2000}
        factor={5}
        saturation={0.2}
        fade
        speed={0.3}
      />
      <SpaceDust />
    </group>
  );
}
