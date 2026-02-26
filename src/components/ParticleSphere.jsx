/**
 * ParticleSphere.jsx — CINEMATIC SHADER VERSION
 * - Additive blending
 * - Soft circular glow particles
 * - Mouse distortion field
 * - Subtle breathing animation
 * - Bloom-ready
 */

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function generateFibonacciSphere(count, radius) {
  const positions = new Float32Array(count * 3)
  const phi = Math.PI * (3 - Math.sqrt(5))

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2
    const radiusAtY = Math.sqrt(1 - y * y)
    const theta = phi * i

    const x = Math.cos(theta) * radiusAtY
    const z = Math.sin(theta) * radiusAtY

    positions[i * 3]     = x * radius
    positions[i * 3 + 1] = y * radius
    positions[i * 3 + 2] = z * radius
  }

  return positions
}

export default function ParticleSphere({
  particleCount = 7000,
  radius = 2.2,
  mouse
}) {
  const pointsRef = useRef()
  const materialRef = useRef()

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const positions = generateFibonacciSphere(particleCount, radius)
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [particleCount, radius])

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) }
  }), [])

  useFrame((state, delta) => {
    if (!pointsRef.current) return

    // Constant slow rotation
    pointsRef.current.rotation.y += delta * 0.1

    // Update shader uniforms
    uniforms.uTime.value += delta

    if (mouse?.current) {
      uniforms.uMouse.value.set(mouse.current[0], mouse.current[1])
    }
  })

  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={`
          uniform float uTime;
          uniform vec2 uMouse;

          varying float vDist;

          void main() {
            vec3 pos = position;

            // subtle breathing animation
            float breathe = sin(uTime * 0.8) * 0.05;
            pos += normalize(pos) * breathe;

            // mouse distortion field
            float mouseStrength = 0.4;
            float distToMouse = distance(uMouse, pos.xy * 0.25);
            float influence = smoothstep(0.6, 0.0, distToMouse);
            pos.xy += normalize(pos.xy) * influence * mouseStrength;

            vDist = length(pos);

            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);

            
            gl_PointSize = 9.0 * (1.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={`
          varying float vDist;

          void main() {
            float dist = length(gl_PointCoord - vec2(0.5));
            float alpha = smoothstep(0.5, 0.15, dist);

            // soft blue glow gradient
            vec3 color = vec3(0.0, 0.8, 1.5);
            gl_FragColor = vec4(color, alpha * 1.4);
          }
        `}
      />
    </points>
  )
}