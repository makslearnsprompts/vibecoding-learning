import { useMemo } from 'react';
import * as THREE from 'three';

const atmosphereVertex = /* glsl */ `
varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vViewPos = (modelViewMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const atmosphereFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
uniform float uPower;
varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  vec3 viewDir = normalize(-vViewPos);
  float fresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), uPower);
  gl_FragColor = vec4(uColor, fresnel * uIntensity);
}
`;

export default function Atmosphere({ radius, color = '#4488ff', intensity = 0.7, power = 3.0, scale = 1.15 }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uIntensity: { value: intensity },
          uPower: { value: power },
        },
        vertexShader: atmosphereVertex,
        fragmentShader: atmosphereFragment,
        transparent: true,
        side: THREE.BackSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [color, intensity, power],
  );

  return (
    <mesh material={material} scale={scale}>
      <sphereGeometry args={[radius, 48, 48]} />
    </mesh>
  );
}
