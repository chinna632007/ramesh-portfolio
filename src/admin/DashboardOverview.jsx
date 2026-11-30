import {
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  Database,
  FileText,
  FolderKanban,
  GraduationCap,
  HardDrive,
  Info,
  Lock,
  Settings,
  User,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export default function DashboardOverview({ onNavigate }) {
  const { data, systemStatus, resumeInfo } = usePortfolio();
  const hasPhoto = Boolean(data.profile.profileImageUrl || data.profile.imageUrl);

  const stats = [
    { label: 'Projects', value: (data.projects || []).length, tab: 'projects' },
    { label: 'Skills', value: (data.skills || []).length, tab: 'skills' },
    { label: 'Certifications', value: (data.certifications || []).length, tab: 'certifications' },
    {
      label: 'Resume PDF',
      value: resumeInfo.available
        ? resumeInfo.source === 'uploaded'
          ? 'Uploaded URL'
          : 'Default Public'
        : 'Not Set',
      tab: 'resume',
    },
  ];

  const quickLinks = [
    { id: 'profile', label: 'Profile, Photo & Contact', desc: 'Edit bio, photo, email, phone & social links', icon: User },
    { id: 'projects', label: 'Manage Projects', desc: 'Edit descriptions, repo links, screenshots & order', icon: FolderKanban },
    { id: 'skills', label: 'Manage Skills', desc: 'Add, categorize, reorder or edit optional proficiency', icon: Code2 },
    { id: 'resume', label: 'Resume PDF Manager', desc: 'Upload, preview, download or replace your PDF resume', icon: FileText },
    { id: 'experience', label: 'Internship Experience', desc: 'Update NIC internship or add new roles', icon: Briefcase },
    { id: 'education', label: 'Education & Marks', desc: 'Manage Diploma semesters & SSC details', icon: GraduationCap },
    { id: 'certifications', label: 'Certifications', desc: 'Edit achievements & attach certificate images/PDFs', icon: Award },
    { id: 'settings', label: 'Settings & Database', desc: 'Hero text, section toggles, DB connection & backup', icon: Settings },
  ];

  const dbConnected = systemStatus?.dbConnected;
  const blobConfigured = systemStatus?.blobConfigured;

  return (
    <div>
      {/* System Status Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14, marginBottom: 20 }}>
        <div className="card admin-panel" style={{ padding: 18, marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <Database size={18} color={dbConnected ? 'var(--success)' : 'var(--warning)'} />
            <strong style={{ fontSize: '0.92rem' }}>Database Persistence</strong>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {dbConnected ? (
              <span style={{ color: 'var(--success)' }}>Connected to MongoDB Atlas</span>
            ) : (
              <span>Using seed content only. Configure <code>MONGODB_URI</code> to save dashboard edits.</span>
            )}
          </div>
        </div>

        <div className="card admin-panel" style={{ padding: 18, marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <HardDrive size={18} color={blobConfigured ? 'var(--success)' : 'var(--accent-light)'} />
            <strong style={{ fontSize: '0.92rem' }}>Durable Object Storage</strong>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {blobConfigured ? (
              <span style={{ color: 'var(--success)' }}>Vercel Blob Storage Active</span>
            ) : (
              <span>Uploads are disabled. Configure <code>BLOB_READ_WRITE_TOKEN</code> to enable durable uploads.</span>
            )}
          </div>
        </div>

        <div className="card admin-panel" style={{ padding: 18, marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <Lock size={18} color="var(--success)" />
            <strong style={{ fontSize: '0.92rem' }}>Server-Verified Security</strong>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Protected with signed HTTP-only cookies, scrypt password verification, and server authorization allowlist.
          </div>
        </div>
      </div>

      <div className="admin-stats-grid">
        {stats.map((stat) => (
          <button
            key={stat.label}
            type="button"
            className="card card-interactive admin-stat-card"
            onClick={() => onNavigate(stat.tab)}
            style={{ textAlign: 'left' }}
          >
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{stat.label}</div>
            <div className="admin-stat-value">{stat.value}</div>
          </button>
        ))}
      </div>

      <div className="card admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2 className="admin-panel-title">Profile Snapshot</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              {data.profile.name} · {data.profile.title} · {data.profile.location}
            </p>
          </div>
          <span className={`badge ${hasPhoto ? 'badge-success' : 'badge-muted'}`}>
            {hasPhoto ? 'Custom Profile Photo Active' : 'Monogram Placeholder Active'}
          </span>
        </div>

        <div className="admin-two-col">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className="admin-list-item card-interactive"
                onClick={() => onNavigate(item.id)}
                style={{ textAlign: 'left', justifyContent: 'flex-start' }}
              >
                <div className="fact-icon" aria-hidden="true">
                  <Icon size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.93rem' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {item.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
