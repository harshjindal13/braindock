import { ArrowUpRight } from "lucide-react";
import { cn } from "../lib/utils";

type EmbedFallbackProps = {
  link: string;
  /** Why there's nothing here, e.g. "This post can’t be shown here." */
  message: string;
  /** The way out, e.g. "Open on X". */
  action: string;
  className?: string;
};

/** Stands in for an embed its source can't show (deleted, private, blocked,
    or a link it can't read), with a way to open the item at its source. */
export function EmbedFallback({
  link,
  message,
  action,
  className,
}: EmbedFallbackProps) {
  return (
    <div
      className={cn(
        "border-border-surface bg-bg-surface flex flex-col items-center justify-center gap-2 rounded-xl border px-4 py-8 text-center",
        className,
      )}
    >
      <p className="text-text-secondary text-sm">{message}</p>
      <a
        href={link}
        target="_blank"
        rel="noreferrer"
        className="text-accent-text inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline"
      >
        {action}
        <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    </div>
  );
}
