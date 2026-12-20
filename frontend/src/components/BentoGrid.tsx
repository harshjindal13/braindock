import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/utils";

/** Row unit in px. Items span ceil(height / ROW) rows, so packing error is < ROW. */
const ROW = 2;
/** Vertical gap between items, in px (horizontal gap is the CSS column gap). */
const GAP = 16;

export function BentoGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("bento-grid", className)}>{children}</div>;
}

interface BentoItemProps {
  span?: 1 | 2;
  /** Hides the tile but keeps it mounted, so whatever it embeds stays loaded. */
  hidden?: boolean;
  children: ReactNode;
}

/**
 * Measures its content and claims exactly that many grid rows, so tiles of any
 * height pack into the columns below one another (masonry), while `span`
 * widens a tile across two columns on large screens. `grid-auto-flow: dense`
 * back-fills any gap a wide tile leaves. A hidden tile keeps its last
 * measurement, and is measured again before paint when it shows, so tiles
 * never overlap for a frame.
 */
export function BentoItem({
  span = 1,
  hidden = false,
  children,
}: BentoItemProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState(40);

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;

    const measure = () => {
      const { height } = el.getBoundingClientRect();
      if (height === 0) return; // hidden: keep the last span
      const next = Math.ceil((height + GAP) / ROW);
      setRows((current) => (current === next ? current : next));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [hidden]);

  return (
    <div
      hidden={hidden}
      className={span === 2 ? "bento-item bento-item-wide" : "bento-item"}
      style={{ gridRowEnd: `span ${rows}` }}
    >
      <div ref={innerRef} className="min-w-0">
        {children}
      </div>
    </div>
  );
}
