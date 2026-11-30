import { useRef, useState } from 'react';
import { Download, ExternalLink, FileText, Trash2, Upload } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { uploadProfilePhoto, removeProfilePhoto } from '../services/api';
import { formatFileSize, validatePdfFile } from '../services/imageUtils';

export default function ResumeManager() {
  const { data, resumeInfo, updateSection, showToast } = usePortfolio();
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
      const oldResumeUrl = data.resume?.fileUrl;
      const reader = new FileReader();
      const base64Promise = new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
      });
      reader.readAsDataURL(file);
      const base64Data = await base64Promise;

      const uploadRes = await uploadProfilePhoto({
        imageBase64: base64Data,
        mimeType: 'application/pdf',
        filename: file.name,
      });

      if (!uploadRes.ok) {
        showToast(uploadRes.error || 'Failed to upload PDF.', 'error');
        return;
      }

      const updatedResume = {
        ...data.resume,
        fileUrl: uploadRes.url,
        fileName: file.name,
        fileSize: file.size,
        updatedAt: new Date().toISOString(),
      };

      const saveRes = await updateSection('resume', updatedResume);
      if (!saveRes.ok) {
        await removeProfilePhoto(uploadRes.url);
        return;
      }
      const cleanup = oldResumeUrl
        ? await removeProfilePhoto(oldResumeUrl)
        : { ok: true };
      showToast(
        cleanup.ok
          ? `Uploaded "${file.name}" to durable storage.`
          : `Uploaded "${file.name}", but the previous file could not be deleted.`,
        cleanup.ok ? 'success' : 'error'
      );
    } catch (err) {
      showToast(`Upload failed: ${err.message}`, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveResume = async () => {
    if (!window.confirm('Remove the uploaded public resume PDF?')) return;
    const updatedResume = {
      ...data.resume,
      fileUrl: '',
      fileName: '',
      fileSize: null,
      updatedAt: null,
    };
    const saveRes = await updateSection('resume', updatedResume);
    if (saveRes.ok) {
      if (data.resume?.fileUrl) {
        const removal = await removeProfilePhoto(data.resume.fileUrl);
        showToast(
          removal.ok
            ? 'Custom uploaded resume PDF removed.'
            : 'Resume removed from the portfolio, but its stored file could not be deleted.',
          removal.ok ? 'info' : 'error'
        );
      } else {
        showToast('Custom uploaded resume PDF removed.', 'info');
      }
    }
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
            Upload a public-safe PDF resume (max 3 MB) to durable cloud storage.
          </p>
        </div>
        <span className={`badge ${resumeInfo.available ? 'badge-success' : 'badge-muted'}`}>
          {resumeInfo.source === 'uploaded'
            ? 'Custom Cloud PDF Active'
            : resumeInfo.source === 'default'
              ? 'Default Public PDF Active'
              : 'No PDF Configured'}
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
              ? 'Uploading to storage...'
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
              title="Resume Preview"
              className="resume-iframe"
            />
          </div>
        </div>
      ) : (
        <div className="resume-empty-box">
          <FileText size={32} color="var(--accent-light)" />
          <strong>No Resume PDF Configured</strong>
          <p style={{ margin: 0, maxWidth: 460, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Upload a public-safe resume PDF here after configuring Vercel Blob storage.
          </p>
        </div>
      )}
    </div>
  );
}
