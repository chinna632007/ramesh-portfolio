import { usePortfolio } from '../context/PortfolioContext';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Skills from '../components/Skills';
import Projects from '../components/Projects';
import Experience from '../components/Experience';
import Education from '../components/Education';
import Certifications from '../components/Certifications';
import Resume from '../components/Resume';
import Contact from '../components/Contact';
import Footer from '../components/Footer';

export default function Home() {
  const { data } = usePortfolio();
  const vis = data?.settings?.sectionVisibility || {};

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="ambient-bg" aria-hidden="true">
        <div className="ambient-grid" />
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
      </div>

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
          {vis.resume !== false && <Resume />}
          {vis.contact !== false && <Contact />}
        </main>
        <Footer />
      </div>
    </>
  );
}
