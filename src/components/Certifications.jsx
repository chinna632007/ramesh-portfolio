import { useState } from 'react';
import { Award, Eye, FileText, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Reveal from './Reveal';

export default function Certifications() {
  const { data } = usePortfolio();
  const [viewingCert, setViewingCert] = useState(null);

  const certifications = (data.certifications || []).filter((item) => item.published !== false);

  return (
    <section id="certifications" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">06 / Certifications &amp; Achievements</span>
            <h2 className="section-title">Recognitions &amp; Workshops</h2>
            <p className="section-subtitle">
              Verified academic achievements, technical workshop participation, and language certifications.
            </p>
          </div>
        </Reveal>

        <div className="cert-grid">
          {certifications.map((cert, idx) => {
            const certUrl = cert.fileUrl || cert.url || null;
            const isPdf =
              cert.fileType === 'application/pdf' ||
              (cert.fileName || '').toLowerCase().endsWith('.pdf') ||
              (typeof certUrl === 'string' && certUrl.toLowerCase().includes('.pdf'));

            return (
              <Reveal key={cert.id} delay={idx * 0.06}>
                <article className="card card-interactive cert-card" style={{ height: '100%' }}>
                  <div className="cert-icon" aria-hidden="true">
                    <Award size={22} />
                  </div>
                  <h3 className="cert-title">{cert.title}</h3>
                  <p className="cert-desc">{cert.description}</p>

                  {certUrl && (
                    <div style={{ marginTop: 'auto', paddingTop: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          setViewingCert({
                            title: cert.title,
                            url: certUrl,
                            isPdf,
                          })
                        }
                      >
                        {isPdf ? <FileText size={15} /> : <Eye size={15} />}
                        <span>View Certificate</span>
                      </button>
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>

      {viewingCert && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={viewingCert.title}
          onClick={() => setViewingCert(null)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong style={{ fontFamily: 'var(--font-display)' }}>{viewingCert.title}</strong>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                aria-label="Close certificate viewer"
                onClick={() => setViewingCert(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              {viewingCert.isPdf ? (
                <iframe
                  src={viewingCert.url}
                  title={viewingCert.title}
                  className="resume-iframe"
                />
              ) : (
                <img
                  src={viewingCert.url}
                  alt={viewingCert.title}
                  style={{ width: '100%', borderRadius: 10 }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
