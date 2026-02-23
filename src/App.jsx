import { useEffect, Suspense, Component } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence } from 'framer-motion';
import SolarSystem from './components/scene/SolarSystem';
import HUD from './components/ui/HUD';
import PlanetDetail from './components/ui/PlanetDetail';
import Leaderboard from './components/ui/Leaderboard';
import { useStore } from './store';
import { CAMERA_OVERVIEW_POSITION, CAMERA_FOV } from './utils/constants';

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[CanvasErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#0a0e1e',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: 40,
            color: '#fff',
            fontFamily: 'Inter, monospace',
          }}
        >
          <div style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 16, color: '#ff4444' }}>
            Canvas Crash Detected
          </div>
          <pre
            style={{
              background: 'rgba(255,255,255,0.06)',
              padding: 20,
              borderRadius: 12,
              maxWidth: '80vw',
              maxHeight: '50vh',
              overflow: 'auto',
              fontSize: '0.8rem',
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {this.state.error.message}
            {'\n\n'}
            {this.state.error.stack}
          </pre>
          <button
            onClick={() => this.setState({ error: null })}
            style={{
              marginTop: 20,
              padding: '10px 24px',
              borderRadius: 8,
              border: '1px solid rgba(255,255,255,0.15)',
              background: 'rgba(255,255,255,0.08)',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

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
  const clearSelection = useStore((s) => s.clearSelection);
  const closeLeaderboard = useStore((s) => s.closeLeaderboard);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        clearSelection();
        closeLeaderboard();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearSelection, closeLeaderboard]);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000' }}>
      <CanvasErrorBoundary>
        <Suspense fallback={<LoadingScreen />}>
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
              toneMapping: 3,
              toneMappingExposure: 1.0,
            }}
            dpr={[1, 2]}
            style={{ position: 'absolute', inset: 0 }}
            onCreated={({ gl }) => {
              console.log('[Canvas] WebGL context created successfully');
              const canvas = gl.domElement;
              canvas.addEventListener('webglcontextlost', (e) => {
                console.error('[Canvas] WebGL context LOST', e);
              });
              canvas.addEventListener('webglcontextrestored', () => {
                console.log('[Canvas] WebGL context restored');
              });
            }}
            onPointerMissed={() => {
              clearSelection();
              closeLeaderboard();
            }}
          >
            <SolarSystem />
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>

      <HUD />

      <AnimatePresence>
        {selectedPlanet && <PlanetDetail key="planet-detail" />}
      </AnimatePresence>

      <AnimatePresence>
        {showLeaderboard && <Leaderboard key="leaderboard" />}
      </AnimatePresence>
    </div>
  );
}
