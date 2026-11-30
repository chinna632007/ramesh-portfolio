import { useState } from 'react';
import {
  Clock,
  ExternalLink,
  FolderGit2,
  Github,
  Maximize2,
  Server,
  Sparkles,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Reveal from './Reveal';

function ProjectLinks({ project }) {
  return (
    <div className="project-links">
      {project.liveDemoUrl ? (
        <a
          href={project.liveDemoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary btn-sm"
        >
          <ExternalLink size={15} />
          <span>View Live Demo</span>
        </a>
      ) : (
        <span className="badge badge-muted">
          <Clock size={13} />
          <span>Live Demo Coming Soon</span>
        </span>
      )}

      {project.frontendRepoUrl && (
        <a
          href={project.frontendRepoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary btn-sm"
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
          className="btn btn-secondary btn-sm"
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
          className="btn btn-secondary btn-sm"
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
          className="btn btn-ghost btn-sm"
        >
          <FolderGit2 size={15} />
          <span>{project.extraRepoLabel || 'Related Repo'}</span>
        </a>
      )}
    </div>
  );
}

export default function Projects() {
  const { data, mediaMap } = usePortfolio();
  const [previewProject, setPreviewProject] = useState(null);

  const projects = data.projects || [];
  const featuredIndex = projects.findIndex((p) => p.featured);
  const featuredProject = featuredIndex >= 0 ? projects[featuredIndex] : projects[0];
  const otherProjects = projects.filter((p) => p.id !== featuredProject?.id);

  const resolveImage = (project) => {
    if (project.imageId && mediaMap[project.imageId]?.url) {
      return mediaMap[project.imageId].url;
    }
    return project.imageUrl || '/images/project-polling.svg';
  };

  return (
    <section id="projects" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">03 / Featured Projects</span>
            <h2 className="section-title">Real-World Full-Stack &amp; Web Applications</h2>
            <p className="section-subtitle">
              Every project below links directly to its verified GitHub repository with features grounded in the actual source code.
            </p>
          </div>
        </Reveal>

        {featuredProject && (
          <Reveal delay={0.05}>
            <article className="card card-interactive featured-project-card">
              <div className="project-media-wrap">
                <img
                  src={resolveImage(featuredProject)}
                  alt={`${featuredProject.title} application preview`}
                  className="project-media-img"
                  loading="lazy"
                />
                <span className="project-featured-tag">
                  <Sparkles size={13} />
                  <span>Featured Project</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPreviewProject({
                      title: featuredProject.title,
                      src: resolveImage(featuredProject),
                    })
                  }
                  aria-label={`Preview ${featuredProject.title} screenshot`}
                  className="btn btn-secondary btn-icon"
                  style={{
                    position: 'absolute',
                    right: 14,
                    bottom: 14,
                    background: 'rgba(7, 7, 12, 0.82)',
                  }}
                >
                  <Maximize2 size={16} />
                </button>
              </div>

              <div className="project-body">
                <div>
                  <h3 className="project-title">{featuredProject.title}</h3>
                  {featuredProject.subtitle && (
                    <p className="project-subtitle">{featuredProject.subtitle}</p>
                  )}
                </div>

                <p className="project-desc">{featuredProject.shortDescription}</p>

                {featuredProject.highlights?.length > 0 && (
                  <ul className="project-highlights">
                    {featuredProject.highlights.map((point, idx) => (
                      <li key={idx}>{point}</li>
                    ))}
                  </ul>
                )}

                <div className="tech-tags" aria-label="Technologies used">
                  {(featuredProject.technologies || []).map((tech) => (
                    <span key={tech} className="tech-tag">
                      {tech}
                    </span>
                  ))}
                </div>

                <ProjectLinks project={featuredProject} />
              </div>
            </article>
          </Reveal>
        )}

        {otherProjects.length > 0 && (
          <div className="projects-grid">
            {otherProjects.map((project, index) => (
              <Reveal key={project.id} delay={0.08 + index * 0.06}>
                <article className="card card-interactive project-card" style={{ height: '100%' }}>
                  <div className="project-media-wrap">
                    <img
                      src={resolveImage(project)}
                      alt={`${project.title} preview`}
                      className="project-media-img"
                      loading="lazy"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewProject({
                          title: project.title,
                          src: resolveImage(project),
                        })
                      }
                      aria-label={`Preview ${project.title} screenshot`}
                      className="btn btn-secondary btn-icon"
                      style={{
                        position: 'absolute',
                        right: 12,
                        bottom: 12,
                        background: 'rgba(7, 7, 12, 0.82)',
                      }}
                    >
                      <Maximize2 size={15} />
                    </button>
                  </div>

                  <div className="project-body" style={{ flex: 1 }}>
                    <div>
                      <h3 className="project-title" style={{ fontSize: '1.22rem' }}>
                        {project.title}
                      </h3>
                      {project.subtitle && (
                        <p className="project-subtitle">{project.subtitle}</p>
                      )}
                    </div>

                    <p className="project-desc">{project.shortDescription}</p>

                    {project.highlights?.length > 0 && (
                      <ul className="project-highlights">
                        {project.highlights.map((point, idx) => (
                          <li key={idx}>{point}</li>
                        ))}
                      </ul>
                    )}

                    <div className="tech-tags">
                      {(project.technologies || []).map((tech) => (
                        <span key={tech} className="tech-tag">
                          {tech}
                        </span>
                      ))}
                    </div>

                    <ProjectLinks project={project} />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {previewProject && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={previewProject.title}
          onClick={() => setPreviewProject(null)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong style={{ fontFamily: 'var(--font-display)' }}>{previewProject.title}</strong>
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
          </div>
        </div>
      )}
    </section>
  );
}
