import type { ReactNode } from "react";
import { useInViewOnce } from "./hooks";

/* Fades its content up once, the first time it scrolls into view. Without
   motion (or without IntersectionObserver) the content is simply there. */
export function Reveal({
  children,
  className = "",
  delay = 0,
  id,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  id?: string;
}) {
  const [ref, inView] = useInViewOnce<HTMLDivElement>();
  return (
    <div
      ref={ref}
      id={id}
      className={`reveal ${className}`}
      data-in={inView || undefined}
      style={delay ? { ["--reveal-delay" as string]: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
