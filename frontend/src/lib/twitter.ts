/* X's embed script (widgets.js), loaded on demand by the first X card that
   needs it. Loading it from index.html raced the library request: the script
   scans the page for posts once, when it loads, so cards rendered after that
   scan stayed empty. Cards now ask for their post explicitly instead. */

export type TweetOptions = {
  theme?: "light" | "dark";
  /** Do Not Track: X won't use the embed to personalise anything. */
  dnt?: boolean;
  align?: "left" | "center" | "right";
};

type Twttr = {
  ready: (callback: (twttr: Twttr) => void) => void;
  widgets: {
    /** Resolves with the rendered post, or undefined if X can't show it
        (deleted, protected or suspended). */
    createTweet: (
      tweetId: string,
      target: HTMLElement,
      options?: TweetOptions,
    ) => Promise<HTMLElement | undefined>;
  };
};

declare global {
  interface Window {
    twttr?: Twttr;
  }
}

const SCRIPT_SRC = "https://platform.twitter.com/widgets.js";

let pending: Promise<Twttr> | null = null;

/**
 * Loads X's embed script once and resolves when its API is ready. A failed
 * load (offline, or blocked by a tracker blocker) is forgotten, so a later
 * call tries again.
 */
export function loadTwitterWidgets(): Promise<Twttr> {
  pending ??= new Promise<Twttr>((resolve, reject) => {
    const existing = window.twttr;
    if (existing?.ready) {
      existing.ready(resolve);
      return;
    }

    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => {
      const twttr = window.twttr;
      if (twttr?.ready) twttr.ready(resolve);
      else reject(new Error("X's embed script loaded without its API"));
    };
    script.onerror = () => {
      script.remove();
      reject(new Error("X's embed script failed to load"));
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    pending = null;
    throw error;
  });

  return pending;
}
