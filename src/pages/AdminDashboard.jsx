import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import DashboardOverview from '../admin/DashboardOverview';
import ProfileEditor from '../admin/ProfileEditor';
import SkillsEditor from '../admin/SkillsEditor';
import ProjectsEditor from '../admin/ProjectsEditor';
import ExperienceEditor from '../admin/ExperienceEditor';
import EducationEditor from '../admin/EducationEditor';
import CertificationsEditor from '../admin/CertificationsEditor';
import ResumeManager from '../admin/ResumeManager';
import SettingsEditor from '../admin/SettingsEditor';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile & Contact', icon: User },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'resume', label: 'Resume PDF', icon: FileText },
  { id: 'settings', label: 'Settings & Database', icon: Settings },
];

export default function AdminDashboard() {
  const { data, adminUser, authChecked, handleLogout } = usePortfolio();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Wait until server auth check has finished to avoid flash
  if (!authChecked) {
    return (
      <div className="admin-login-shell">
        <div style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
          Verifying owner session...
        </div>
      </div>
    );
  }

  // If server verification returned unauthenticated, redirect to discreet login
  if (!adminUser) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
  };

  const activeMeta = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <div>
      {/* Mobile Header Bar */}
      <div className="admin-mobile-bar">
        <button
          type="button"
          className="btn btn-secondary btn-icon"
          aria-label="Toggle dashboard navigation"
          onClick={() => setSidebarOpen((prev) => !prev)}
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '0.92rem' }}>
          {data.settings.logoText || 'RAMESH.DEV'} · Owner Dashboard
        </strong>
        <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
          <LogOut size={15} />
        </button>
      </div>

      <div className="admin-layout">
        {/* Sidebar */}
        <aside className={`admin-sidebar${sidebarOpen ? ' open' : ''}`} aria-label="Dashboard sections">
          <div>
            <div className="brand-logo" style={{ marginBottom: 4 }}>
              <span className="brand-dot" aria-hidden="true" />
              <span>{data.settings.logoText || 'RAMESH.DEV'}</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Owner-Only Portfolio Manager
            </div>
          </div>

          <nav className="admin-nav">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`admin-nav-btn${activeTab === tab.id ? ' active' : ''}`}
                  onClick={() => handleSelectTab(tab.id)}
                >
                  <Icon size={17} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Link to="/" className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
              <ExternalLink size={15} />
              <span>View Public Site</span>
            </Link>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              style={{ width: '100%' }}
              onClick={handleLogout}
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="admin-main">
          <div className="admin-topbar">
            <div>
              <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.55rem' }}>
                {activeMeta.label}
              </h1>
              <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Managing live portfolio content backed by serverless storage and database persistence.
              </p>
            </div>

            <div className="admin-action-row">
              <Link to="/" className="btn btn-secondary btn-sm">
                <ExternalLink size={15} />
                <span>Public Site</span>
              </Link>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                <LogOut size={15} />
                <span>Sign Out ({adminUser.username})</span>
              </button>
            </div>
          </div>

          {activeTab === 'overview' && <DashboardOverview onNavigate={handleSelectTab} />}
          {activeTab === 'profile' && <ProfileEditor />}
          {activeTab === 'skills' && <SkillsEditor />}
          {activeTab === 'projects' && <ProjectsEditor />}
          {activeTab === 'experience' && <ExperienceEditor />}
          {activeTab === 'education' && <EducationEditor />}
          {activeTab === 'certifications' && <CertificationsEditor />}
          {activeTab === 'resume' && <ResumeManager />}
          {activeTab === 'settings' && <SettingsEditor onNavigate={handleSelectTab} />}
        </main>
      </div>
    </div>
  );
}
