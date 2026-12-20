import { useEffect, useLayoutEffect, useState, type RefObject } from "react";
import type { GenerationOptions, GenerationRun } from "../lib/ui-generation.js";

/* Keys that have already played in this page load. Module scope, so a reload
   plays them once more. */
const played = new Set<string>();

const loadGeneration = () => import("../lib/ui-generation.js");

type Showing = { active: boolean; drawing: boolean; revealed: boolean };

const showingFor = (active: boolean, key: string): Showing => {
  const drawing = active && !played.has(key);
  return { active, drawing, revealed: active && !drawing };
};

/**
 * Plays the dotted generation (lib/ui-generation.js) over `ref` the first
 * time it is shown in a page load. Later showings skip it.
 *
 * Each time `active` turns true it decides once whether this showing draws.
 * `drawing` says it does; `revealed` turns true when the real UI starts to
 * come in (straight away when it doesn't draw) and false while inactive.
 * Deactivating mid-draw stops the drawing and leaves the element as far in as
 * it got, for the caller's exit to fade out.
 *
 * Pass `options` as a constant defined outside the component: a new object
 * each render would restart the drawing.
 */
export function useGenerateOnce(
  ref: RefObject<HTMLElement | null>,
  {
    key,
    active,
    options,
  }: { key: string; active: boolean; options: GenerationOptions },
) {
  const [showing, setShowing] = useState(() => showingFor(active, key));
  if (active !== showing.active) setShowing(showingFor(active, key));
  const { drawing } = showing;

  // Fetch the drawing code while nothing is showing yet, so the first showing
  // starts on the click instead of waiting for the download. (A failure here
  // is reported by the real load below.)
  useEffect(() => {
    if (!played.has(key)) loadGeneration().catch(() => {});
  }, [key]);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!drawing || !element) return;

    let live = true;
    let run: GenerationRun | undefined;
    const reveal = () => {
      if (live) setShowing((current) => ({ ...current, revealed: true }));
    };
    element.style.opacity = "0"; // hidden from the first paint

    loadGeneration()
      .then(({ generate }) => {
        if (!live) return;
        played.add(key);
        // generate() restores this opacity when it ends, and hides the element
        // again in the same task, so nothing paints in between.
        element.style.opacity = "";
        run = generate(element, { ...options, onReveal: reveal });
        void run.finished.then(reveal);
      })
      .catch((error: unknown) => {
        if (!live) return;
        element.style.opacity = "";
        reveal();
        console.error("Could not run the generation animation.", error);
      });

    return () => {
      live = false;
      if (!run) return;
      const { opacity } = getComputedStyle(element);
      run.cancel();
      element.style.opacity = opacity;
    };
  }, [drawing, key, options, ref]);

  return { drawing, revealed: showing.revealed };
}
