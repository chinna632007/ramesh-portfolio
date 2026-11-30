import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  clearStoredPortfolioData,
  cloneDefaults,
  loadPortfolioData,
  savePortfolioData,
} from '../services/storage';
import {
  clearAllMediaFiles,
  deleteMediaFile,
  listAllMediaFiles,
  saveMediaFile,
} from '../services/indexedDB';

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(() => loadPortfolioData());
  const [mediaMap, setMediaMap] = useState({});
  const [defaultResumeAvailable, setDefaultResumeAvailable] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const mediaUrlsRef = useRef({});

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3600);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  // Update document title dynamically from settings
  useEffect(() => {
    if (data?.settings?.siteTitle) {
      document.title = data.settings.siteTitle;
    }
  }, [data?.settings?.siteTitle]);

  // Hydrate media object URLs from IndexedDB on mount
  useEffect(() => {
    let active = true;
    async function hydrateMedia() {
      const files = await listAllMediaFiles();
      if (!active) return;
      const nextMap = {};
      for (const item of files) {
        if (item?.id && item?.blob) {
          const url = URL.createObjectURL(item.blob);
          nextMap[item.id] = {
            url,
            name: item.name,
            type: item.type,
            size: item.size,
            updatedAt: item.updatedAt,
          };
        }
      }
      mediaUrlsRef.current = nextMap;
      setMediaMap(nextMap);
    }
    hydrateMedia();

    return () => {
      active = false;
      Object.values(mediaUrlsRef.current).forEach((entry) => {
        if (entry?.url) URL.revokeObjectURL(entry.url);
      });
    };
  }, []);

  // Check if public/default-resume.pdf exists
  useEffect(() => {
    let active = true;
    const defaultPath = data?.resume?.defaultPublicPath || '/default-resume.pdf';
    async function checkDefaultResume() {
      try {
        const res = await fetch(defaultPath, { method: 'HEAD' });
        const contentType = res.headers.get('content-type') || '';
        if (active) {
          setDefaultResumeAvailable(res.ok && contentType.toLowerCase().includes('pdf'));
        }
      } catch {
        if (active) setDefaultResumeAvailable(false);
      }
    }
    checkDefaultResume();
    return () => {
      active = false;
    };
  }, [data?.resume?.defaultPublicPath]);

  const updateFullData = useCallback((nextData) => {
    const result = savePortfolioData(nextData);
    if (result.ok) {
      setData(result.data);
      return { ok: true, data: result.data };
    }
    return result;
  }, []);

  const updateSection = useCallback((sectionKey, value) => {
    let outcome = { ok: true };
    setData((prev) => {
      const next = { ...prev, [sectionKey]: value };
      const res = savePortfolioData(next);
      outcome = res;
      return res.ok ? res.data : prev;
    });
    return outcome;
  }, []);

  const uploadMedia = useCallback(async (id, blob, metadata = {}) => {
    const record = await saveMediaFile(id, blob, metadata);
    const url = URL.createObjectURL(blob);
    setMediaMap((prev) => {
      if (prev[id]?.url) {
        URL.revokeObjectURL(prev[id].url);
      }
      const next = {
        ...prev,
        [id]: {
          url,
          name: record.name,
          type: record.type,
          size: record.size,
          updatedAt: record.updatedAt,
        },
      };
      mediaUrlsRef.current = next;
      return next;
    });
    return { id, url, record };
  }, []);

  const removeMedia = useCallback(async (id) => {
    if (!id) return;
    await deleteMediaFile(id);
    setMediaMap((prev) => {
      if (!prev[id]) return prev;
      if (prev[id].url) URL.revokeObjectURL(prev[id].url);
      const next = { ...prev };
      delete next[id];
      mediaUrlsRef.current = next;
      return next;
    });
  }, []);

  const resetToDefaults = useCallback(async ({ clearMedia = true } = {}) => {
    clearStoredPortfolioData();
    if (clearMedia) {
      await clearAllMediaFiles();
      Object.values(mediaUrlsRef.current).forEach((entry) => {
        if (entry?.url) URL.revokeObjectURL(entry.url);
      });
      mediaUrlsRef.current = {};
      setMediaMap({});
    }
    const fresh = cloneDefaults();
    setData(fresh);
    return fresh;
  }, []);

  const resumeInfo = useMemo(() => {
    const customId = data?.resume?.fileId;
    const customEntry = customId ? mediaMap[customId] : null;
    if (customEntry?.url) {
      return {
        available: true,
        source: 'uploaded',
        url: customEntry.url,
        fileName: data.resume.fileName || customEntry.name || 'Dasari_Ramesh_Resume.pdf',
        size: customEntry.size,
        updatedAt: data.resume.updatedAt || customEntry.updatedAt,
      };
    }
    if (defaultResumeAvailable) {
      return {
        available: true,
        source: 'default',
        url: data?.resume?.defaultPublicPath || '/default-resume.pdf',
        fileName: 'Dasari_Ramesh_Resume.pdf',
        size: null,
        updatedAt: null,
      };
    }
    return {
      available: false,
      source: 'none',
      url: null,
      fileName: '',
      size: null,
      updatedAt: null,
    };
  }, [data?.resume, mediaMap, defaultResumeAvailable]);

  const value = useMemo(
    () => ({
      data,
      mediaMap,
      resumeInfo,
      toast,
      showToast,
      dismissToast,
      updateSection,
      updateFullData,
      uploadMedia,
      removeMedia,
      resetToDefaults,
    }),
    [
      data,
      mediaMap,
      resumeInfo,
      toast,
      showToast,
      dismissToast,
      updateSection,
      updateFullData,
      uploadMedia,
      removeMedia,
      resetToDefaults,
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider.');
  }
  return ctx;
}
