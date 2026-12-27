import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);
const VISIBLE_MS = 5000;

const styles = {
  success: 'border-l-green-600',
  error: 'border-l-red-600',
};

// Short messages in the corner of the screen: showToast('Event deleted.')
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const hideToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = Date.now() + Math.random();
      // Several requests can fail for the same reason, so show each message only once.
      setToasts((current) =>
        current.some((toast) => toast.message === message) ? current : [...current, { id, message, type }]
      );
      setTimeout(() => hideToast(id), VISIBLE_MS);
    },
    [hideToast]
  );

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 space-y-2 sm:left-auto sm:w-96 print:hidden"
      >
        <AnimatePresence>
          {toasts.map(({ id, message, type }) => (
            <m.div
              key={id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto flex items-start justify-between gap-3 rounded-md border border-l-4 border-slate-200 bg-white p-4 text-sm shadow-lg ${styles[type]}`}
            >
              <p className="min-w-0 break-words text-slate-900">{message}</p>
              <button
                type="button"
                onClick={() => hideToast(id)}
                className="shrink-0 font-medium text-slate-500 hover:text-slate-900"
              >
                Dismiss
              </button>
            </m.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
