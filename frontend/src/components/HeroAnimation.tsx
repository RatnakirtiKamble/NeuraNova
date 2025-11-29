import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree, extend } from '@react-three/fiber';
import * as THREE from 'three';
import { shaderMaterial } from '@react-three/drei';

// --- GLSL Shader Code (Tuned for a sparse, symmetrical, and interactive nebula) ---
const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;
  uniform vec3 u_color1;
  uniform vec3 u_color2;

  varying vec2 vUv;

  float random (vec2 st) { return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123); }

  float noise (vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));
    vec2 u = f*f*(3.0-2.0*f);
    return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  float fbm(vec2 st) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) { // Reduced layers for a sparser feel
        value += amplitude * noise(st);
        st *= 2.0;
        amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    // ## FIX 1: SYMMETRICAL LIGHTING & SPARSENESS ##
    // Center coordinates to [-0.5, 0.5] and correct aspect ratio
    vec2 p = (vUv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0);

    // Mouse interaction is now a symmetrical "push" that displaces the noise field
    float mouse_dist = distance(p, u_mouse * vec2(u_resolution.x / u_resolution.y, 1.0));
    vec2 displacement = normalize(p - u_mouse) * smoothstep(0.5, 0.0, mouse_dist) * 0.1;
    
    // Animate noise over time with a slower, more ethereal motion
    vec2 motion = vec2(u_time * 0.02);
    
    // Use fewer layers and a lower scale for a sparser, less dense nebula
    float n = fbm(p * 1.5 + motion + displacement);
    
    // Create a very soft radial gradient from the center to ensure the effect is symmetrical
    float vignette = 1.0 - smoothstep(0.4, 1.0, length(p));
    n *= vignette;
    
    // Final color with a lower alpha for a more transparent, "dusty" feel
    vec3 color = mix(u_color1, u_color2, n);
    gl_FragColor = vec4(color, n * 0.7); // Reduced alpha for less density
  }
`;

// --- React Component Code ---

const SpaceDustMaterial = shaderMaterial(
  {
    u_time: 0,
    u_resolution: new THREE.Vector2(),
    u_mouse: new THREE.Vector2(),
    u_color1: new THREE.Color('#4B0082'), // Indigo
    u_color2: new THREE.Color('#8A2BE2'), // BlueViolet
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  },
  vertexShader,
  fragmentShader
);

extend({ SpaceDustMaterial });

const NebulaPlane = () => {
  const materialRef = useRef<any>(null!);
  const { size, viewport } = useThree();

  useFrame(({ clock, mouse }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.u_time.value = clock.getElapsedTime();
      // Smoothly interpolate the mouse position for a fluid-like drag effect
      materialRef.current.uniforms.u_mouse.value.lerp(mouse, 0.05);
    }
  });

  return (
    <mesh scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[1, 1]} />
      {/* @ts-ignore */}
      <spaceDustMaterial ref={materialRef} u_resolution={new THREE.Vector2(size.width * viewport.dpr, size.height * viewport.dpr)} />
    </mesh>
  );
};

// ## INFINITE WRAPPING STARS WITH CAMERA PANNING ##
const Stars = () => {
  const pointsRef = useRef<THREE.Points>(null!);
  const { camera } = useThree();
  
  const positions = useMemo(() => {
    const p = new Float32Array(5000 * 3);
    
    for (let i = 0; i < 5000; i++) {
      // Random position in a cube - same as original
      p[i * 3] = (Math.random() - 0.5) * 100;
      p[i * 3 + 1] = (Math.random() - 0.5) * 100;
     p[i * 3 + 2] = -2 - Math.random() * 80;
    }
    
    return p;
  }, []);

  useFrame(({ clock }) => {
    if (pointsRef.current) {
      // Slow, continuous rotation for the camera pan effect
      pointsRef.current.rotation.y = clock.getElapsedTime() * 0.01;
      pointsRef.current.rotation.x = clock.getElapsedTime() * 0.005;
      pointsRef.current.rotation.z = clock.getElapsedTime() * 0.002;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
      </bufferGeometry>
      {/* Increased size and opacity for brighter stars */}
      <pointsMaterial size={0.12} color="#ffffff" transparent opacity={0.9} sizeAttenuation={true} />
    </points>
  );
};


const HeroAnimation: React.FC = () => {
  return (
    <div className="fixed top-0 left-0 w-full h-screen z-0 bg-black">
      <Canvas camera={{ position: [0, 0, 10], fov: 75 }}>
        <NebulaPlane />
        <Stars />
      </Canvas>
    </div>
  );
};

export default HeroAnimation;