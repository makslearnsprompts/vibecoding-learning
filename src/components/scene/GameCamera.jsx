import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../../store';
import { planets } from '../../data/planets';
import { planetPositions } from '../../utils/planetPositions';

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _movement = new THREE.Vector3();

export default function GameCamera() {
  const controlsRef = useRef();
  const { camera } = useThree();
  const selectedPlanet = useStore((s) => s.selectedPlanet);
  const keysPressed = useRef(new Set());

  useEffect(() => {
    const onDown = (e) => keysPressed.current.add(e.code);
    const onUp = (e) => keysPressed.current.delete(e.code);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const keys = keysPressed.current;
    const boost = keys.has('ShiftLeft') || keys.has('ShiftRight');
    const speed = (boost ? 40 : 15) * delta;

    camera.getWorldDirection(_forward);
    _forward.y = 0;
    _forward.normalize();
    _right.crossVectors(_forward, _up).normalize();

    _movement.set(0, 0, 0);
    if (keys.has('KeyW')) _movement.addScaledVector(_forward, speed);
    if (keys.has('KeyS')) _movement.addScaledVector(_forward, -speed);
    if (keys.has('KeyD')) _movement.addScaledVector(_right, speed);
    if (keys.has('KeyA')) _movement.addScaledVector(_right, -speed);
    if (keys.has('KeyE') || keys.has('Space')) _movement.y += speed;
    if (keys.has('KeyQ')) _movement.y -= speed;

    if (_movement.lengthSq() > 0) {
      camera.position.add(_movement);
      controls.target.add(_movement);
    }

    if (selectedPlanet) {
      const pos = planetPositions.get(selectedPlanet);
      const data = planets.find((p) => p.id === selectedPlanet);
      if (pos && data) {
        const dir = pos.clone().normalize();
        const offset = dir.multiplyScalar(data.size * 3 + 5);
        offset.y += data.size * 2 + 3;
        const targetCamPos = pos.clone().add(offset);

        camera.position.lerp(targetCamPos, 0.025);
        controls.target.lerp(pos, 0.025);
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      minDistance={1}
      maxDistance={125}
      rotateSpeed={0.5}
      zoomSpeed={0.8}
      panSpeed={0.8}
      enablePan
      maxPolarAngle={Math.PI * 0.95}
      minPolarAngle={Math.PI * 0.05}
    />
  );
}
