"use client";

import { createContext, useCallback, useContext, useState, useEffect } from "react";
import { CheckCircle2, AlertTriangle, XCircle, Info } from "lucide-react";

type ToastKind = "success" | "warn" | "danger" | "info";
type Toast = { id: number; kind: ToastKind; message: string };

type Ctx = { push: (kind: ToastKind, message: string) => void };
const ToastCtx = createContext<Ctx>({ push: () => {} });

let seq = 1;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((kind: ToastKind, message: string) => {
    const id = seq++;
    setToasts((prev) => [...prev, { id, kind, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div className="toast-viewport" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.kind}`}>
            <ToastIcon kind={t.kind} />
            <div>{t.message}</div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

function ToastIcon({ kind }: { kind: ToastKind }) {
  const props = { size: 18, strokeWidth: 2, className: "mt-[1px] flex-shrink-0" };
  switch (kind) {
    case "success":
      return <CheckCircle2 {...props} style={{ color: "var(--success)" }} />;
    case "warn":
      return <AlertTriangle {...props} style={{ color: "var(--warn)" }} />;
    case "danger":
      return <XCircle {...props} style={{ color: "var(--danger)" }} />;
    default:
      return <Info {...props} style={{ color: "var(--info)" }} />;
  }
}

export function useToast() {
  return useContext(ToastCtx);
}
