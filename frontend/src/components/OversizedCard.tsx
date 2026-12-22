import { memo } from "react";
import { Trash2, TriangleAlert } from "lucide-react";

/** The longest title the server keeps for an oversized item. */
const TITLE_LIMIT = 200;

interface OversizedCardProps {
  title: string;
  /** What the server knows the item by, as it has no link to go by. Without
      it the item can't be told apart, so the card can't offer to delete it. */
  id?: string;
  onDelete?: (id: string) => void;
}

/**
 * Stands in for a legacy item that was too large to send whole. Its link was
 * dropped, so the card has nothing to open or embed: it says so, and offers
 * the one thing the owner can still do with it, which is delete it.
 */
const OversizedCardComponent = ({
  title,
  id,
  onDelete,
}: OversizedCardProps) => {
  const shownTitle = (title ?? "").slice(0, TITLE_LIMIT);
  const canDelete = Boolean(id && onDelete);

  return (
    <article className="border-border-surface bg-bg-surface flex min-w-0 flex-col overflow-hidden rounded-xl border dark:shadow-lg dark:shadow-black/10 dark:backdrop-blur-xl">
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <span
          className="bg-danger-subtle text-danger-text grid size-9 shrink-0 place-items-center rounded-lg"
          role="img"
          aria-label="Too large"
        >
          <TriangleAlert size={18} strokeWidth={1.8} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-text-primary line-clamp-2 text-sm leading-5 font-semibold break-words">
            {shownTitle || "Untitled item"}
          </h2>
        </div>
        {id && onDelete && (
          <button
            type="button"
            aria-label={`Delete ${shownTitle || "oversized item"}`}
            title="Delete saved content"
            onClick={() => onDelete(id)}
            className="text-text-secondary hover:bg-danger-subtle hover:text-danger-text grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      <div className="border-border-inset bg-bg-inset mt-auto border-t px-5 py-4">
        <p className="text-text-secondary text-sm leading-6">
          This item is too large to show. Its title was shortened, and its link
          and preview are hidden.
          {canDelete && " You can delete it."}
        </p>
      </div>
    </article>
  );
};

export const OversizedCard = memo(OversizedCardComponent);
