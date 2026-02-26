/**
 * App.jsx
 * Root application shell.
 * Hero3D is the only section for Phase 1.
 * Future sections (About, Work, Contact) slot in below as siblings.
 */

import Hero3D from './components/Hero3D';

export default function App() {
  return (
    <main style={{ background: '#0A0A0A', minHeight: '100vh' }}>
      <Hero3D />
      {/* Phase 2+: <AboutSection />, <WorkGrid />, <ContactFooter /> */}
    </main>
  );
}