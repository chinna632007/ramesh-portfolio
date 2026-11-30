import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Info,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { formatFileSize } from '../services/imageUtils';
import Reveal from './Reveal';

export default function Resume() {
  const { resumeInfo, showToast } = usePortfolio();
  const [showInlinePreview, setShowInlinePreview] = useState(false);

  const handleDownload = () => {
    if (!resumeInfo.available || !resumeInfo.url) return;
    const link = document.createElement('a');
    link.href = resumeInfo.url;
    link.download = resumeInfo.fileName || 'Dasari_Ramesh_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Resume PDF download started.', 'success');
  };

  return (
    <section id="resume" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">07 / Resume</span>
            <h2 className="section-title">Resume &amp; ATS Readiness</h2>
            <p className="section-subtitle">
              View or download the latest configured PDF resume, alongside transparent notes on ATS-friendly formatting.
            </p>
          </div>
        </Reveal>

        <div className="resume-grid">
          <Reveal delay={0.05}>
            <div className="card resume-card">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="fact-icon" aria-hidden="true">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3
                      style={{
                        margin: 0,
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.15rem',
                      }}
                    >
                      Curriculum Vitae (PDF)
                    </h3>
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {resumeInfo.available
                        ? `${resumeInfo.fileName}${resumeInfo.size ? ` · ${formatFileSize(resumeInfo.size)}` : ''}`
                        : 'No PDF uploaded in this browser yet'}
                    </span>
                  </div>
                </div>

                <span className={`badge ${resumeInfo.available ? 'badge-success' : 'badge-muted'}`}>
                  {resumeInfo.source === 'uploaded'
                    ? 'Custom PDF Ready'
                    : resumeInfo.source === 'default'
                      ? 'Default PDF Ready'
                      : 'Pending Upload'}
                </span>
              </div>

              {resumeInfo.available ? (
                <>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleDownload}
                    >
                      <Download size={16} />
                      <span>Download Resume</span>
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setShowInlinePreview((prev) => !prev)}
                    >
                      {showInlinePreview ? <EyeOff size={16} /> : <Eye size={16} />}
                      <span>{showInlinePreview ? 'Hide Preview' : 'Preview Inline'}</span>
                    </button>

                    <a
                      href={resumeInfo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost"
                    >
                      <ExternalLink size={16} />
                      <span>Open in New Tab</span>
                    </a>
                  </div>

                  {showInlinePreview && (
                    <div className="resume-preview-box">
                      <iframe
                        src={resumeInfo.url}
                        title="Dasari Ramesh Resume PDF Preview"
                        className="resume-iframe"
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="resume-empty-box">
                  <FileText size={32} color="var(--accent-light)" />
                  <strong style={{ color: 'var(--text-primary)' }}>
                    Resume PDF Not Yet Attached
                  </strong>
                  <p
                    style={{
                      margin: 0,
                      maxWidth: 440,
                      fontSize: '0.9rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    To avoid altering or fabricating your original resume, no placeholder PDF is generated automatically. Upload your original PDF resume via the private dashboard, or place it at{' '}
                    <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-soft)' }}>
                      public/default-resume.pdf
                    </code>{' '}
                    before deploying.
                  </p>
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="card ats-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <Info size={19} color="var(--accent-light)" />
                <h3
                  style={{
                    margin: 0,
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.1rem',
                  }}
                >
                  What Is an ATS-Friendly Resume?
                </h3>
              </div>

              <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                An Applicant Tracking System (ATS) is software used by employers and recruiters to collect, parse, and organize job applications. Structuring a resume clearly helps automated systems and human reviewers read it accurately.
              </p>

              <ul className="ats-list">
                <li>
                  <CheckCircle2 size={17} color="var(--accent-light)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>
                    <strong style={{ color: 'var(--text-primary)' }}>Standard Headings:</strong> Clear sections such as Education, Technical Skills, Projects, and Internship Experience aid structured parsing.
                  </span>
                </li>
                <li>
                  <CheckCircle2 size={17} color="var(--accent-light)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>
                    <strong style={{ color: 'var(--text-primary)' }}>Selectable Text:</strong> Exporting text-based PDFs (rather than scanned images) ensures text remains machine-readable.
                  </span>
                </li>
                <li>
                  <CheckCircle2 size={17} color="var(--accent-light)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>
                    <strong style={{ color: 'var(--text-primary)' }}>Relevant Skills &amp; Simple Layout:</strong> Clean single-column formatting and accurate technology names avoid parsing errors caused by complex tables or graphics.
                  </span>
                </li>
              </ul>

              <div className="ats-note">
                Note: ATS parsing behavior varies by employer and platform. Good structure improves machine readability, though no resume format can guarantee a specific score or outcome across every system.
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
