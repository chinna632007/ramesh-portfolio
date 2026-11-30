import { Briefcase, Code2, GraduationCap, MapPin, Plus, Trash2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Reveal from './Reveal';

export default function About() {
  const { data, isEditMode, previewMode, updatePortfolioData } = usePortfolio();
  const { profile } = data;
  const isEditing = isEditMode && !previewMode;

  const facts = [
    {
      icon: GraduationCap,
      label: 'Education',
      value: profile.educationSummary || 'Diploma in Computer Engineering · Andhra Polytechnic, Kakinada',
    },
    {
      icon: Briefcase,
      label: 'Internship',
      value: 'Student Intern · National Informatics Centre (NIC) — 6 Months',
    },
    {
      icon: Code2,
      label: 'Primary Focus',
      value: 'Web Development (React.js, Node.js, Express.js, MongoDB, MySQL)',
    },
    {
      icon: MapPin,
      label: 'Location',
      value: profile.location || 'Jami, Vizianagaram, Andhra Pradesh, India',
    },
  ];

  const handleParagraphChange = (index, text) => {
    const updated = [...(profile.aboutParagraphs || [])];
    updated[index] = text;
    updatePortfolioData((prev) => ({
      ...prev,
      profile: { ...prev.profile, aboutParagraphs: updated },
    }));
  };

  const handleAddParagraph = () => {
    updatePortfolioData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        aboutParagraphs: [...(prev.profile.aboutParagraphs || []), 'New paragraph about my background and skills.'],
      },
    }));
  };

  const handleRemoveParagraph = (index) => {
    const updated = (profile.aboutParagraphs || []).filter((_, i) => i !== index);
    updatePortfolioData((prev) => ({
      ...prev,
      profile: { ...prev.profile, aboutParagraphs: updated },
    }));
  };

  return (
    <section id="about" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">01 / About Me</span>
            <h2 className="section-title">Building Practical, Maintainable Web Software</h2>
            <p className="section-subtitle">
              Interested in web application development, practical problem-solving, and continued learning.
            </p>
          </div>
        </Reveal>

        <div className="about-grid">
          <Reveal delay={0.05}>
            <div className={`card about-body ${isEditing ? 'editing-card' : ''}`}>
              {isEditing ? (
                <div>
                  <div className="inline-field-label" style={{ marginBottom: 8 }}>
                    About Me Paragraphs:
                  </div>
                  {(profile.aboutParagraphs || []).map((paragraph, index) => (
                    <div key={index} className="inline-paragraph-item">
                      <textarea
                        className="inline-textarea"
                        rows={3}
                        value={paragraph}
                        onChange={(e) => handleParagraphChange(index, e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveParagraph(index)}
                        className="btn-item-delete"
                        title="Delete paragraph"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddParagraph}
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 8 }}
                  >
                    <Plus size={14} />
                    <span>Add Paragraph</span>
                  </button>

                  <div style={{ marginTop: 18 }}>
                    <div className="inline-field-label">Career Objective:</div>
                    <textarea
                      className="inline-textarea"
                      rows={3}
                      value={profile.careerObjective || ''}
                      onChange={(e) =>
                        updatePortfolioData((prev) => ({
                          ...prev,
                          profile: { ...prev.profile, careerObjective: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
              ) : (
                <>
                  {(profile.aboutParagraphs || []).map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}

                  {profile.careerObjective && (
                    <div className="objective-box">
                      <div className="objective-label">Career Objective</div>
                      <p className="objective-text">{profile.careerObjective}</p>
                    </div>
                  )}
                </>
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
