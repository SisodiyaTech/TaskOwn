import React, { createContext, useContext, useState, useCallback } from "react";
import { X, CheckCircle, AlertTriangle, AlertCircle, Info } from "lucide-react";

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    const newToast = { id, message, type };

    setToasts((prev) => [...prev, newToast]);

    // Auto dismiss after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, [removeToast]);

  const success = useCallback((msg) => showToast(msg, "success"), [showToast]);
  const error = useCallback((msg) => showToast(msg, "error"), [showToast]);
  const warning = useCallback((msg) => showToast(msg, "warning"), [showToast]);
  const info = useCallback((msg) => showToast(msg, "info"), [showToast]);

  const value = { success, error, warning, info };

  return (
    <ToastContext.Provider value={value}>
      {children}
      
      {/* Toast Portal/Container */}
      <div className="fixed right-4 bottom-4 z-50 flex flex-col gap-2 max-w-md w-full pointer-events-none px-4 md:px-0">
        {toasts.map((toast) => {
          let bgClass = "bg-slate-900 border-slate-800 text-slate-100";
          let Icon = Info;
          let iconColor = "text-blue-400";

          if (toast.type === "success") {
            bgClass = "bg-slate-900/95 border-emerald-500/30 text-slate-100";
            Icon = CheckCircle;
            iconColor = "text-emerald-400";
          } else if (toast.type === "error") {
            bgClass = "bg-slate-900/95 border-rose-500/30 text-slate-100";
            Icon = AlertCircle;
            iconColor = "text-rose-400";
          } else if (toast.type === "warning") {
            bgClass = "bg-slate-900/95 border-amber-500/30 text-slate-100";
            Icon = AlertTriangle;
            iconColor = "text-amber-400";
          }

          return (
            <div
              key={toast.id}
              className={`glass flex items-start gap-3 p-4 rounded-xl border shadow-lg pointer-events-auto animate-in slide-in-from-bottom duration-300 ${bgClass}`}
              role="alert"
            >
              <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColor}`} />
              <div className="flex-1 font-outfit text-sm font-medium">
                {toast.message}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-200 transition-colors p-0.5 rounded-lg hover:bg-slate-800/50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};
