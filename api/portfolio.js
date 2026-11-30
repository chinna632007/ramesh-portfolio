import { requireOwner, verifyOwnerSession } from './_lib/auth.js';
import { loadPortfolioData, persistPortfolioData } from './_lib/db.js';
import { readJsonBody, requireSameOrigin, sendJson } from './_lib/http.js';
import { defaultPortfolioData } from '../src/data/defaultPortfolioData.js';

function sanitizeUrl(url) {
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

function cleanText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function cleanStringList(value, itemLimit, maxLength) {
  return Array.isArray(value)
    ? value
        .filter((item) => typeof item === 'string')
        .slice(0, itemLimit)
        .map((item) => item.trim().slice(0, maxLength))
        .filter(Boolean)
    : [];
}

function cleanRecords(value, normalize) {
  return Array.isArray(value)
    ? value
        .slice(0, 100)
        .filter((item) => item && typeof item === 'object' && !Array.isArray(item))
        .map(normalize)
    : [];
}

function validateAndSanitize(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, error: 'Invalid payload: expected JSON object.' };
  }

  const base = JSON.parse(JSON.stringify(defaultPortfolioData));
  const rawProfile =
    payload.profile && typeof payload.profile === 'object' && !Array.isArray(payload.profile)
      ? payload.profile
      : {};
  const rawSettings =
    payload.settings && typeof payload.settings === 'object' && !Array.isArray(payload.settings)
      ? payload.settings
      : {};
  const rawSectionVisibility =
    rawSettings.sectionVisibility &&
    typeof rawSettings.sectionVisibility === 'object' &&
    !Array.isArray(rawSettings.sectionVisibility)
      ? rawSettings.sectionVisibility
      : {};
  const sectionVisibility = Object.fromEntries(
    Object.keys(base.settings.sectionVisibility).map((key) => [
      key,
      typeof rawSectionVisibility[key] === 'boolean'
        ? rawSectionVisibility[key]
        : base.settings.sectionVisibility[key],
    ])
  );

  const profile = {
    ...base.profile,
    ...rawProfile,
    name: cleanText(rawProfile.name || base.profile.name, 100),
    title: cleanText(rawProfile.title || base.profile.title, 120),
    educationSummary: cleanText(rawProfile.educationSummary, 200),
    location: cleanText(rawProfile.location, 150),
    email: cleanText(rawProfile.email, 100),
    phone: cleanText(rawProfile.phone, 30),
    showPhone: rawProfile.showPhone === true,
    githubUrl: sanitizeUrl(rawProfile.githubUrl),
    githubUsername: cleanText(rawProfile.githubUsername, 60),
    linkedinName: cleanText(rawProfile.linkedinName, 100),
    linkedinUrl: sanitizeUrl(rawProfile.linkedinUrl),
    careerObjective: cleanText(rawProfile.careerObjective, 1000),
    dob: cleanText(rawProfile.dob || base.profile.dob, 60),
    gender: cleanText(rawProfile.gender || base.profile.gender, 40),
    fatherName: cleanText(rawProfile.fatherName || base.profile.fatherName, 100),
    nationality: cleanText(rawProfile.nationality || base.profile.nationality, 60),
    languages: Array.isArray(rawProfile.languages)
      ? cleanStringList(rawProfile.languages, 10, 50)
      : base.profile.languages,
    fullAddress: cleanText(rawProfile.fullAddress || base.profile.fullAddress, 250),
    declaration: cleanText(rawProfile.declaration || base.profile.declaration, 1000),
    declarationDate: cleanText(rawProfile.declarationDate || base.profile.declarationDate, 50),
    declarationPlace: cleanText(rawProfile.declarationPlace || base.profile.declarationPlace, 100),
    aboutParagraphs: Array.isArray(rawProfile.aboutParagraphs)
      ? cleanStringList(rawProfile.aboutParagraphs, 50, 2000)
      : base.profile.aboutParagraphs,
    profileImageUrl: sanitizeUrl(rawProfile.profileImageUrl || rawProfile.imageUrl || ''),
  };

  if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
    return { valid: false, error: 'Profile email address is invalid.' };
  }

  const settings = {
    ...base.settings,
    ...rawSettings,
    siteTitle: cleanText(rawSettings.siteTitle || base.settings.siteTitle, 150),
    logoText: cleanText(rawSettings.logoText || base.settings.logoText, 60),
    heroBadge: cleanText(rawSettings.heroBadge, 150),
    heroGreeting: cleanText(rawSettings.heroGreeting || "Hi, I'm", 60),
    heroIntro: cleanText(rawSettings.heroIntro, 500),
    typingTitles: Array.isArray(rawSettings.typingTitles)
      ? cleanStringList(rawSettings.typingTitles, 20, 80)
      : base.settings.typingTitles,
    accentColor: cleanText(rawSettings.accentColor || base.settings.accentColor || 'violet', 30),
    enableParticles:
      rawSettings.enableParticles !== undefined
        ? Boolean(rawSettings.enableParticles)
        : base.settings.enableParticles,
    sectionVisibility,
  };

  const skills = Array.isArray(payload.skills)
    ? cleanRecords(payload.skills, (skill, idx) => ({
          id: cleanText(skill.id, 120) || `skill-${Date.now()}-${idx}`,
          name: cleanText(skill.name, 80),
          category: cleanText(skill.category || 'Frontend', 80),
          proficiency:
            skill.proficiency === null ||
            skill.proficiency === '' ||
            skill.proficiency === undefined
              ? null
              : Math.min(100, Math.max(0, Number(skill.proficiency) || 0)),
          published: skill.published !== false,
        }))
        .filter((skill) => skill.name)
    : base.skills;

  const projects = Array.isArray(payload.projects)
    ? cleanRecords(payload.projects, (project, idx) => ({
          id: cleanText(project.id, 120) || `proj-${Date.now()}-${idx}`,
          title: cleanText(project.title || 'Untitled Project', 150),
          subtitle: cleanText(project.subtitle, 200),
          featured: Boolean(project.featured),
          published: project.published !== false,
          shortDescription: cleanText(project.shortDescription, 800),
          highlights: cleanStringList(project.highlights, 40, 500),
          technologies: cleanStringList(project.technologies, 40, 60),
          imageUrl: sanitizeUrl(project.imageUrl),
          liveDemoUrl: sanitizeUrl(project.liveDemoUrl),
          frontendRepoUrl: sanitizeUrl(project.frontendRepoUrl),
          backendRepoUrl: sanitizeUrl(project.backendRepoUrl),
          repoUrl: sanitizeUrl(project.repoUrl),
          extraRepoUrl: sanitizeUrl(project.extraRepoUrl),
          extraRepoLabel: cleanText(project.extraRepoLabel, 60),
        }))
        .filter((project) => project.title)
    : base.projects;

  const experience = Array.isArray(payload.experience)
    ? cleanRecords(payload.experience, (item, idx) => ({
        id: cleanText(item.id, 120) || `exp-${Date.now()}-${idx}`,
        organization: cleanText(item.organization, 150),
        position: cleanText(item.position, 150),
        duration: cleanText(item.duration, 100),
        technologies: cleanStringList(item.technologies, 40, 60),
        highlights: cleanStringList(item.highlights, 40, 500),
        published: item.published !== false,
      }))
    : base.experience;
  const education = Array.isArray(payload.education)
    ? cleanRecords(payload.education, (item, idx) => ({
        id: cleanText(item.id, 120) || `edu-${Date.now()}-${idx}`,
        degree: cleanText(item.degree, 150),
        institution: cleanText(item.institution, 150),
        statusOrYear: cleanText(item.statusOrYear, 100),
        summaryScore: cleanText(item.summaryScore, 100),
        details: cleanRecords(item.details, (detail) => ({
          label: cleanText(detail.label, 100),
          value: cleanText(detail.value, 100),
        })).slice(0, 40),
        published: item.published !== false,
      }))
    : base.education;
  const certifications = Array.isArray(payload.certifications)
    ? cleanRecords(payload.certifications, (item, idx) => ({
        id: cleanText(item.id, 120) || `cert-${Date.now()}-${idx}`,
        title: cleanText(item.title, 150),
        description: cleanText(item.description, 500),
        fileUrl: sanitizeUrl(item.fileUrl || item.url),
        fileName: cleanText(item.fileName, 200),
        fileType: cleanText(item.fileType, 100),
        published: item.published !== false,
      }))
    : base.certifications;
  const rawResume =
    payload.resume && typeof payload.resume === 'object' && !Array.isArray(payload.resume)
      ? payload.resume
      : {};
  const resume = {
    ...base.resume,
    fileUrl: sanitizeUrl(rawResume.fileUrl),
    fileName: cleanText(rawResume.fileName, 200),
    fileSize: Number.isFinite(Number(rawResume.fileSize))
      ? Math.min(3 * 1024 * 1024, Math.max(0, Number(rawResume.fileSize)))
      : null,
    updatedAt: cleanText(rawResume.updatedAt, 40) || null,
    defaultPublicPath: sanitizeUrl(rawResume.defaultPublicPath),
  };

  return {
    valid: true,
    data: {
      schemaVersion: 1,
      settings,
      profile,
      skills,
      projects,
      experience,
      education,
      certifications,
      resume,
      updatedAt: new Date().toISOString(),
    },
  };
}

function projectPublicData(data) {
  const visibility = data.settings?.sectionVisibility || {};
  const publicData = {
    ...data,
    profile: {
      ...data.profile,
      phone: data.profile?.showPhone ? data.profile.phone : '',
      ...(visibility.about === false
        ? { aboutParagraphs: [], careerObjective: '' }
        : {}),
      ...(visibility.contact === false
        ? { email: '', phone: '', showPhone: false, linkedinUrl: '' }
        : {}),
    },
  };

  for (const [section, visibilityKey] of [
    ['skills', 'skills'],
    ['projects', 'projects'],
    ['experience', 'experience'],
    ['education', 'education'],
    ['certifications', 'certifications'],
  ]) {
    publicData[section] =
      visibility[visibilityKey] === false
        ? []
        : (data[section] || []).filter((item) => item.published !== false);
  }

  if (visibility.resume === false) {
    publicData.resume = { ...data.resume, fileUrl: '', fileName: '' };
  }

  return publicData;
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const result = await loadPortfolioData();
    const owner = verifyOwnerSession(req);
    const data = owner.authenticated ? result.data : projectPublicData(result.data);
    return sendJson(res, 200, {
      ok: true,
      data,
      meta: {
        source: result.source,
        dbConnected: result.dbConnected,
        error: result.error ? 'Portfolio data is temporarily using default content.' : undefined,
      },
    });
  }

  if (req.method === 'PUT') {
    if (!requireSameOrigin(req, res)) return;
    const owner = requireOwner(req, res);
    if (!owner) return; // 401 already sent

    const body = await readJsonBody(req);
    const validation = validateAndSanitize(body);
    if (!validation.valid) {
      return sendJson(res, 400, { ok: false, error: validation.error });
    }

    const saveResult = await persistPortfolioData(validation.data);
    if (!saveResult.success) {
      return sendJson(res, saveResult.dbConnected ? 500 : 503, {
        ok: false,
        error: saveResult.error || 'Portfolio changes could not be saved.',
      });
    }
    return sendJson(res, 200, {
      ok: true,
      data: validation.data,
      meta: {
        dbConnected: saveResult.dbConnected,
      },
    });
  }

  return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
}
