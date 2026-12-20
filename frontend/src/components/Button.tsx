import type { MouseEventHandler, ReactNode } from "react";
import { cn } from "../lib/utils";

interface ButtonProps {
  variant: "primary" | "secondary";
  children: ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "submit" | "reset";
  fullWidth?: boolean;
  loading?: boolean;
  title?: string;
  // Allow a className prop for external overrides
  className?: string;
}

const variantStyles = {
  primary:
    "bg-accent-solid text-text-on-accent hover:bg-accent-solid-hover disabled:bg-accent-solid/60",
  secondary:
    "border border-border-control bg-bg-control text-text-control hover:border-border-control-hover hover:bg-bg-control-hover",
};

export function Button({
  variant,
  children,
  onClick,
  type,
  fullWidth,
  loading,
  title,
  className,
}: ButtonProps) {
  return (
    <button
      type={type ?? "button"}
      onClick={onClick}
      disabled={loading}
      title={title}
      className={cn(
        "rounded-control inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-offset-2",
        variantStyles[variant],
        fullWidth && "w-full justify-center",
        loading && "cursor-not-allowed opacity-45",
        className,
      )}
    >
      {children}
    </button>
  );
}
