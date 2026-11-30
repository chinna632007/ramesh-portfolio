import { useRef, useState } from 'react';
import { Download, ExternalLink, FileText, Trash2, Upload } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { formatFileSize, validatePdfFile } from '../services/imageUtils';

const RESUME_MEDIA_ID = 'uploaded-resume-pdf';

export default function ResumeManager() {
  const { data, resumeInfo, updateSection, uploadMedia, removeMedia, showToast } = usePortfolio();
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const handleUploadPdf = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validatePdfFile(file);
    if (!check.valid) {
      showToast(check.error, 'error');
      return;
    }

    setUploading(true);
    try {
      await uploadMedia(RESUME_MEDIA_ID, file, {
        name: file.name,
        type: 'application/pdf',
      });
      updateSection('resume', {
        ...data.resume,
        fileId: RESUME_MEDIA_ID,
        fileName: file.name,
        updatedAt: new Date().toISOString(),
      });
      showToast(`Uploaded "${file.name}" to browser IndexedDB.`, 'success');
    } catch {
      showToast('Failed to store PDF resume in IndexedDB.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveResume = async () => {
    await removeMedia(RESUME_MEDIA_ID);
    updateSection('resume', {
      ...data.resume,
      fileId: null,
      fileName: '',
      updatedAt: null,
    });
    showToast('Uploaded resume PDF removed.', 'info');
  };

  const handleDownload = () => {
    if (!resumeInfo.available || !resumeInfo.url) return;
    const link = document.createElement('a');
    link.href = resumeInfo.url;
    link.download = resumeInfo.fileName || 'Dasari_Ramesh_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="card admin-panel">
      <div className="admin-panel-head">
        <div>
          <h2 className="admin-panel-title">Resume PDF Management</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Upload your PDF resume (max 15 MB) to preview and download it live on the public portfolio. Stored in IndexedDB so large PDFs stay reliable.
          </p>
        </div>
        <span className={`badge ${resumeInfo.available ? 'badge-success' : 'badge-muted'}`}>
          {resumeInfo.source === 'uploaded'
            ? 'Custom PDF Active'
            : resumeInfo.source === 'default'
              ? 'Default Public PDF'
              : 'No PDF Uploaded'}
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleUploadPdf}
        style={{ display: 'none' }}
      />

      <div className="admin-action-row" style={{ marginBottom: 20 }}>
        <button
          type="button"
          className="btn btn-primary"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={16} />
          <span>
            {uploading
              ? 'Uploading...'
              : resumeInfo.source === 'uploaded'
                ? 'Replace Resume PDF'
                : 'Upload PDF Resume'}
          </span>
        </button>

        {resumeInfo.available && (
          <>
            <button type="button" className="btn btn-secondary" onClick={handleDownload}>
              <Download size={16} />
              <span>Download</span>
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
          </>
        )}

        {resumeInfo.source === 'uploaded' && (
          <button type="button" className="btn btn-danger" onClick={handleRemoveResume}>
            <Trash2 size={16} />
            <span>Remove Uploaded PDF</span>
          </button>
        )}
      </div>

      {resumeInfo.available ? (
        <div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
            Active file: <strong style={{ color: 'var(--text-primary)' }}>{resumeInfo.fileName}</strong>
            {resumeInfo.size ? ` (${formatFileSize(resumeInfo.size)})` : ''}
          </div>
          <div className="resume-preview-box">
            <iframe
              src={resumeInfo.url}
              title="Uploaded Resume Preview"
              className="resume-iframe"
            />
          </div>
        </div>
      ) : (
        <div className="resume-empty-box">
          <FileText size={32} color="var(--accent-light)" />
          <strong>No Resume PDF Configured Yet</strong>
          <p style={{ margin: 0, maxWidth: 460, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Upload your <code style={{ fontFamily: 'var(--font-mono)' }}>my_resume.pdf</code> file here to test locally, or copy it to{' '}
            <code style={{ fontFamily: 'var(--font-mono)' }}>public/default-resume.pdf</code> before deploying to Vercel so all visitors can view and download it.
          </p>
        </div>
      )}
    </div>
  );
}
