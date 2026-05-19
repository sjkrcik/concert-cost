"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";

type Props = {
  type: "error" | "success" | "info";
  message: string;
  title?: string;
  onDismiss?: () => void;
  action?: React.ReactNode;
};

const styles = {
  error: "alert-error",
  success: "alert-success",
  info: "alert-info",
};

const icons = {
  error: AlertCircle,
  success: CheckCircle2,
  info: AlertCircle,
};

export function AlertBanner({
  type,
  message,
  title,
  onDismiss,
  action,
}: Props) {
  const Icon = icons[type];

  return (
    <div
      role="alert"
      className={`alert ${styles[type]} alert-enter shadow-sm`}
    >
      <Icon className="h-5 w-5 shrink-0" />
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold text-sm">{title}</p>}
        <p className={`text-sm ${title ? "opacity-90" : ""}`}>{message}</p>
        {action && <div className="mt-2">{action}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          className="btn btn-ghost btn-xs btn-circle"
          onClick={onDismiss}
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
