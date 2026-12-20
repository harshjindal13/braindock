import * as React from "react";
import { forwardRef, useId } from "react";
import { cn } from "../lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ error, className, "aria-describedby": describedBy, ...props }, ref) => {
    const errorId = useId();

    return (
      <div className="flex flex-col gap-1">
        <input
          ref={ref}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [describedBy, error && errorId].filter(Boolean).join(" ") ||
            undefined
          }
          className={cn(
            "text-text-field placeholder:text-text-field-secondary bg-bg-field min-h-12 w-full rounded-lg border px-4 py-3 text-base sm:text-sm [color-scheme:light] transition-colors outline-none",
            error
              ? "border-danger-text focus:border-danger-text"
              : "border-border-field focus:border-border-field-focus",
            className,
          )}
          {...props}
        />

        {error && (
          <p id={errorId} className="text-danger-text ml-2 text-sm">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
