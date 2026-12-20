import type { SVGProps } from "react";

/* The product's name, set as a plain text wordmark. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-editorial leading-none font-medium tracking-[-0.01em] ${className}`}
    >
      Braindock
    </span>
  );
}

type MarkProps = Omit<SVGProps<SVGSVGElement>, "children"> & { size?: number };

/* Real marks from Simple Icons (CC0), drawn in one colour. */
export function YouTubeMark({ size = 16, ...props }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

export function XMark({ size = 16, ...props }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

export function SourceMark({
  kind,
  size = 16,
  ...props
}: MarkProps & { kind: "youtube" | "x" }) {
  return kind === "youtube" ? (
    <YouTubeMark size={size} {...props} />
  ) : (
    <XMark size={size} {...props} />
  );
}
