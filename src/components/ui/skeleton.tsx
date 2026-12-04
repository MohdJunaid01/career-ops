import * as React from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-[var(--bg-elevated)]",
        className
      )}
    />
  );
}

export function StateNotice({
  tone = "info",
  title,
  description,
  action,
  className,
}: {
  tone?: "info" | "error" | "success" | "warning";
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  const Icon =
    tone === "error"
      ? AlertCircle
      : tone === "success"
        ? CheckCircle2
        : Info;

  const toneClasses = {
    info: "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)]",
    error:
      "border-[var(--status-danger)]/35 bg-[var(--status-danger-bg)] text-[var(--status-danger)]",
    success:
      "border-[var(--status-success)]/35 bg-[var(--status-success-bg)] text-[var(--status-success)]",
    warning:
      "border-[var(--status-warning)]/35 bg-[var(--status-warning-bg)] text-[var(--status-warning)]",
  }[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4 text-xs",
        toneClasses,
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">{title}</p>
          {description && (
            <p className="mt-0.5 text-[var(--text-secondary)]">{description}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}
