import {
  AlertTriangle,
  Award,
  Briefcase,
  Code2,
  FileText,
  FolderKanban,
  GraduationCap,
  Info,
  Settings,
  User,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export default function DashboardOverview({ onNavigate }) {
  const { data, mediaMap, resumeInfo } = usePortfolio();
  const hasPhoto = Boolean(data.profile.profileImageId && mediaMap[data.profile.profileImageId]);

  const stats = [
    { label: 'Projects', value: data.projects.length, tab: 'projects' },
    { label: 'Skills', value: data.skills.length, tab: 'skills' },
    { label: 'Certifications', value: data.certifications.length, tab: 'certifications' },
    {
      label: 'Resume PDF',
      value: resumeInfo.available
        ? resumeInfo.source === 'uploaded'
          ? 'Uploaded'
          : 'Default'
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
    { id: 'settings', label: 'Settings, Backup & Reset', desc: 'Hero text, section toggles, JSON export/import & passcode', icon: Settings },
  ];

  return (
    <div>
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
            {hasPhoto ? 'Custom Profile Photo Active' : 'Using Monogram Placeholder'}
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

      <div className="card admin-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 className="admin-panel-title">Important Frontend-Only Architecture Notes</h2>

        <div className="admin-alert admin-alert-info">
          <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Browser-Local Storage (LocalStorage + IndexedDB):</strong> Because this portfolio intentionally has no backend or database, edits made here are saved only in <em>this browser on this device</em>. Visitors opening your deployed Vercel URL will see the default data bundled in your repository.
            <br />
            <br />
            <strong>How to publish changes to everyone:</strong> Open <em>Settings &amp; Backup</em> → click <strong>Export Portfolio Data</strong> → update{' '}
            <code style={{ fontFamily: 'var(--font-mono)' }}>src/data/defaultPortfolioData.js</code> (and place any static resume at{' '}
            <code style={{ fontFamily: 'var(--font-mono)' }}>public/default-resume.pdf</code>) → commit and push to GitHub so Vercel deploys the updated version globally.
          </div>
        </div>

        <div className="admin-alert admin-alert-warning">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Client-Side Passcode Disclaimer:</strong> The dashboard passcode runs purely in browser JavaScript and LocalStorage for personal convenience. It is <strong>not</strong> strong server-side authentication and can be bypassed by inspecting client-side code or browser storage. Do not store sensitive secrets here.
          </div>
        </div>
      </div>
    </div>
  );
}
