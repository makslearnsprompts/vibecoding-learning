import { useRef, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store';
import { SUN_RADIUS } from '../../utils/constants';

const sunVertexShader = /* glsl */ `
varying vec2 vUv;
varying vec3 vPos;

void main() {
  vUv = uv;
  vPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const sunFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uBrightness;
uniform sampler2D uTexture;
varying vec2 vUv;
varying vec3 vPos;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm(vec3 p) {
  float val = 0.0;
  float amp = 0.5;
  float freq = 1.0;
  for (int i = 0; i < 6; i++) {
    val += amp * snoise(p * freq);
    amp *= 0.5;
    freq *= 2.0;
  }
  return val;
}

void main() {
  vec3 pos = normalize(vPos) * 2.0;
  float t = uTime * 0.04;

  float n1 = fbm(pos + vec3(t, t * 0.7, t * 0.3));
  float n2 = fbm(pos * 3.0 + vec3(t * 1.3, -t * 0.5, t * 0.8));
  float n3 = fbm(pos * 0.5 + vec3(-t * 0.2, t * 0.4, -t * 0.6));
  float turb = abs(n1) + 0.5 * abs(n2) + 0.25 * abs(n3);

  vec3 baseColor = texture2D(uTexture, vUv).rgb;

  vec3 yellow = vec3(1.0, 0.92, 0.4);
  vec3 orange = vec3(1.0, 0.55, 0.1);
  vec3 deepRed = vec3(0.85, 0.15, 0.02);
  vec3 white = vec3(1.0, 0.97, 0.9);

  vec3 color = mix(orange, yellow, turb);
  color = mix(color, deepRed, smoothstep(0.3, 0.75, n1));
  color = mix(color, white, smoothstep(0.55, 1.0, turb) * 0.35);
  color = mix(color, baseColor * 1.5, 0.3);
  color *= 1.0;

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
uniform float uBrightness;
varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  vec3 viewDir = normalize(-vViewPos);
  float fresnel = pow(1.0 - dot(viewDir, vNormal), 3.0);
  float pulse = 0.9 + sin(uTime * 0.5) * 0.1;
  vec3 color = mix(vec3(1.0, 0.4, 0.0), vec3(1.0, 0.8, 0.2), fresnel);
  gl_FragColor = vec4(color * 0.8, fresnel * 0.25 * pulse);
}
`;

export default function Sun() {
  const meshRef = useRef();
  const coronaRef = useRef();
  const lightRef = useRef();
  const glow1Ref = useRef();
  const glow2Ref = useRef();
  const selectedPlanet = useStore((s) => s.selectedPlanet);
  const brightnessRef = useRef(1);

  const sunTexture = useLoader(THREE.TextureLoader, '/textures/2k_sun.jpg');

  const sunMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uBrightness: { value: 1 },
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
        uniforms: {
          uTime: { value: 0 },
          uBrightness: { value: 1 },
        },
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
    const target = selectedPlanet ? 0.15 : 1;
    brightnessRef.current += (target - brightnessRef.current) * 0.04;

    sunMaterial.uniforms.uTime.value = t;
    sunMaterial.uniforms.uBrightness.value = brightnessRef.current;
    coronaMaterial.uniforms.uTime.value = t;
    coronaMaterial.uniforms.uBrightness.value = brightnessRef.current;

    if (meshRef.current) meshRef.current.rotation.y = t * 0.01;
    if (lightRef.current) lightRef.current.intensity = 80 + Math.sin(t * 0.5) * 5;
  });

  return (
    <group>
      <pointLight
        ref={lightRef}
        position={[0, 0, 0]}
        intensity={80}
        color="#fff5e0"
        decay={1.2}
      />
      <pointLight position={[0, 0, 0]} intensity={25} color="#ff8800" decay={1.2} />

      <mesh ref={meshRef} material={sunMaterial}>
        <sphereGeometry args={[SUN_RADIUS, 64, 64]} />
      </mesh>

      <mesh ref={coronaRef} material={coronaMaterial} scale={1.18}>
        <sphereGeometry args={[SUN_RADIUS, 64, 64]} />
      </mesh>

      <mesh ref={glow1Ref} scale={1.35}>
        <sphereGeometry args={[SUN_RADIUS, 32, 32]} />
        <meshBasicMaterial
          color="#ff6600"
          transparent
          opacity={0.015}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={glow2Ref} scale={1.6}>
        <sphereGeometry args={[SUN_RADIUS, 32, 32]} />
        <meshBasicMaterial
          color="#ff4400"
          transparent
          opacity={0.006}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
