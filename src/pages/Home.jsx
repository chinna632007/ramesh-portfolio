import { useState, useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Skills from '../components/Skills';
import Projects from '../components/Projects';
import Experience from '../components/Experience';
import Education from '../components/Education';
import Certifications from '../components/Certifications';
import PersonalDetails from '../components/PersonalDetails';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import ScrollProgressBar from '../components/ScrollProgressBar';
import ParticleBackground from '../components/ParticleBackground';
import CustomizerPanel from '../components/CustomizerPanel';
import LiveEditorBar from '../components/LiveEditorBar';
import LoginModal from '../components/LoginModal';

export default function Home() {
  const { data } = usePortfolio();
  const vis = data?.settings?.sectionVisibility || {};

  const [particlesEnabled, setParticlesEnabled] = useState(() => {
    try {
      const stored = localStorage.getItem('ramesh_particles_enabled');
      if (stored !== null) return stored === 'true';
      return data?.settings?.enableParticles !== false;
    } catch {
      return true;
    }
  });

  const handleParticleToggle = (enabled) => {
    setParticlesEnabled(enabled);
    try {
      localStorage.setItem('ramesh_particles_enabled', String(enabled));
    } catch {
      // ignore
    }
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Top viewport scroll progress indicator */}
      <ScrollProgressBar />

      {/* Ambient background glows */}
      <div className="ambient-bg" aria-hidden="true">
        <div className="ambient-grid" />
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
      </div>

      {/* Interactive 2D floating constellation canvas */}
      <ParticleBackground enabled={particlesEnabled} />

      {/* Floating live editor toolbar when edit mode active */}
      <LiveEditorBar />

      <div className="page-shell">
        <Navbar />
        <main id="main-content">
          <Hero />
          {vis.about !== false && <About />}
          {vis.skills !== false && <Skills />}
          {vis.projects !== false && <Projects />}
          {vis.experience !== false && <Experience />}
          {vis.education !== false && <Education />}
          {vis.certifications !== false && <Certifications />}
          {vis.personalDetails !== false && <PersonalDetails />}
          {vis.contact !== false && <Contact />}
        </main>
        <Footer />
      </div>

      {/* Floating Theme & Motion Customizer */}
      <CustomizerPanel
        particlesEnabled={particlesEnabled}
        onParticleToggle={handleParticleToggle}
      />

      {/* Owner verification and login modal */}
      <LoginModal />
    </>
  );
}
