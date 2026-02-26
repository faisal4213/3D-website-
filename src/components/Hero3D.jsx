/**
 * Hero3D.jsx
 * Full-screen hero section. Composes:
 *  - R3F <Canvas> with HeroScene (3D layer)
 *  - DOM overlay: headline, subheading, CTA (HTML layer on top)
 *  - Global mouse tracking via a ref (no state = no re-renders)
 *  - Responsive particle count via useMediaQuery hook
 *
 * Architecture decision:
 * Mouse position is stored in a ref (not useState) so mouse movement
 * never triggers React re-renders. The animation loop reads the ref
 * directly each frame — zero overhead.
 */

import { useRef, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import HeroScene from './HeroScene';
import useParticleCount from './useParticleCount';

export default function Hero3D() {
  // Ref-based mouse tracking — avoids re-renders on every mousemove
  const mouse = useRef([0, 0]);
  const particleCount = useParticleCount();

  const handleMouseMove = useCallback((e) => {
    // Normalize to [-1, 1] range
    mouse.current = [
      (e.clientX / window.innerWidth) * 2 - 1,
      -((e.clientY / window.innerHeight) * 2 - 1),
    ];
  }, []);

  // Touch support — map first touch to mouse coords
  const handleTouchMove = useCallback((e) => {
    if (!e.touches[0]) return;
    mouse.current = [
      (e.touches[0].clientX / window.innerWidth) * 2 - 1,
      -((e.touches[0].clientY / window.innerHeight) * 2 - 1),
    ];
  }, []);

  // Reset on leave for a clean return-to-center drift
  const handleMouseLeave = useCallback(() => {
    mouse.current = [0, 0];
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [handleMouseMove, handleTouchMove, handleMouseLeave]);

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ height: '100svh', background: '#0A0A0A' }} // svh = safe viewport height (mobile)
      aria-label="Hero section"
    >
      {/* ── 3D Canvas Layer ── */}
      <Canvas
        className="absolute inset-0"
        gl={{
          antialias: false,       // Off for perf — particles don't need it
          alpha: false,
          powerPreference: 'high-performance',
          stencil: false,
          depth: false,           // No depth buffer needed for transparent points
        }}
        dpr={Math.min(window.devicePixelRatio, 1.5)} // Cap DPR — huge perf win on retina
        frameloop="always"
        style={{ background: '#0A0A0A' }}
      >
        <HeroScene mouse={mouse} particleCount={particleCount} />
      </Canvas>

      {/* ── DOM Overlay ── */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
        <div className="text-center px-6 max-w-4xl mx-auto">

          {/* Eyebrow label */}
          <p
            className="text-xs font-mono tracking-[0.4em] uppercase mb-6 pointer-events-none select-none"
            style={{ color: '#4fc3f7', opacity: 0.7 }}
          >
            Creative Studio — Est. 2024
          </p>

          {/* Primary heading */}
          <h1
            className="font-bold leading-none tracking-tight text-white mb-5 select-none"
            style={{
              fontSize: 'clamp(2.8rem, 8vw, 7rem)',
              fontFamily: '"Syne", "DM Sans", sans-serif',
              textShadow: '0 0 80px rgba(79,195,247,0.15)',
            }}
          >
            We Build
            <br />
            <span style={{
              background: 'linear-gradient(135deg, #4fc3f7 0%, #e0f7fa 50%, #00897b 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              Digital Worlds
            </span>
          </h1>

          {/* Subheading */}
          <p
            className="text-base md:text-lg leading-relaxed mb-10 max-w-xl mx-auto select-none"
            style={{
              color: 'rgba(255,255,255,0.45)',
              fontFamily: '"DM Sans", sans-serif',
              fontWeight: 300,
            }}
          >
            Immersive experiences at the intersection of design,
            technology, and human connection.
          </p>

          {/* CTA Button — pointer-events re-enabled */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pointer-events-auto">
            <button
              className="relative group px-8 py-4 text-sm font-semibold tracking-widest uppercase overflow-hidden rounded-full transition-all duration-300"
              style={{
                fontFamily: '"DM Sans", sans-serif',
                background: 'transparent',
                border: '1px solid rgba(79,195,247,0.4)',
                color: '#e0f7fa',
                letterSpacing: '0.2em',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(79,195,247,0.1)';
                e.currentTarget.style.borderColor = 'rgba(79,195,247,0.9)';
                e.currentTarget.style.boxShadow = '0 0 30px rgba(79,195,247,0.2), inset 0 0 30px rgba(79,195,247,0.05)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.borderColor = 'rgba(79,195,247,0.4)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              aria-label="Start your project"
            >
              Start a Project
            </button>

            <button
              className="px-8 py-4 text-sm font-semibold tracking-widest uppercase transition-all duration-300"
              style={{
                fontFamily: '"DM Sans", sans-serif',
                background: 'none',
                border: 'none',
                color: 'rgba(255,255,255,0.3)',
                letterSpacing: '0.2em',
                cursor: 'pointer',
              }}
              onMouseEnter={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.8)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; }}
              aria-label="View our work"
            >
              Our Work ↗
            </button>
          </div>
        </div>
      </div>

      {/* Subtle vignette overlay for depth */}
      <div
        className="absolute inset-0 pointer-events-none z-[5]"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(10,10,10,0.7) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Scroll indicator */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none z-10"
        style={{ opacity: 0.3 }}
        aria-hidden="true"
      >
        <span className="text-white text-xs tracking-[0.3em] uppercase font-mono">Scroll</span>
        <div
          className="w-px bg-white"
          style={{
            height: '40px',
            animation: 'scrollPulse 2s ease-in-out infinite',
            transformOrigin: 'top',
          }}
        />
      </div>

      {/* Keyframe for scroll indicator */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;600&display=swap');
        @keyframes scrollPulse {
          0%, 100% { opacity: 0.2; transform: scaleY(0.6); }
          50% { opacity: 1; transform: scaleY(1); }
        }
      `}</style>
    </section>
  );
}