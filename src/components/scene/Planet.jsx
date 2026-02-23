import { useRef, useState, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useStore } from '../../store';
import { planetPositions } from '../../utils/planetPositions';
import { PLANET_HOVER_SCALE } from '../../utils/constants';
import Atmosphere from './Atmosphere';

const _targetScale = new THREE.Vector3();

function GenericPlanetMesh({ data, hovered, isSelected, onSelect, onHover, onUnhover }) {
  const meshRef = useRef();
  const texture = useLoader(THREE.TextureLoader, data.texture);

  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
  }, [texture]);

  useFrame(() => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += 0.002;
    const s = hovered && !isSelected ? PLANET_HOVER_SCALE : 1;
    _targetScale.set(s, s, s);
    meshRef.current.scale.lerp(_targetScale, 0.1);
  });

  return (
    <mesh
      ref={meshRef}
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      onPointerOver={(e) => { e.stopPropagation(); onHover(); }}
      onPointerOut={onUnhover}
    >
      <sphereGeometry args={[data.size, 32, 32]} />
      <meshStandardMaterial
        map={texture}
        bumpMap={texture}
        bumpScale={0.015}
        roughness={0.85}
        metalness={0.05}
        emissive="#222233"
        emissiveIntensity={0.08}
      />
    </mesh>
  );
}

function EarthMesh({ data, hovered, isSelected, onSelect, onHover, onUnhover }) {
  const meshRef = useRef();
  const cloudsRef = useRef();

  const [dayMap, nightMap, cloudsMap] = useLoader(THREE.TextureLoader, [
    data.texture,
    data.nightTexture,
    data.cloudsTexture,
  ]);

  useMemo(() => {
    [dayMap, nightMap, cloudsMap].forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
    });
  }, [dayMap, nightMap, cloudsMap]);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.002;
      const s = hovered && !isSelected ? PLANET_HOVER_SCALE : 1;
      _targetScale.set(s, s, s);
      meshRef.current.scale.lerp(_targetScale, 0.1);
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += 0.0025;
    }
  });

  return (
    <group>
      <mesh
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); onSelect(); }}
        onPointerOver={(e) => { e.stopPropagation(); onHover(); }}
        onPointerOut={onUnhover}
      >
        <sphereGeometry args={[data.size, 64, 64]} />
        <meshPhongMaterial
          map={dayMap}
          emissiveMap={nightMap}
          emissive={new THREE.Color(0xffff88)}
          emissiveIntensity={1.5}
          bumpMap={dayMap}
          bumpScale={0.02}
          specular={new THREE.Color(0x333333)}
          shininess={15}
        />
      </mesh>
      <mesh ref={cloudsRef} scale={1.008}>
        <sphereGeometry args={[data.size, 64, 64]} />
        <meshStandardMaterial
          map={cloudsMap}
          transparent
          opacity={0.35}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function SaturnRings({ innerRadius, outerRadius, texturePath }) {
  const texture = useLoader(THREE.TextureLoader, texturePath);

  const ringGeo = useMemo(() => {
    const geo = new THREE.RingGeometry(innerRadius, outerRadius, 128);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const dist = Math.sqrt(x * x + y * y);
      const normalizedDist = (dist - innerRadius) / (outerRadius - innerRadius);
      uv.setXY(i, normalizedDist, 1);
    }
    return geo;
  }, [innerRadius, outerRadius]);

  return (
    <mesh rotation={[Math.PI / 2.2, 0.1, 0]} geometry={ringGeo}>
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={0.75}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function FallbackRings({ innerRadius, outerRadius, color }) {
  return (
    <mesh rotation={[Math.PI / 2.2, 0.1, 0]}>
      <ringGeometry args={[innerRadius, outerRadius, 128]} />
      <meshBasicMaterial
        color={color || '#c4b080'}
        transparent
        opacity={0.5}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function Planet({ data }) {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  const selectedPlanet = useStore((s) => s.selectedPlanet);
  const selectPlanet = useStore((s) => s.selectPlanet);
  const isSelected = selectedPlanet === data.id;

  const angleRef = useRef(Math.random() * Math.PI * 2);

  useFrame((_, delta) => {
    const timeScale = selectedPlanet ? 0.5 : 1.0;
    angleRef.current += delta * data.orbitSpeed * timeScale;
    const angle = angleRef.current;

    if (groupRef.current) {
      groupRef.current.position.x = Math.cos(angle) * data.orbitRadius;
      groupRef.current.position.z = Math.sin(angle) * data.orbitRadius;
      groupRef.current.position.y = Math.sin(angle * 0.5) * data.tilt * 2;
      planetPositions.set(data.id, groupRef.current.position.clone());
    }
  });

  const handlers = {
    onSelect: () => selectPlanet(data.id),
    onHover: () => {
      setHovered(true);
      document.body.style.cursor = 'pointer';
    },
    onUnhover: () => {
      setHovered(false);
      document.body.style.cursor = 'default';
    },
  };

  return (
    <group ref={groupRef}>
      <group rotation={[data.axialTilt || 0, 0, 0]}>
        {data.isEarth ? (
          <EarthMesh
            data={data}
            hovered={hovered}
            isSelected={isSelected}
            {...handlers}
          />
        ) : (
          <GenericPlanetMesh
            data={data}
            hovered={hovered}
            isSelected={isSelected}
            {...handlers}
          />
        )}

        {data.atmosphereColor && (
          <Atmosphere
            radius={data.size}
            color={data.atmosphereColor}
            intensity={data.atmosphereIntensity || 0.5}
            power={2.2}
            scale={1.06}
          />
        )}

        {data.hasRings && data.ringTexture ? (
          <SaturnRings
            innerRadius={data.size * 1.3}
            outerRadius={data.size * 2.5}
            texturePath={data.ringTexture}
          />
        ) : data.hasRings ? (
          <FallbackRings
            innerRadius={data.size * 1.3}
            outerRadius={data.size * 2.5}
            color={data.ringColor}
          />
        ) : null}
      </group>

      {hovered && !isSelected && (
        <Html
          center
          distanceFactor={15}
          position={[0, data.size + 1.2, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              background: 'rgba(8, 12, 28, 0.92)',
              backdropFilter: 'blur(12px)',
              borderRadius: 10,
              padding: '8px 16px',
              whiteSpace: 'nowrap',
              fontSize: '13px',
              fontFamily: 'Inter, sans-serif',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.08)',
              textAlign: 'center',
              boxShadow: '0 4px 24px rgba(0,0,0,0.6)',
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: 2 }}>{data.name}</div>
            <div style={{ fontSize: '10px', opacity: 0.45 }}>{data.planetName}</div>
          </div>
        </Html>
      )}

      {hovered && (
        <pointLight
          intensity={3}
          color={data.color}
          distance={data.size * 6}
        />
      )}
    </group>
  );
}
