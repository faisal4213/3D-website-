/**
 * HeroScene.jsx
 * Three.js canvas scene content — lives inside <Canvas>.
 * Kept separate from Hero3D.jsx so R3F hooks (useThree, useFrame)
 * are always called within a valid Canvas context.
 */

import { useRef } from 'react';
import { PerspectiveCamera } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import ParticleSphere from './ParticleSphere';
import { EffectComposer, Bloom } from '@react-three/postprocessing'

export default function HeroScene({ mouse, particleCount }) {
  const cameraRef = useRef();

  // Camera gently drifts opposite to mouse — creates subtle depth parallax
  useFrame(() => {
    if (!cameraRef.current || !mouse?.current) return;
    cameraRef.current.position.x += (mouse.current[0] * 0.4 - cameraRef.current.position.x) * 0.03;
    cameraRef.current.position.y += (mouse.current[1] * 0.25 - cameraRef.current.position.y) * 0.03;
    cameraRef.current.lookAt(0, 0, 0);
  });

  return (
    <>
      {/* Manual camera so we can animate its position in useFrame */}
      <PerspectiveCamera ref={cameraRef} makeDefault fov={60} position={[0, 0, 5.5]} near={0.1} far={100} />

      {/* Ambient fill — very dim so particles are the primary light source visually */}
      <ambientLight intensity={0.05} />

      <ParticleSphere particleCount={particleCount} mouse={mouse} />
    </>
  );
}
<EffectComposer>
  <Bloom
    intensity={1.2}
    luminanceThreshold={0}
    luminanceSmoothing={0.9}
  />
</EffectComposer>