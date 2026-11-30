import { Briefcase, Code2, GraduationCap, MapPin } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Reveal from './Reveal';

export default function About() {
  const { data } = usePortfolio();
  const { profile } = data;

  const facts = [
    {
      icon: GraduationCap,
      label: 'Education',
      value: 'Diploma in Computer Engineering · Andhra Polytechnic, Kakinada',
    },
    {
      icon: Briefcase,
      label: 'Internship',
      value: 'Student Intern · National Informatics Centre (NIC) — 6 Months',
    },
    {
      icon: Code2,
      label: 'Primary Focus',
      value: 'Full-Stack Web Applications (React.js, Node.js, Express.js, MongoDB, MySQL)',
    },
    {
      icon: MapPin,
      label: 'Location',
      value: profile.location || 'Jami, Vizianagaram, Andhra Pradesh, India',
    },
  ];

  return (
    <section id="about" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">01 / About Me</span>
            <h2 className="section-title">Building Practical, Maintainable Web Software</h2>
            <p className="section-subtitle">
              Focused on full-stack engineering fundamentals, real-world problem solving, and continuous learning.
            </p>
          </div>
        </Reveal>

        <div className="about-grid">
          <Reveal delay={0.05}>
            <div className="card about-body">
              {profile.aboutParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}

              {profile.careerObjective && (
                <div className="objective-box">
                  <div className="objective-label">Career Objective</div>
                  <p className="objective-text">{profile.careerObjective}</p>
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="about-facts">
              {facts.map((fact) => {
                const Icon = fact.icon;
                return (
                  <div key={fact.label} className="card card-interactive fact-card">
                    <div className="fact-icon" aria-hidden="true">
                      <Icon size={20} />
                    </div>
                    <div>
                      <div className="fact-label">{fact.label}</div>
                      <div className="fact-value">{fact.value}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
