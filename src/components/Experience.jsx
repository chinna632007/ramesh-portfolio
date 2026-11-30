import { Briefcase, Clock } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Reveal from './Reveal';

export default function Experience() {
  const { data } = usePortfolio();
  const experiences = data.experience || [];

  return (
    <section id="experience" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">04 / Internship Experience</span>
            <h2 className="section-title">Practical Industry Exposure</h2>
            <p className="section-subtitle">
              Hands-on web development experience applying full-stack technologies in a real organizational environment.
            </p>
          </div>
        </Reveal>

        <div className="timeline">
          {experiences.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.08}>
              <article className="card card-interactive timeline-item">
                <span className="timeline-dot" aria-hidden="true" />
                <div className="timeline-head">
                  <div>
                    <h3 className="timeline-title">{item.organization}</h3>
                    <p className="timeline-org">
                      <Briefcase
                        size={15}
                        style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }}
                      />
                      {item.position}
                    </p>
                  </div>
                  {item.duration && (
                    <span className="badge badge-accent">
                      <Clock size={13} />
                      <span>{item.duration}</span>
                    </span>
                  )}
                </div>

                {item.highlights?.length > 0 && (
                  <ul className="project-highlights" style={{ marginBottom: 16 }}>
                    {item.highlights.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                )}

                {item.technologies?.length > 0 && (
                  <div className="tech-tags">
                    {item.technologies.map((tech) => (
                      <span key={tech} className="tech-tag">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
