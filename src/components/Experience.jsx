import { motion } from 'framer-motion';
import { Briefcase, Building2, CheckCircle2, Clock } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Reveal from './Reveal';

export default function Experience() {
  const { data } = usePortfolio();
  const experiences = (data.experience || []).filter((item) => item.published !== false);

  return (
    <section id="experience" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">04 / Internship Experience</span>
            <h2 className="section-title">Practical Industry Exposure</h2>
            <p className="section-subtitle">
              Practical exposure to website and web application development during a six-month NIC internship.
            </p>
          </div>
        </Reveal>

        <div className="experience-container">
          {experiences.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.08}>
              <motion.article
                className="card card-interactive experience-card-featured"
                whileHover={{ y: -6, scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              >
                <div className="exp-card-header">
                  <div className="exp-org-wrap">
                    <div className="exp-icon-box" aria-hidden="true">
                      <Building2 size={24} color="var(--accent-light)" />
                    </div>
                    <div>
                      <h3 className="exp-org-title">{item.organization}</h3>
                      <p className="exp-pos-title">
                        <Briefcase size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                        {item.position}
                      </p>
                    </div>
                  </div>

                  {item.duration && (
                    <span className="badge badge-accent exp-duration-badge">
                      <Clock size={13} />
                      <span>{item.duration}</span>
                    </span>
                  )}
                </div>

                {item.highlights?.length > 0 && (
                  <div className="exp-highlights-list">
                    {item.highlights.map((bullet, bIdx) => (
                      <div key={bIdx} className="exp-highlight-item">
                        <CheckCircle2 size={16} color="var(--accent-light)" style={{ flexShrink: 0, marginTop: 3 }} />
                        <span>{bullet}</span>
                      </div>
                    ))}
                  </div>
                )}

                {item.technologies?.length > 0 && (
                  <div className="exp-tech-row">
                    <span className="exp-tech-label">Applied Technologies:</span>
                    <div className="tech-tags">
                      {item.technologies.map((tech) => (
                        <span key={tech} className="tech-tag">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
