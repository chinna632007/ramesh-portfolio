import { Calendar, GraduationCap } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Reveal from './Reveal';

export default function Education() {
  const { data } = usePortfolio();
  const educationList = data.education || [];

  return (
    <section id="education" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">05 / Education</span>
            <h2 className="section-title">Academic Background</h2>
            <p className="section-subtitle">
              Strong academic foundation in Computer Engineering and secondary education.
            </p>
          </div>
        </Reveal>

        <div className="timeline">
          {educationList.map((edu, idx) => (
            <Reveal key={edu.id} delay={idx * 0.08}>
              <article className="card card-interactive timeline-item">
                <span className="timeline-dot" aria-hidden="true" />
                <div className="timeline-head">
                  <div>
                    <h3 className="timeline-title">{edu.degree}</h3>
                    <p className="timeline-org">
                      <GraduationCap
                        size={16}
                        style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }}
                      />
                      {edu.institution}
                    </p>
                  </div>

                  {edu.statusOrYear && (
                    <span className="badge badge-accent">
                      <Calendar size={13} />
                      <span>{edu.statusOrYear}</span>
                    </span>
                  )}
                </div>

                {(edu.summaryScore || (edu.details && edu.details.length > 0)) && (
                  <div className="marks-grid">
                    {edu.summaryScore && (
                      <div className="mark-pill">
                        <span className="mark-label">Percentage</span>
                        <span className="mark-value">{edu.summaryScore}</span>
                      </div>
                    )}
                    {(edu.details || []).map((metric, mIdx) => (
                      <div key={mIdx} className="mark-pill">
                        <span className="mark-label">{metric.label}</span>
                        <span className="mark-value">{metric.value}</span>
                      </div>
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
