"use client";

import { CircleAlert, Info, TriangleAlert, X } from "lucide-react";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { Button } from "@/ui/atoms/button";

type SnackbarVariant = "error" | "info" | "warning";

interface SnackbarOptions {
  duration?: number;
  message: string;
  variant: SnackbarVariant;
}

interface SnackbarContextValue {
  error: (message: string, duration?: number) => void;
  info: (message: string, duration?: number) => void;
  showSnackbar: (options: SnackbarOptions) => void;
  warning: (message: string, duration?: number) => void;
}

const SnackbarContext = createContext<SnackbarContextValue | null>(null);

const snackbarStyles = {
  error: {
    icon: CircleAlert,
    className: "border-red-300 bg-red-50 text-red-950",
  },
  info: {
    icon: Info,
    className: "border-brand/30 bg-brand/10 text-foreground",
  },
  warning: {
    icon: TriangleAlert,
    className: "border-amber-300 bg-amber-50 text-amber-950",
  },
} satisfies Record<SnackbarVariant, { className: string; icon: typeof Info }>;

const DEFAULT_DURATION = 5_000;

export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [snackbar, setSnackbar] = useState<SnackbarOptions | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    setSnackbar(null);
  }, []);

  const showSnackbar = useCallback(
    (options: SnackbarOptions) => {
      dismiss();
      setSnackbar(options);
      timeoutRef.current = setTimeout(
        dismiss,
        options.duration ?? DEFAULT_DURATION,
      );
    },
    [dismiss],
  );

  useEffect(() => dismiss, [dismiss]);

  const contextValue: SnackbarContextValue = {
    error: (message, duration) =>
      showSnackbar({ duration, message, variant: "error" }),
    info: (message, duration) =>
      showSnackbar({ duration, message, variant: "info" }),
    showSnackbar,
    warning: (message, duration) =>
      showSnackbar({ duration, message, variant: "warning" }),
  };

  const style = snackbar ? snackbarStyles[snackbar.variant] : null;
  const Icon = style?.icon;

  return (
    <SnackbarContext.Provider value={contextValue}>
      {children}
      {snackbar && Icon ? (
        <div
          aria-live={snackbar.variant === "error" ? "assertive" : "polite"}
          className="pointer-events-none fixed inset-x-4 bottom-4 z-20 flex justify-center sm:left-auto sm:right-6 sm:top-6 sm:bottom-auto sm:justify-end"
          data-slot="snackbar-region"
        >
          <div
            className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-control border p-4 shadow-control ${style.className}`}
            data-slot="snackbar"
            role={snackbar.variant === "error" ? "alert" : "status"}
          >
            <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <p className="flex-1 text-sm font-semibold leading-5">
              {snackbar.message}
            </p>
            <Button
              aria-label="Fechar mensagem"
              className="-mr-1 -mt-1 shrink-0 hover:bg-black/10"
              onClick={dismiss}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <X aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </SnackbarContext.Provider>
  );
}

export function useSnackbar() {
  const context = useContext(SnackbarContext);

  if (!context) {
    throw new Error("useSnackbar deve ser usado dentro de SnackbarProvider.");
  }

  return context;
}
