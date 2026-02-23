import { useState, useEffect, useCallback, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence } from 'framer-motion';
import SolarSystem from './components/scene/SolarSystem';
import HUD from './components/ui/HUD';
import PlanetDetail from './components/ui/PlanetDetail';
import LessonView from './components/ui/LessonView';
import Leaderboard from './components/ui/Leaderboard';
import { useStore } from './store';
import { CAMERA_OVERVIEW_POSITION, CAMERA_FOV } from './utils/constants';

function LoadingScreen() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        gap: 20,
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          border: '2px solid rgba(255,255,255,0.06)',
          borderTopColor: '#88ccff',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <p
        style={{
          fontSize: '0.85rem',
          opacity: 0.35,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          fontFamily: 'Inter, sans-serif',
          color: '#fff',
        }}
      >
        Loading solar system...
      </p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default function App() {
  const selectedPlanet = useStore((s) => s.selectedPlanet);
  const showLeaderboard = useStore((s) => s.showLeaderboard);
  const activeLessonView = useStore((s) => s.activeLessonView);
  const clearSelection = useStore((s) => s.clearSelection);
  const closeLeaderboard = useStore((s) => s.closeLeaderboard);
  const closeLessonView = useStore((s) => s.closeLessonView);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        if (activeLessonView) {
          closeLessonView();
        } else {
          clearSelection();
          closeLeaderboard();
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeLessonView, clearSelection, closeLeaderboard, closeLessonView]);

  const handleCreated = useCallback(({ gl }) => {
    const canvas = gl.domElement;
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      console.warn('WebGL context lost — will attempt restore');
    });
    canvas.addEventListener('webglcontextrestored', () => {
      console.info('WebGL context restored');
    });
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000' }}>
      <Canvas
        camera={{
          position: CAMERA_OVERVIEW_POSITION,
          fov: CAMERA_FOV,
          near: 0.1,
          far: 500,
        }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        dpr={[1, 1.5]}
        style={{ position: 'absolute', inset: 0 }}
        onCreated={(state) => {
          handleCreated(state);
          setTimeout(() => setSceneReady(true), 300);
        }}
        onPointerMissed={() => {
          clearSelection();
          closeLeaderboard();
        }}
      >
        <Suspense fallback={null}>
          <SolarSystem />
        </Suspense>
      </Canvas>
      {!sceneReady && <LoadingScreen />}

      <HUD />

      <AnimatePresence>
        {selectedPlanet && !activeLessonView && <PlanetDetail key="planet-detail" />}
      </AnimatePresence>

      <AnimatePresence>
        {showLeaderboard && <Leaderboard key="leaderboard" />}
      </AnimatePresence>

      <AnimatePresence>
        {activeLessonView && <LessonView key="lesson-view" />}
      </AnimatePresence>
    </div>
  );
}
