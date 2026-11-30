import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { defaultPortfolioData } from '../data/defaultPortfolioData.js';
import { applyThemePreset } from '../data/themePresets.js';
import {
  fetchPortfolio,
  savePortfolio,
  checkAdminAuth,
  logoutAdmin,
} from '../services/api.js';

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(defaultPortfolioData);
  const [loading, setLoading] = useState(true);
  const [systemStatus, setSystemStatus] = useState(null);
  const [adminUser, setAdminUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // In-place live editor state
  const [isEditMode, setIsEditMode] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4500);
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

  // Apply theme preset dynamically
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ramesh_theme_accent');
      const target = saved || data?.settings?.accentColor || 'violet';
      applyThemePreset(target);
    } catch {
      applyThemePreset(data?.settings?.accentColor || 'violet');
    }
  }, [data?.settings?.accentColor]);

  // Reload owner-only fields after authentication; public reads omit hidden contact data.
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetchPortfolio();
        if (active && res.ok && res.data) {
          setData(res.data);
          if (res.meta) {
            setSystemStatus((prev) => ({ ...prev, ...res.meta }));
          }
        }
      } catch (err) {
        console.warn('Could not load portfolio from API; using defaults:', err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [adminUser]);

  // Verify admin authentication state on mount
  const refreshAuth = useCallback(async () => {
    try {
      const res = await checkAdminAuth();
      if (res.authenticated) {
        setAdminUser(res.user);
        if (res.system) {
          setSystemStatus((prev) => ({ ...prev, ...res.system }));
        }
        return { authenticated: true, user: res.user };
      }
      setAdminUser(null);
      return { authenticated: false };
    } catch {
      setAdminUser(null);
      return { authenticated: false };
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  useEffect(() => {
    const handleExpiredSession = () => {
      setAdminUser(null);
      setAuthChecked(true);
      setIsEditMode(false);
      showToast('Your owner session expired. Please sign in again.', 'error');
    };
    window.addEventListener('owner-session-expired', handleExpiredSession);
    return () => window.removeEventListener('owner-session-expired', handleExpiredSession);
  }, [showToast]);

  const handleLogout = useCallback(async () => {
    const result = await logoutAdmin();
    if (!result.ok) {
      showToast('Sign-out request failed. Please try again.', 'error');
      return;
    }
    setAdminUser(null);
    setIsEditMode(false);
    setPreviewMode(false);
    showToast('Signed out of customization mode.', 'info');
  }, [showToast]);

  const toggleEditMode = useCallback(() => {
    if (isEditMode) {
      handleLogout();
    } else if (adminUser) {
      setIsEditMode(true);
    } else {
      setLoginModalOpen(true);
    }
  }, [isEditMode, adminUser, handleLogout]);

  const openLoginModal = useCallback(() => {
    setLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
  }, []);

  // Update in-memory portfolio data interactively (marks hasUnsavedChanges)
  const updatePortfolioData = useCallback((updater) => {
    setData((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      return next;
    });
    setHasUnsavedChanges(true);
  }, []);

  // Save full portfolio to database
  const saveAllChanges = useCallback(async () => {
    setIsSaving(true);
    try {
      const res = await savePortfolio(data);
      if (res.ok) {
        setData(res.data);
        setHasUnsavedChanges(false);
        showToast('All portfolio changes persisted to database!', 'success');
        return { ok: true, data: res.data };
      }
      showToast(res.error || 'Failed to persist changes.', 'error');
      return { ok: false, error: res.error };
    } catch (err) {
      showToast(err.message || 'Error saving portfolio.', 'error');
      return { ok: false, error: err.message };
    } finally {
      setIsSaving(false);
    }
  }, [data, showToast]);

  // Revert unsaved draft changes
  const revertChanges = useCallback(async () => {
    try {
      const res = await fetchPortfolio();
      if (res.ok && res.data) {
        setData(res.data);
        setHasUnsavedChanges(false);
        showToast('Reverted to saved database state.', 'info');
      }
    } catch (err) {
      showToast('Could not reload saved data.', 'error');
    }
  }, [showToast]);

  const updateFullData = useCallback(
    async (nextData) => {
      const res = await savePortfolio(nextData);
      if (res.ok) {
        setData(res.data);
        setHasUnsavedChanges(false);
        showToast('Portfolio changes saved to database.', 'success');
        return { ok: true, data: res.data };
      }
      showToast(res.error || 'Failed to save portfolio to database.', 'error');
      return { ok: false, error: res.error };
    },
    [showToast]
  );

  const updateSection = useCallback(
    async (sectionKey, value) => {
      const nextData = {
        ...data,
        [sectionKey]: value,
      };
      const res = await savePortfolio(nextData);
      if (res.ok) {
        setData(res.data);
        setHasUnsavedChanges(false);
        showToast('Section changes saved.', 'success');
        return { ok: true, data: res.data };
      }
      showToast(res.error || 'Failed to persist changes.', 'error');
      return { ok: false, error: res.error };
    },
    [data, showToast]
  );

  const resumeInfo = useMemo(() => {
    const defaultPath = data?.resume?.defaultPublicPath || '';
    const customUrl = data?.resume?.fileUrl;

    if (customUrl) {
      return {
        available: true,
        source: 'uploaded',
        url: customUrl,
        fileName: data.resume.fileName || 'Dasari_Ramesh_Resume.pdf',
        size: data.resume.fileSize || null,
        updatedAt: data.resume.updatedAt || null,
      };
    }

    return {
      available: Boolean(defaultPath),
      source: defaultPath ? 'default' : 'none',
      url: defaultPath,
      fileName: 'Dasari_Ramesh_Resume.pdf',
      size: null,
      updatedAt: null,
    };
  }, [data?.resume]);

  const value = useMemo(
    () => ({
      data,
      loading,
      systemStatus,
      adminUser,
      authChecked,
      resumeInfo,
      toast,
      showToast,
      dismissToast,
      updateSection,
      updateFullData,
      refreshAuth,
      handleLogout,
      setAdminUser,
      // In-place live editor helpers
      isEditMode,
      setIsEditMode,
      previewMode,
      setPreviewMode,
      loginModalOpen,
      setLoginModalOpen,
      openLoginModal,
      closeLoginModal,
      toggleEditMode,
      hasUnsavedChanges,
      isSaving,
      updatePortfolioData,
      saveAllChanges,
      revertChanges,
    }),
    [
      data,
      loading,
      systemStatus,
      adminUser,
      authChecked,
      resumeInfo,
      toast,
      showToast,
      dismissToast,
      updateSection,
      updateFullData,
      refreshAuth,
      handleLogout,
      isEditMode,
      previewMode,
      loginModalOpen,
      openLoginModal,
      closeLoginModal,
      toggleEditMode,
      hasUnsavedChanges,
      isSaving,
      updatePortfolioData,
      saveAllChanges,
      revertChanges,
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
