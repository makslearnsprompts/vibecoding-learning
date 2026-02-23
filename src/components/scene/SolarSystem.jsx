import { useMemo } from 'react';
import {
  EffectComposer,
  Bloom,
  Vignette,
  ChromaticAberration,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import SpaceEnvironment from './SpaceEnvironment';
import Sun from './Sun';
import Planet from './Planet';
import OrbitRing from './OrbitRing';
import Rocket from './Rocket';
import Satellite from './Satellite';
import GameCamera from './GameCamera';
import { planets } from '../../data/planets';

export default function SolarSystem() {
  const chromaticOffset = useMemo(() => new THREE.Vector2(0.0004, 0.0004), []);

  return (
    <>
      <ambientLight intensity={0.12} color="#8899bb" />

      <SpaceEnvironment />
      <Sun />

      {planets.map((planet) => (
        <group key={planet.id}>
          <Planet data={planet} />
          <OrbitRing
            radius={planet.orbitRadius}
            color={planet.color}
          />
        </group>
      ))}

      <Rocket />
      <Satellite />
      <GameCamera />

      <EffectComposer multisampling={0}>
        <Bloom
          luminanceThreshold={0.15}
          luminanceSmoothing={0.95}
          intensity={1.8}
          mipmapBlur
          radius={0.85}
        />
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={chromaticOffset}
          radialModulation
          modulationOffset={0.5}
        />
        <Vignette eskil={false} offset={0.15} darkness={0.9} />
      </EffectComposer>
    </>
  );
}
