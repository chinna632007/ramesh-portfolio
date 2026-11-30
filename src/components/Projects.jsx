import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  ExternalLink,
  FolderGit2,
  Github,
  LayoutGrid,
  Maximize2,
  Pencil,
  Plus,
  Server,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Reveal from './Reveal';

function ProjectLinks({ project }) {
  return (
    <div className="project-links-row">
      {project.liveDemoUrl ? (
        <a
          href={project.liveDemoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
        >
          <ExternalLink size={15} />
          <span>View Live Demo</span>
        </a>
      ) : (
        <span className="badge badge-muted" style={{ padding: '8px 14px', fontSize: '0.82rem' }}>
          <Clock size={14} />
          <span>Live Demo Coming Soon</span>
        </span>
      )}

      {project.frontendRepoUrl && (
        <a
          href={project.frontendRepoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
          title="Frontend Repository on GitHub"
        >
          <Github size={15} />
          <span>Frontend Repo</span>
        </a>
      )}

      {project.backendRepoUrl && (
        <a
          href={project.backendRepoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
          title="Backend Repository on GitHub"
        >
          <Server size={15} />
          <span>Backend Repo</span>
        </a>
      )}

      {project.repoUrl && (
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
          title="Source Code Repository on GitHub"
        >
          <Github size={15} />
          <span>Repository</span>
        </a>
      )}

      {project.extraRepoUrl && (
        <a
          href={project.extraRepoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost"
          title={project.extraRepoLabel || 'Related Repository'}
        >
          <FolderGit2 size={15} />
          <span>{project.extraRepoLabel || 'Related Repo'}</span>
        </a>
      )}
    </div>
  );
}

// Long, Spacious Horizontal Card with Generous Padding & Complete Details
function LongHorizontalProjectCard({
  project,
  isEditing,
  onEdit,
  onDelete,
  onPreview,
  showBeam = false,
}) {
  const isFeatured = Boolean(project.featured);
  const resolveImage = (p) => p.imageUrl || '/images/project-polling.svg';

  return (
    <article
      className={`card card-interactive project-long-card ${
        isFeatured ? 'featured-long-card' : ''
      } ${isEditing ? 'editing-card' : ''}`}
    >
      {/* Animated Multi-Stop Gradient Border Beam for Featured Card */}
      {showBeam && <div className="featured-border-beam" aria-hidden="true" />}

      {/* Grid: Media Left, Rich Details Right with generous gap and padding */}
      <div className="project-long-card-inner">
        {/* Left: Media Showcase Container */}
        <div className="project-long-media-col">
          <div className="project-long-media-frame">
            <img
              src={resolveImage(project)}
              alt={`${project.title} interface preview`}
              className="project-long-img"
              loading="lazy"
            />

            {isFeatured && (
              <span className="project-featured-tag">
                <Sparkles size={13} />
                <span>Featured Project</span>
              </span>
            )}

            <button
              type="button"
              onClick={() =>
                onPreview({
                  title: project.title,
                  src: resolveImage(project),
                })
              }
              aria-label={`Preview ${project.title} screenshot`}
              className="btn btn-secondary btn-icon project-long-preview-btn"
              title="Expand screenshot"
            >
              <Maximize2 size={15} />
            </button>
          </div>

          <div className="project-long-media-meta">
            <span className="badge badge-accent" style={{ fontSize: '0.74rem' }}>
              Verified GitHub Repository
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Source Verified
            </span>
          </div>
        </div>

        {/* Right: Comprehensive Details with generous breathing room & padding */}
        <div className="project-long-content-col">
          {/* Header Row */}
          <div className="project-long-header">
            <div>
              <h3 className="project-long-title">{project.title}</h3>
              {project.subtitle && (
                <p className="project-long-subtitle">{project.subtitle}</p>
              )}
            </div>

            {isEditing && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => onEdit(project.id)}
                  className="btn btn-secondary btn-sm"
                  title="Edit this project"
                >
                  <Pencil size={14} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(project.id)}
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--danger)' }}
                  title="Delete project"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Description */}
          <p className="project-long-desc">{project.shortDescription}</p>

          {/* Key Implemented Capabilities */}
          {project.highlights?.length > 0 && (
            <div className="project-long-section">
              <div className="project-section-eyebrow">Key Implemented Features &amp; Architecture:</div>
              <ul className="project-long-highlights">
                {project.highlights.map((point, idx) => (
                  <li key={idx} className="project-long-highlight-item">
                    <CheckCircle2
                      size={16}
                      color="var(--accent-light)"
                      style={{ flexShrink: 0, marginTop: 3 }}
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Applied Technologies */}
          {project.technologies?.length > 0 && (
            <div className="project-long-section">
              <div className="project-section-eyebrow">Technologies &amp; Tools Used:</div>
              <div className="tech-tags">
                {project.technologies.map((tech) => (
                  <span key={tech} className="tech-tag" style={{ fontSize: '0.8rem', padding: '5px 12px' }}>
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action Links Pinned with Generous Spacing */}
          <div className="project-long-actions-wrap">
            <ProjectLinks project={project} />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  const { data, isEditMode, previewMode, updatePortfolioData } = usePortfolio();
  const [activeTab, setActiveTab] = useState(0); // Index of active tab, or 'all'
  const [previewProject, setPreviewProject] = useState(null);
  const [editingProjectId, setEditingProjectId] = useState(null);

  const isEditing = isEditMode && !previewMode;
  const projects = data.projects || [];

  const handleUpdateProject = (id, key, value) => {
    updatePortfolioData((prev) => ({
      ...prev,
      projects: (prev.projects || []).map((p) =>
        p.id === id ? { ...p, [key]: value } : p
      ),
    }));
  };

  const handleAddProject = () => {
    const newProj = {
      id: `proj-${Date.now()}`,
      title: 'New Web Application',
      subtitle: 'Full-stack application',
      featured: false,
      shortDescription: 'Comprehensive description of the newly created web application.',
      highlights: [
        'Implemented core application logic and data modeling.',
        'Developed responsive client interface and API endpoints.',
      ],
      technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB'],
      imageUrl: '/images/project-polling.svg',
      liveDemoUrl: '',
      frontendRepoUrl: '',
      backendRepoUrl: '',
      repoUrl: '',
    };
    updatePortfolioData((prev) => ({
      ...prev,
      projects: [...(prev.projects || []), newProj],
    }));
    setActiveTab(projects.length);
    setEditingProjectId(newProj.id);
  };

  const handleDeleteProject = (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    updatePortfolioData((prev) => ({
      ...prev,
      projects: (prev.projects || []).filter((p) => p.id !== id),
    }));
    setActiveTab(0);
    if (editingProjectId === id) setEditingProjectId(null);
  };

  const activeProject = typeof activeTab === 'number' ? projects[activeTab] || projects[0] : null;

  return (
    <section id="projects" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">03 / Featured Projects</span>
            <h2 className="section-title">Real-World Full-Stack &amp; Web Applications</h2>
            <p className="section-subtitle">
              Every project below links directly to its verified GitHub repository with comprehensive features grounded in the actual source code.
            </p>
          </div>
        </Reveal>

        {/* ===================================================================
            HORIZONTAL TABS SELECTOR WITH MOVING SPRING INDICATOR
            =================================================================== */}
        <div className="project-tabs-container">
          <div className="project-tabs-nav" role="tablist" aria-label="Projects horizontal tabs">
            {projects.map((proj, idx) => {
              const isSelected = activeTab === idx;
              return (
                <button
                  key={proj.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(idx)}
                  className={`project-tab-btn ${isSelected ? 'active' : ''}`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeProjectTabIndicator"
                      className="project-tab-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    />
                  )}
                  {proj.featured && <Sparkles size={14} color={isSelected ? '#ffffff' : 'var(--accent-light)'} />}
                  <span>{proj.title}</span>
                </button>
              );
            })}

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'all'}
              onClick={() => setActiveTab('all')}
              className={`project-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
            >
              {activeTab === 'all' && (
                <motion.div
                  layoutId="activeProjectTabIndicator"
                  className="project-tab-active-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                />
              )}
              <LayoutGrid size={14} />
              <span>View All ({projects.length})</span>
            </button>
          </div>
        </div>

        {/* ===================================================================
            LONG EXPANSIVE HORIZONTAL CARD WITH GENEROUS PADDING & TOTAL DETAILS
            =================================================================== */}
        {activeTab !== 'all' && activeProject && (
          <div className="horizontal-tab-content-wrap">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                {isEditing && editingProjectId === activeProject.id ? (
                  <div className="card editing-card project-long-card" style={{ padding: 40 }}>
                    <div className="inline-project-editor">
                      <div className="inline-field-wrap">
                        <label className="inline-field-label">Project Title:</label>
                        <input
                          type="text"
                          className="inline-input"
                          value={activeProject.title}
                          onChange={(e) =>
                            handleUpdateProject(activeProject.id, 'title', e.target.value)
                          }
                        />
                      </div>
                      <div className="inline-field-wrap">
                        <label className="inline-field-label">Subtitle:</label>
                        <input
                          type="text"
                          className="inline-input"
                          value={activeProject.subtitle || ''}
                          onChange={(e) =>
                            handleUpdateProject(activeProject.id, 'subtitle', e.target.value)
                          }
                        />
                      </div>
                      <div className="inline-field-wrap">
                        <label className="inline-field-label">Full Description:</label>
                        <textarea
                          className="inline-textarea"
                          rows={3}
                          value={activeProject.shortDescription}
                          onChange={(e) =>
                            handleUpdateProject(activeProject.id, 'shortDescription', e.target.value)
                          }
                        />
                      </div>
                      <div className="inline-field-wrap">
                        <label className="inline-field-label">Frontend Repo URL:</label>
                        <input
                          type="text"
                          className="inline-input"
                          value={activeProject.frontendRepoUrl || ''}
                          onChange={(e) =>
                            handleUpdateProject(activeProject.id, 'frontendRepoUrl', e.target.value)
                          }
                        />
                      </div>
                      <div className="inline-field-wrap">
                        <label className="inline-field-label">Backend Repo URL:</label>
                        <input
                          type="text"
                          className="inline-input"
                          value={activeProject.backendRepoUrl || ''}
                          onChange={(e) =>
                            handleUpdateProject(activeProject.id, 'backendRepoUrl', e.target.value)
                          }
                        />
                      </div>
                      <div className="inline-field-wrap">
                        <label className="inline-field-label">Live Demo URL:</label>
                        <input
                          type="text"
                          className="inline-input"
                          value={activeProject.liveDemoUrl || ''}
                          onChange={(e) =>
                            handleUpdateProject(activeProject.id, 'liveDemoUrl', e.target.value)
                          }
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                        <button
                          type="button"
                          onClick={() => setEditingProjectId(null)}
                          className="btn btn-primary"
                        >
                          Done Editing
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(activeProject.id)}
                          className="btn btn-ghost"
                          style={{ color: 'var(--danger)' }}
                        >
                          Delete Project
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <LongHorizontalProjectCard
                    project={activeProject}
                    isEditing={isEditing}
                    onEdit={(id) => setEditingProjectId(id)}
                    onDelete={handleDeleteProject}
                    onPreview={setPreviewProject}
                    showBeam={Boolean(activeProject.featured)}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {/* Stepper Navigation Controls */}
            <div className="project-horizontal-controls">
              <button
                type="button"
                onClick={() =>
                  setActiveTab((prev) => (prev > 0 ? prev - 1 : projects.length - 1))
                }
                className="btn btn-secondary btn-sm"
                aria-label="Previous project tab"
              >
                <ChevronLeft size={16} />
                <span>Previous Project</span>
              </button>

              <div className="project-stepper-dots">
                {projects.map((p, pIdx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveTab(pIdx)}
                    className={`stepper-dot ${activeTab === pIdx ? 'active' : ''}`}
                    aria-label={`Go to ${p.title}`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setActiveTab((prev) => (prev < projects.length - 1 ? prev + 1 : 0))
                }
                className="btn btn-secondary btn-sm"
                aria-label="Next project tab"
              >
                <span>Next Project</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* View All Mode: Long Spacious Horizontal Cards Stack */}
        {activeTab === 'all' && (
          <div className="projects-long-stack">
            {projects.map((project, index) => (
              <Reveal key={project.id} delay={index * 0.08}>
                <LongHorizontalProjectCard
                  project={project}
                  isEditing={isEditing}
                  onEdit={(id) => setEditingProjectId(id)}
                  onDelete={handleDeleteProject}
                  onPreview={setPreviewProject}
                  showBeam={Boolean(project.featured)}
                />
              </Reveal>
            ))}
          </div>
        )}

        {/* Add Project Button in Edit Mode */}
        {isEditing && (
          <div style={{ textAlign: 'center', marginTop: 36 }}>
            <button type="button" onClick={handleAddProject} className="btn btn-primary">
              <Plus size={16} />
              <span>Add New Project</span>
            </button>
          </div>
        )}
      </div>

      {/* Lightbox Screenshot Preview Modal */}
      <AnimatePresence>
        {previewProject && (
          <motion.div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={previewProject.title}
            onClick={() => setPreviewProject(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="modal-panel"
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.9, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 16 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              <div className="modal-header">
                <strong style={{ fontFamily: 'var(--font-display)' }}>
                  {previewProject.title}
                </strong>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  aria-label="Close preview"
                  onClick={() => setPreviewProject(null)}
                >
                  <X size={18} />
                </button>
              </div>
              <div className="modal-body">
                <img
                  src={previewProject.src}
                  alt={previewProject.title}
                  style={{ width: '100%', borderRadius: 10 }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
