import { useEffect, useState } from "react";

/**
 * Keeps something mounted through its exit animation.
 *
 * `present` turns true as soon as `open` does and stays true for `exitMs`
 * after `open` turns false; `closing` is true during that exit. Reopening
 * mid-exit cancels it.
 */
export function usePresence(open: boolean, exitMs: number) {
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  const closing = present && !open;

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => setPresent(false), exitMs);
    return () => window.clearTimeout(timer);
  }, [closing, exitMs]);

  return { present, closing };
}
