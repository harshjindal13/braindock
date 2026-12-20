import { memo } from "react";
import { ArrowUpRight, Trash2, Twitter, Youtube } from "lucide-react";
import type { ContentType } from "../lib/content";
import { cn } from "../lib/utils";
import { XPostEmbed } from "./XPostEmbed";
import { YouTubeEmbed } from "./YouTubeEmbed";

interface CardProps {
  title: string;
  link: string;
  type: ContentType;
  /** A card that was just saved: it fades in and rises into place once. */
  entering?: boolean;
  onEntered?: () => void;
  /** Without it the card is read-only, as on a shared library. */
  onDelete?: (link: string) => void;
}

const CardComponent = ({
  title,
  link,
  type,
  entering = false,
  onEntered,
  onDelete,
}: CardProps) => {
  const SourceIcon = type === "youtube" ? Youtube : Twitter;
  const sourceName = type === "youtube" ? "YouTube" : "X / Twitter";

  return (
    <article
      onAnimationEnd={(event) => {
        if (entering && event.target === event.currentTarget) onEntered?.();
      }}
      className={cn(
        "border-border-surface bg-bg-surface hover:border-border-surface-hover flex min-w-0 flex-col overflow-hidden rounded-xl border transition-colors dark:shadow-lg dark:shadow-black/10 dark:backdrop-blur-xl",
        entering &&
          "motion-safe:animate-card-enter motion-reduce:animate-card-fade",
      )}
    >
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <span
          className="bg-bg-subtle text-accent-text ring-border-inset grid size-9 shrink-0 place-items-center rounded-lg ring-1 ring-inset"
          role="img"
          aria-label={sourceName}
          title={`Saved from ${sourceName}`}
        >
          <SourceIcon size={18} strokeWidth={1.8} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-text-primary line-clamp-2 text-sm leading-5 font-semibold">
            {title}
          </h2>
        </div>
        <a
          href={link}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${title} on ${sourceName}`}
          className="text-text-secondary hover:bg-bg-hover hover:text-text-primary grid size-8 shrink-0 place-items-center rounded-lg transition-colors"
        >
          <ArrowUpRight size={17} />
        </a>
        {onDelete && (
          <button
            type="button"
            aria-label={`Delete ${title}`}
            title="Delete saved content"
            onClick={() => onDelete(link)}
            className="text-text-secondary hover:bg-danger-subtle hover:text-danger-text grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      <div className="border-border-inset bg-bg-inset mt-auto border-t p-3">
        {type === "youtube" && <YouTubeEmbed link={link} title={title} />}

        {type === "twitter" && <XPostEmbed link={link} />}
      </div>
    </article>
  );
};

export const Card = memo(CardComponent);
