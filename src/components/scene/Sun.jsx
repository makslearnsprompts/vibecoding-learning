import { useRef, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { SUN_RADIUS } from '../../utils/constants';

const sunVertexShader = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const sunFragmentShader = /* glsl */ `
uniform float uTime;
uniform sampler2D uTexture;
varying vec2 vUv;
varying vec3 vNormal;

void main() {
  vec2 uv = vUv;
  uv.x += uTime * 0.005;

  vec3 baseColor = texture2D(uTexture, uv).rgb;

  vec3 yellow = vec3(1.0, 0.92, 0.4);
  vec3 orange = vec3(1.0, 0.55, 0.1);

  float t = sin(uTime * 0.3 + uv.x * 6.0) * 0.5 + 0.5;
  vec3 color = mix(orange, yellow, t);
  color = mix(color, baseColor * 1.5, 0.4);
  color *= 1.2;

  gl_FragColor = vec4(color, 1.0);
}
`;

const coronaVertexShader = /* glsl */ `
varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vViewPos = (modelViewMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const coronaFragmentShader = /* glsl */ `
uniform float uTime;
varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  vec3 viewDir = normalize(-vViewPos);
  float fresnel = pow(1.0 - dot(viewDir, vNormal), 3.0);
  float pulse = 0.9 + sin(uTime * 0.5) * 0.1;
  vec3 color = mix(vec3(1.0, 0.4, 0.0), vec3(1.0, 0.8, 0.2), fresnel);
  gl_FragColor = vec4(color * 0.8, fresnel * 0.3 * pulse);
}
`;

export default function Sun() {
  const meshRef = useRef();
  const coronaRef = useRef();
  const lightRef = useRef();

  const sunTexture = useLoader(THREE.TextureLoader, '/textures/2k_sun.jpg');

  const sunMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uTexture: { value: sunTexture },
        },
        vertexShader: sunVertexShader,
        fragmentShader: sunFragmentShader,
        toneMapped: false,
      }),
    [sunTexture],
  );

  const coronaMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: coronaVertexShader,
        fragmentShader: coronaFragmentShader,
        transparent: true,
        side: THREE.BackSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    sunMaterial.uniforms.uTime.value = t;
    coronaMaterial.uniforms.uTime.value = t;

    if (meshRef.current) meshRef.current.rotation.y = t * 0.01;
    if (lightRef.current) lightRef.current.intensity = 80 + Math.sin(t * 0.5) * 10;
  });

  return (
    <group>
      <pointLight
        ref={lightRef}
        position={[0, 0, 0]}
        intensity={80}
        color="#fff5e0"
        decay={2}
      />
      <pointLight position={[0, 0, 0]} intensity={15} color="#ff8800" decay={2} />

      <mesh ref={meshRef} material={sunMaterial}>
        <sphereGeometry args={[SUN_RADIUS, 32, 32]} />
      </mesh>

      <mesh ref={coronaRef} material={coronaMaterial} scale={1.35}>
        <sphereGeometry args={[SUN_RADIUS, 32, 32]} />
      </mesh>

      <mesh scale={1.6}>
        <sphereGeometry args={[SUN_RADIUS, 16, 16]} />
        <meshBasicMaterial
          color="#ff6600"
          transparent
          opacity={0.02}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <mesh scale={2.2}>
        <sphereGeometry args={[SUN_RADIUS, 16, 16]} />
        <meshBasicMaterial
          color="#ff4400"
          transparent
          opacity={0.008}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
