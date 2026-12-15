import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/cn";

interface AlertBannerProps {
  variant?: "error" | "success";
  message: string;
  className?: string;
}

export function AlertBanner({
  variant = "error",
  message,
  className,
}: AlertBannerProps) {
  const isError = variant === "error";
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-2.5 border px-3 py-2.5 text-sm",
        isError
          ? "border-destructive/60 bg-destructive/10 text-red-300"
          : "border-primary/50 bg-primary/10 text-primary",
        className,
      )}
    >
      {isError ? (
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-400" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
      )}
      <span>{message}</span>
    </div>
  );
}
