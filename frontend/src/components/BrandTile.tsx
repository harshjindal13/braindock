import type { ReactNode } from "react";
import { Brain } from "lucide-react";
import { cn } from "../lib/utils";

/* The Braindock mark: a navy tile with a sky brain, the same in both themes
   (tokens in index.css; public/brain-mark.svg is the same mark). Pass
   children to put something else on the tile, such as an avatar initial. */
export function BrandTile({
  className,
  children = <Brain size={21} strokeWidth={2} />,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-bg-brand text-text-brand ring-border-brand grid size-9 shrink-0 place-items-center rounded-xl ring-1 ring-inset",
        className,
      )}
    >
      {children}
    </span>
  );
}
