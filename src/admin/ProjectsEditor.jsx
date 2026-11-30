import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Save,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { compressImageFile, validateImageFile } from '../services/imageUtils';
import { sanitizeUrl } from '../services/storage';

function emptyProject() {
  return {
    id: `proj-${Date.now()}`,
    title: '',
    subtitle: '',
    featured: false,
    shortDescription: '',
    highlights: [],
    technologies: [],
    imageUrl: '/images/project-polling.svg',
    imageId: null,
    liveDemoUrl: '',
    frontendRepoUrl: '',
    backendRepoUrl: '',
    repoUrl: '',
    extraRepoUrl: '',
    extraRepoLabel: '',
  };
}

export default function ProjectsEditor() {
  const { data, mediaMap, updateSection, uploadMedia, removeMedia, showToast } = usePortfolio();
  const [projects, setProjects] = useState(() => data.projects || []);
  const [editingIndex, setEditingIndex] = useState(0);

  useEffect(() => {
    setProjects(data.projects || []);
  }, [data.projects]);

  const current = projects[editingIndex] || null;

  const updateCurrent = (field, value) => {
    setProjects((prev) =>
      prev.map((item, idx) => (idx === editingIndex ? { ...item, [field]: value } : item))
    );
  };

  const handleSetFeatured = (index) => {
    setProjects((prev) =>
      prev.map((item, idx) => ({
        ...item,
        featured: idx === index,
      }))
    );
  };

  const handleMove = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    setProjects((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
    if (editingIndex === index) setEditingIndex(target);
    else if (editingIndex === target) setEditingIndex(index);
  };

  const handleAddProject = () => {
    const fresh = emptyProject();
    fresh.title = 'New Project';
    setProjects((prev) => [...prev, fresh]);
    setEditingIndex(projects.length);
  };

  const handleDeleteProject = async (index) => {
    const target = projects[index];
    if (target?.imageId) {
      await removeMedia(target.imageId);
    }
    const next = projects.filter((_, idx) => idx !== index);
    setProjects(next);
    setEditingIndex(Math.max(0, Math.min(editingIndex, next.length - 1)));
  };

  const handleScreenshotUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !current) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      showToast(check.error, 'error');
      return;
    }
    try {
      const compressed = await compressImageFile(file, { maxDimension: 1400, quality: 0.84 });
      const mediaId = `project-img-${current.id}`;
      await uploadMedia(mediaId, compressed, {
        name: file.name,
        type: compressed.type || file.type,
      });
      updateCurrent('imageId', mediaId);
      showToast('Project screenshot uploaded. Click Save Changes to persist project data.', 'success');
    } catch {
      showToast('Failed to upload project screenshot.', 'error');
    }
  };

  const handleRemoveScreenshot = async () => {
    if (!current?.imageId) return;
    await removeMedia(current.imageId);
    updateCurrent('imageId', null);
    showToast('Custom screenshot removed. Reverted to default preview.', 'info');
  };

  const handleSave = () => {
    const cleaned = projects.map((p) => ({
      ...p,
      title: p.title.trim() || 'Untitled Project',
      subtitle: p.subtitle.trim(),
      shortDescription: p.shortDescription.trim(),
      highlights: (p.highlights || []).map((h) => h.trim()).filter(Boolean),
      technologies: (p.technologies || []).map((t) => t.trim()).filter(Boolean),
      liveDemoUrl: sanitizeUrl(p.liveDemoUrl),
      frontendRepoUrl: sanitizeUrl(p.frontendRepoUrl),
      backendRepoUrl: sanitizeUrl(p.backendRepoUrl),
      repoUrl: sanitizeUrl(p.repoUrl),
      extraRepoUrl: sanitizeUrl(p.extraRepoUrl),
    }));

    const res = updateSection('projects', cleaned);
    if (res.ok) {
      showToast('Projects saved successfully.', 'success');
    } else {
      showToast(res.error || 'Could not save projects.', 'error');
    }
  };

  const handleCancel = () => {
    setProjects(data.projects || []);
    setEditingIndex(0);
    showToast('Unsaved project edits discarded.', 'info');
  };

  const activePreviewUrl = current
    ? (current.imageId && mediaMap[current.imageId]?.url) || current.imageUrl
    : null;

  return (
    <div>
      {/* Project Order & Selection List */}
      <div className="card admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2 className="admin-panel-title">Projects &amp; Display Order ({projects.length})</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Select a project below to edit, reorder with arrows, or mark one as Featured.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleAddProject}>
            <Plus size={15} />
            <span>Add Project</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {projects.map((proj, index) => (
            <div
              key={proj.id}
              className="admin-list-item"
              style={{
                borderColor:
                  index === editingIndex ? 'var(--accent-border)' : 'var(--border-subtle)',
                background: index === editingIndex ? 'rgba(139, 92, 246, 0.08)' : 'var(--bg-elevated)',
              }}
            >
              <button
                type="button"
                onClick={() => setEditingIndex(index)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  textAlign: 'left',
                  flex: 1,
                  minWidth: 200,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>
                    {index + 1}. {proj.title || 'Untitled Project'}
                  </strong>
                  {proj.featured && <span className="badge badge-accent">Featured</span>}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                  {(proj.technologies || []).slice(0, 5).join(' · ') || 'No technologies added yet'}
                </div>
              </button>

              <div className="admin-action-row">
                <button
                  type="button"
                  className={`btn btn-sm ${proj.featured ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => handleSetFeatured(index)}
                  title="Mark as featured project"
                >
                  <Star size={14} />
                  <span>{proj.featured ? 'Featured' : 'Set Featured'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  aria-label="Move project up"
                  disabled={index === 0}
                  onClick={() => handleMove(index, -1)}
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  aria-label="Move project down"
                  disabled={index === projects.length - 1}
                  onClick={() => handleMove(index, 1)}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-icon"
                  aria-label={`Delete ${proj.title}`}
                  onClick={() => handleDeleteProject(index)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Project Editor */}
      {current && (
        <div className="card admin-panel">
          <div className="admin-panel-head">
            <h2 className="admin-panel-title">Editing: {current.title || 'Untitled Project'}</h2>
          </div>

          <div className="form-grid">
            {/* Screenshot Preview + Upload */}
            <div className="avatar-preview-row" style={{ alignItems: 'flex-start' }}>
              <div
                style={{
                  width: 220,
                  aspectRatio: '16 / 10',
                  borderRadius: 12,
                  overflow: 'hidden',
                  border: '1px solid var(--border-strong)',
                  background: '#0b0b14',
                  flexShrink: 0,
                }}
              >
                {activePreviewUrl ? (
                  <img
                    src={activePreviewUrl}
                    alt={current.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ImageIcon size={28} color="var(--text-muted)" />
                  </div>
                )}
              </div>

              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>Project Screenshot</div>
                <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Upload a real screenshot (JPG/PNG/WebP). Stored locally in IndexedDB with automatic compression.
                </p>
                <div className="admin-action-row">
                  <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={15} />
                    <span>Upload Screenshot</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleScreenshotUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                  {current.imageId && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={handleRemoveScreenshot}
                    >
                      <Trash2 size={15} />
                      <span>Remove Custom Image</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="admin-two-col">
              <div className="field-group">
                <label className="field-label">Project Title</label>
                <input
                  className="field-input"
                  value={current.title}
                  onChange={(e) => updateCurrent('title', e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Subtitle / Tagline</label>
                <input
                  className="field-input"
                  value={current.subtitle || ''}
                  onChange={(e) => updateCurrent('subtitle', e.target.value)}
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">Short Description</label>
              <textarea
                className="field-textarea"
                style={{ minHeight: 90 }}
                value={current.shortDescription}
                onChange={(e) => updateCurrent('shortDescription', e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label">Key Highlights (one bullet point per line)</label>
              <textarea
                className="field-textarea"
                style={{ minHeight: 120 }}
                value={(current.highlights || []).join('\n')}
                onChange={(e) =>
                  updateCurrent(
                    'highlights',
                    e.target.value.split('\n')
                  )
                }
              />
            </div>

            <div className="field-group">
              <label className="field-label">Technologies (comma-separated)</label>
              <input
                className="field-input"
                placeholder="React.js, Node.js, Express.js, MongoDB"
                value={(current.technologies || []).join(', ')}
                onChange={(e) =>
                  updateCurrent(
                    'technologies',
                    e.target.value.split(',').map((t) => t.trim())
                  )
                }
              />
            </div>

            <div className="admin-two-col">
              <div className="field-group">
                <label className="field-label">Live Demo URL (leave blank if none)</label>
                <input
                  type="url"
                  className="field-input"
                  placeholder="https://..."
                  value={current.liveDemoUrl || ''}
                  onChange={(e) => updateCurrent('liveDemoUrl', e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Single Repository URL (if monorepo)</label>
                <input
                  type="url"
                  className="field-input"
                  placeholder="https://github.com/..."
                  value={current.repoUrl || ''}
                  onChange={(e) => updateCurrent('repoUrl', e.target.value)}
                />
              </div>
            </div>

            <div className="admin-two-col">
              <div className="field-group">
                <label className="field-label">Frontend Repository URL</label>
                <input
                  type="url"
                  className="field-input"
                  placeholder="https://github.com/..."
                  value={current.frontendRepoUrl || ''}
                  onChange={(e) => updateCurrent('frontendRepoUrl', e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Backend Repository URL</label>
                <input
                  type="url"
                  className="field-input"
                  placeholder="https://github.com/..."
                  value={current.backendRepoUrl || ''}
                  onChange={(e) => updateCurrent('backendRepoUrl', e.target.value)}
                />
              </div>
            </div>

            <div className="admin-two-col">
              <div className="field-group">
                <label className="field-label">Additional / Related Repository URL</label>
                <input
                  type="url"
                  className="field-input"
                  placeholder="https://github.com/..."
                  value={current.extraRepoUrl || ''}
                  onChange={(e) => updateCurrent('extraRepoUrl', e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Additional Repository Button Label</label>
                <input
                  className="field-input"
                  placeholder="Earlier Full-Stack Repo"
                  value={current.extraRepoLabel || ''}
                  onChange={(e) => updateCurrent('extraRepoLabel', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="admin-save-bar">
            <button type="button" className="btn btn-ghost" onClick={handleCancel}>
              <RotateCcw size={16} />
              <span>Cancel Changes</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSave}>
              <Save size={16} />
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
