import { useRef, useState, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useStore } from '../../store';
import { planetPositions } from '../../utils/planetPositions';
import { PLANET_HOVER_SCALE } from '../../utils/constants';
import Atmosphere from './Atmosphere';

const _targetScale = new THREE.Vector3();
const ORBIT_SPEED_SCALE = 0.85;
const FOCUSED_SPEED_SCALE = 0.5;

function GenericPlanetMesh({ data, hovered, isSelected, locked, onSelect, onHover, onUnhover }) {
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
      <sphereGeometry args={[data.size, 64, 64]} />
      <meshStandardMaterial
        map={texture}
        emissiveMap={texture}
        emissive="#ffffff"
        emissiveIntensity={locked ? 0.05 : 0.15}
        bumpMap={texture}
        bumpScale={0.015}
        roughness={0.85}
        metalness={0.05}
      />
    </mesh>
  );
}

function EarthMesh({ data, hovered, isSelected, locked, onSelect, onHover, onUnhover }) {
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
          emissive={new THREE.Color(locked ? 0x555544 : 0xffff88)}
          emissiveIntensity={locked ? 0.8 : 2.0}
          bumpMap={dayMap}
          bumpScale={0.02}
          specular={new THREE.Color(0x333333)}
          shininess={15}
          color={locked ? new THREE.Color('#888899') : undefined}
        />
      </mesh>
      <mesh ref={cloudsRef} scale={1.008}>
        <sphereGeometry args={[data.size, 64, 64]} />
        <meshStandardMaterial
          map={cloudsMap}
          transparent
          opacity={locked ? 0.15 : 0.35}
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

function MissionBadge({ data, status }) {
  const badgeColor =
    status === 'completed'
      ? data.color
      : status === 'locked'
        ? 'rgba(255,255,255,0.25)'
        : '#ffffff';

  return (
    <Html
      center
      distanceFactor={20}
      position={[0, -(data.size + 0.8), 0]}
      style={{ pointerEvents: 'none' }}
    >
      <div
        style={{
          width: 22,
          height: 22,
          borderRadius: '50%',
          background:
            status === 'completed'
              ? data.color
              : 'rgba(10, 14, 30, 0.85)',
          border: `1.5px solid ${badgeColor}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '10px',
          fontWeight: 700,
          fontFamily: 'Inter, sans-serif',
          color: status === 'completed' ? '#fff' : badgeColor,
          boxShadow:
            status === 'completed'
              ? `0 0 8px ${data.color}`
              : status === 'in-progress'
                ? '0 0 8px rgba(255,255,255,0.3)'
                : 'none',
        }}
      >
        {status === 'completed' ? '\u2713' : data.order}
      </div>
    </Html>
  );
}

function PulseRing({ data }) {
  const ringRef = useRef();

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const t = clock.getElapsedTime();
    const pulse = 0.6 + Math.sin(t * 2.5) * 0.4;
    ringRef.current.material.opacity = pulse * 0.12;
    ringRef.current.scale.setScalar(1 + Math.sin(t * 2.5) * 0.03);
  });

  return (
    <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[data.size + 0.15, data.size + 0.25, 64]} />
      <meshBasicMaterial
        color={data.color}
        transparent
        opacity={0.1}
        side={THREE.DoubleSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

export default function Planet({ data }) {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  const selectedPlanet = useStore((s) => s.selectedPlanet);
  const selectPlanet = useStore((s) => s.selectPlanet);
  const getPlanetStatus = useStore((s) => s.getPlanetStatus);
  const getPlanetProgress = useStore((s) => s.getPlanetProgress);
  const isSelected = selectedPlanet === data.id;

  const status = getPlanetStatus(data.id);
  const progress = getPlanetProgress(data.id);
  const locked = status === 'locked';

  const angleRef = useRef(Math.random() * Math.PI * 2);

  useFrame((_, delta) => {
    const focusScale = selectedPlanet ? FOCUSED_SPEED_SCALE : 1.0;
    angleRef.current += delta * data.orbitSpeed * ORBIT_SPEED_SCALE * focusScale;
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

  const atmosphereScale = locked ? 0.6 : 1.0;

  const tooltipText = (() => {
    switch (status) {
      case 'completed':
        return `Mission Complete \u2014 ${data.totalXp} XP`;
      case 'in-progress':
        return `Current Mission \u2014 ${progress}%`;
      case 'unlocked':
        return 'Ready to launch';
      default: {
        const prev = data.order > 1
          ? `Mission ${data.order - 1}`
          : '';
        return prev ? `Complete ${prev} to unlock` : 'Locked';
      }
    }
  })();

  return (
    <group ref={groupRef}>
      <group rotation={[data.axialTilt || 0, 0, 0]}>
        {data.isEarth ? (
          <EarthMesh
            data={data}
            hovered={hovered}
            isSelected={isSelected}
            locked={locked}
            {...handlers}
          />
        ) : (
          <GenericPlanetMesh
            data={data}
            hovered={hovered}
            isSelected={isSelected}
            locked={locked}
            {...handlers}
          />
        )}

        {data.atmosphereColor && (
          <Atmosphere
            radius={data.size}
            color={data.atmosphereColor}
            intensity={(data.atmosphereIntensity || 0.5) * 0.6 * atmosphereScale}
            power={5.0}
            scale={1.08}
          />
        )}

        {status === 'in-progress' && <PulseRing data={data} />}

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

      <MissionBadge data={data} status={status} />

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
            <div
              style={{
                fontSize: '9px',
                opacity: 0.6,
                marginTop: 3,
                color: status === 'completed' ? '#4ade80' : status === 'locked' ? '#888' : '#88ccff',
              }}
            >
              {tooltipText}
            </div>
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
