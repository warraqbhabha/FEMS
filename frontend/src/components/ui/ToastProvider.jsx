import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import Toast from "./Toast";

const ToastContext = createContext(null);

const DEFAULT_DURATION = 3500;
const MAX_TOASTS = 5;

/**
 * ToastProvider — wraps the app, owns toast state.
 *
 * Use:
 *   const toast = useToast();
 *   toast.success("Saved");
 *   toast.error("Failed", { duration: 5000 });
 *   toast.info("Heads up");
 *   toast.dismiss(id);   // optional manual dismiss
 */
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const handle = timers.current.get(id);
    if (handle) {
      clearTimeout(handle);
      timers.current.delete(id);
    }
  }, []);

  const push = useCallback(
    (tone, message, opts = {}) => {
      const id =
        (typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `t_${Date.now()}_${Math.random().toString(36).slice(2)}`);
      const duration = opts.duration ?? DEFAULT_DURATION;
      setToasts((prev) => {
        const next = [...prev, { id, tone, message }];
        if (next.length > MAX_TOASTS) {
          const dropped = next.slice(0, next.length - MAX_TOASTS);
          for (const d of dropped) {
            const handle = timers.current.get(d.id);
            if (handle) {
              clearTimeout(handle);
              timers.current.delete(d.id);
            }
          }
          return next.slice(-MAX_TOASTS);
        }
        return next;
      });
      if (duration > 0) {
        const handle = setTimeout(() => dismiss(id), duration);
        timers.current.set(id, handle);
      }
      return id;
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      success: (msg, opts) => push("success", msg, opts),
      error: (msg, opts) => push("error", msg, opts),
      info: (msg, opts) => push("info", msg, opts),
      dismiss,
    }),
    [push, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {typeof document !== "undefined" &&
        createPortal(
          <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
            {toasts.map((t) => (
              <Toast
                key={t.id}
                tone={t.tone}
                message={t.message}
                onClose={() => dismiss(t.id)}
              />
            ))}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a <ToastProvider>");
  }
  return ctx;
};

export default ToastProvider;
