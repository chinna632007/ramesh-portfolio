import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export default function Toast() {
  const { toast, dismissToast } = usePortfolio();

  const Icon =
    toast?.type === 'error'
      ? AlertCircle
      : toast?.type === 'info'
        ? Info
        : CheckCircle2;

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className={`toast-banner toast-${toast.type || 'success'}`}
        >
          <Icon size={18} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{toast.message}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'inherit',
              padding: 4,
              display: 'inline-flex',
            }}
          >
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
