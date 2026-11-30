import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Calendar, GraduationCap, MapPin } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Reveal from './Reveal';

export default function Education() {
  const { data } = usePortfolio();
  const educationList = (data.education || []).filter((item) => item.published !== false);

  return (
    <section id="education" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">05 / Education</span>
            <h2 className="section-title">Academic Background</h2>
            <p className="section-subtitle">
              Verified academic foundation in Computer Engineering and secondary education.
            </p>
          </div>
        </Reveal>

        {/* Equal 2-Column Balanced Education Grid */}
        <div className="education-grid-equal">
          {educationList.map((edu, idx) => (
            <Reveal key={edu.id} delay={idx * 0.08}>
              <motion.article
                className="card card-interactive education-card-equal"
                whileHover={{ y: -6, scale: 1.012 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              >
                <div className="edu-card-top">
                  <div className="edu-icon-box" aria-hidden="true">
                    <GraduationCap size={22} color="var(--accent-light)" />
                  </div>
                  {edu.statusOrYear && (
                    <span className="badge badge-accent">
                      <Calendar size={13} />
                      <span>{edu.statusOrYear}</span>
                    </span>
                  )}
                </div>

                <div className="edu-content-body">
                  <h3 className="edu-degree-title">{edu.degree}</h3>
                  <p className="edu-institution-name">
                    <MapPin size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                    {edu.institution}
                  </p>

                  {/* Symmetrical Score Pills */}
                  {(edu.summaryScore || (edu.details && edu.details.length > 0)) && (
                    <div className="marks-grid-equal">
                      {edu.summaryScore && (
                        <div className="mark-pill-equal">
                          <span className="mark-label">Overall Percentage</span>
                          <span className="mark-value-highlight">{edu.summaryScore}</span>
                        </div>
                      )}
                      {(edu.details || []).map((metric, mIdx) => (
                        <div key={mIdx} className="mark-pill-equal">
                          <span className="mark-label">{metric.label}</span>
                          <span className="mark-value-highlight">{metric.value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
