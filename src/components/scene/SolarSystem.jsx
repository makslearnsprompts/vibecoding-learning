import { useState, useEffect, Component } from 'react';
import {
  EffectComposer,
  Bloom,
  Vignette,
} from '@react-three/postprocessing';
import { useThree } from '@react-three/fiber';
import SpaceEnvironment from './SpaceEnvironment';
import Sun from './Sun';
import Planet from './Planet';
import OrbitRing from './OrbitRing';
import Rocket from './Rocket';
import Satellite from './Satellite';
import GameCamera from './GameCamera';
import { planets } from '../../data/planets';

class EffectsBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(err) {
    console.warn('[PostProcessing] Effects disabled due to error:', err.message);
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

function DeferredEffects() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setReady(true), 500);
    return () => clearTimeout(id);
  }, []);

  if (!ready) return null;

  return (
    <EffectsBoundary>
      <EffectComposer multisampling={0}>
        <Bloom
          luminanceThreshold={0.6}
          luminanceSmoothing={0.9}
          intensity={1.0}
          mipmapBlur
          radius={0.4}
        />
        <Vignette eskil={false} offset={0.15} darkness={0.85} />
      </EffectComposer>
    </EffectsBoundary>
  );
}

export default function SolarSystem() {
  return (
    <>
      <ambientLight intensity={0.4} color="#8899bb" />
      <hemisphereLight
        color="#b0c4ff"
        groundColor="#332211"
        intensity={0.5}
      />

      <SpaceEnvironment />
      <Sun />

      {planets.map((planet) => (
        <group key={planet.id}>
          <Planet data={planet} />
          <OrbitRing radius={planet.orbitRadius} />
        </group>
      ))}

      <Rocket />
      <Satellite />
      <GameCamera />

      <DeferredEffects />
    </>
  );
}
