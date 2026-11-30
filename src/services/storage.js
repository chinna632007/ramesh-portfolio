import { defaultPortfolioData, PORTFOLIO_SCHEMA_VERSION } from '../data/defaultPortfolioData.js';

export function sanitizeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

export function cloneDefaults() {
  return JSON.parse(JSON.stringify(defaultPortfolioData));
}

function mergeWithDefaults(parsed) {
  const base = cloneDefaults();
  if (!parsed || typeof parsed !== 'object') return base;

  return {
    schemaVersion: PORTFOLIO_SCHEMA_VERSION,
    settings: {
      ...base.settings,
      ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
      typingTitles:
        Array.isArray(parsed.settings?.typingTitles) && parsed.settings.typingTitles.length > 0
          ? parsed.settings.typingTitles.map((t) => String(t).trim()).filter(Boolean)
          : base.settings.typingTitles,
      sectionVisibility: {
        ...base.settings.sectionVisibility,
        ...(parsed.settings?.sectionVisibility || {}),
      },
    },
    profile: {
      ...base.profile,
      ...(parsed.profile && typeof parsed.profile === 'object' ? parsed.profile : {}),
      aboutParagraphs:
        Array.isArray(parsed.profile?.aboutParagraphs) && parsed.profile.aboutParagraphs.length > 0
          ? parsed.profile.aboutParagraphs.map((p) => String(p))
          : base.profile.aboutParagraphs,
    },
    skills: Array.isArray(parsed.skills) ? parsed.skills : base.skills,
    projects: Array.isArray(parsed.projects) ? parsed.projects : base.projects,
    experience: Array.isArray(parsed.experience) ? parsed.experience : base.experience,
    education: Array.isArray(parsed.education) ? parsed.education : base.education,
    certifications: Array.isArray(parsed.certifications)
      ? parsed.certifications
      : base.certifications,
    resume: {
      ...base.resume,
      ...(parsed.resume && typeof parsed.resume === 'object' ? parsed.resume : {}),
    },
  };
}

export function validatePortfolioImport(rawJson) {
  let parsed;
  try {
    parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
  } catch {
    return { valid: false, error: 'Invalid JSON syntax. Please select a valid portfolio backup file.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, error: 'Backup file must contain a JSON object.' };
  }

  if (!parsed.profile || typeof parsed.profile !== 'object' || !parsed.profile.name) {
    return { valid: false, error: 'Backup is missing required profile information (profile.name).' };
  }

  const arrayKeys = ['skills', 'projects', 'experience', 'education', 'certifications'];
  for (const key of arrayKeys) {
    if (parsed[key] !== undefined && !Array.isArray(parsed[key])) {
      return { valid: false, error: `Invalid format: "${key}" must be an array.` };
    }
  }

  // Sanitize all external URLs before accepting
  const sanitized = mergeWithDefaults(parsed);
  sanitized.profile.githubUrl = sanitizeUrl(sanitized.profile.githubUrl);
  sanitized.profile.linkedinUrl = sanitizeUrl(sanitized.profile.linkedinUrl);

  sanitized.projects = sanitized.projects.map((p, idx) => ({
    id: p.id || `proj-${Date.now()}-${idx}`,
    title: String(p.title || 'Untitled Project').trim(),
    subtitle: String(p.subtitle || '').trim(),
    featured: Boolean(p.featured),
    published: p.published !== false,
    shortDescription: String(p.shortDescription || '').trim(),
    highlights: Array.isArray(p.highlights)
      ? p.highlights.map((h) => String(h).trim()).filter(Boolean)
      : [],
    technologies: Array.isArray(p.technologies)
      ? p.technologies.map((t) => String(t).trim()).filter(Boolean)
      : [],
    imageUrl: sanitizeUrl(p.imageUrl || ''),
    imageId: p.imageId || null,
    liveDemoUrl: sanitizeUrl(p.liveDemoUrl || ''),
    frontendRepoUrl: sanitizeUrl(p.frontendRepoUrl || ''),
    backendRepoUrl: sanitizeUrl(p.backendRepoUrl || ''),
    repoUrl: sanitizeUrl(p.repoUrl || ''),
    extraRepoUrl: sanitizeUrl(p.extraRepoUrl || ''),
    extraRepoLabel: String(p.extraRepoLabel || '').trim(),
  }));

  sanitized.skills = sanitized.skills.map((s, idx) => ({
    id: s.id || `skill-${Date.now()}-${idx}`,
    name: String(s.name || '').trim(),
    category: String(s.category || 'Frontend').trim(),
    proficiency:
      s.proficiency === null || s.proficiency === '' || s.proficiency === undefined
        ? null
        : Math.min(100, Math.max(0, Number(s.proficiency) || 0)),
    published: s.published !== false,
  })).filter((s) => s.name);

  return { valid: true, data: sanitized };
}

export function downloadPortfolioJson(data) {
  const exportPayload = {
    ...data,
    exportedAt: new Date().toISOString(),
    note: 'Text and structured portfolio backup. Uploaded assets stay in the configured object storage and are not embedded.',
  };
  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `ramesh-portfolio-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
