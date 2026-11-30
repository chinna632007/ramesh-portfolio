import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Check,
  Eye,
  EyeOff,
  LogOut,
  RotateCcw,
  Save,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export default function LiveEditorBar() {
  const {
    isEditMode,
    setIsEditMode,
    previewMode,
    setPreviewMode,
    hasUnsavedChanges,
    isSaving,
    saveAllChanges,
    revertChanges,
    adminUser,
    handleLogout,
  } = usePortfolio();

  if (!isEditMode) return null;

  return (
    <motion.aside
      className="live-editor-bar"
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -60, opacity: 0 }}
      transition={{ duration: 0.25 }}
      aria-label="Live In-Place Portfolio Editor Toolbar"
    >
      <div className="live-editor-inner">
        <div className="live-editor-left">
          <div className="live-edit-status">
            <span className="live-status-dot" aria-hidden="true" />
            <span className="live-status-text">LIVE EDIT MODE</span>
          </div>

          <span className="live-editor-divider" aria-hidden="true" />

          <span className="live-editor-user" title={`Authenticated: ${adminUser?.username || 'Owner'}`}>
            {adminUser?.email || adminUser?.username || 'Owner'}
          </span>

          {hasUnsavedChanges ? (
            <span className="badge badge-warning" style={{ fontSize: '0.72rem', padding: '3px 8px' }}>
              Unsaved Changes
            </span>
          ) : (
            <span className="badge badge-success" style={{ fontSize: '0.72rem', padding: '3px 8px' }}>
              <Check size={12} />
              <span>Saved to DB</span>
            </span>
          )}
        </div>

        <div className="live-editor-actions">
          <button
            type="button"
            onClick={() => setPreviewMode(!previewMode)}
            className={`btn-bar-pill ${previewMode ? 'active' : ''}`}
            title="Toggle between editing view and clean visitor view"
          >
            {previewMode ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>{previewMode ? 'Resume Editing' : 'Preview Live'}</span>
          </button>

          {hasUnsavedChanges && (
            <button
              type="button"
              onClick={revertChanges}
              className="btn-bar-pill"
              title="Discard draft changes and revert to database values"
            >
              <RotateCcw size={14} />
              <span>Revert</span>
            </button>
          )}

          <button
            type="button"
            onClick={saveAllChanges}
            disabled={isSaving}
            className="btn-bar-save"
            title="Persist all changes directly to MongoDB database"
          >
            <Save size={14} />
            <span>{isSaving ? 'Saving...' : 'Save All Changes'}</span>
          </button>

          <Link
            to="/admin"
            className="btn-bar-pill"
            title="Open Advanced Admin Dashboard for full settings"
          >
            <Settings size={14} />
            <span>Dashboard</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="btn-bar-pill"
            title="Exit edit mode and sign out"
          >
            <X size={14} />
            <span>Exit</span>
          </button>
        </div>
      </div>
    </motion.aside>
  );
}
