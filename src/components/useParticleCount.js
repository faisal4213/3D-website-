/**
 * useParticleCount.js
 * Returns an appropriate particle count based on device capability.
 *
 * Strategy:
 * - Mobile (< 768px): 3,000 — reduces GPU fill rate load
 * - Tablet (768–1024px): 5,500
 * - Desktop: 8,000
 *
 * We use window.innerWidth at mount time rather than a ResizeObserver
 * because particle count only needs to be set once. A full remount
 * on resize is acceptable and rare — not worth the complexity of
 * dynamic resize handling for a 3D scene.
 */

import { useState, useEffect } from 'react';

function getParticleCount() {
  const w = window.innerWidth;
  if (w < 768) return 3000;
  if (w < 1024) return 5500;
  return 8000;
}

export default function useParticleCount() {
  const [count, setCount] = useState(getParticleCount);

  useEffect(() => {
    // Only update if user rotates device or drastically resizes
    let timeout;
    const handleResize = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => setCount(getParticleCount()), 300);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timeout);
    };
  }, []);

  return count;
}