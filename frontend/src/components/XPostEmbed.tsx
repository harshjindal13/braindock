import { useEffect, useRef, useState } from "react";
import { getTweetId } from "../lib/content";
import { loadTwitterWidgets } from "../lib/twitter";
import { cn } from "../lib/utils";
import { useTheme } from "../theme/useTheme";
import { EmbedFallback } from "./EmbedFallback";
import { XPostSkeleton } from "./Skeleton";

/** How long to wait for X before showing the fallback. A post that arrives
    later still replaces it. */
const GIVE_UP_MS = 10_000;
/** Start loading once the card is within one screen of the viewport. */
const NEAR_SCREEN = "100% 0px";

type Status = "loading" | "shown" | "failed";

/**
 * An X post, drawn by X's own embed script in X's light or dark style to
 * match the app. It is requested when the card nears the screen; until then,
 * and while it loads, a skeleton holds its place. If X can't show it (deleted,
 * private, or the script is blocked), a link to the post replaces it.
 *
 * React never renders inside the host element, so X can fill it freely. Each
 * request draws into a fresh target that is removed on cleanup, so a request
 * that is superseded (StrictMode's double mount, a theme switch) can finish
 * without touching the page.
 */
export function XPostEmbed({ link }: { link: string }) {
  const theme = useTheme();
  const tweetId = getTweetId(link);
  const rootRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(
    () => typeof IntersectionObserver === "undefined",
  );

  // The outcome belongs to one post in one theme: a new key starts over.
  const key = `${tweetId}:${theme}`;
  const [outcome, setOutcome] = useState<{ key: string; status: Status }>({
    key,
    status: "loading",
  });
  if (outcome.key !== key) setOutcome({ key, status: "loading" });
  const status: Status = tweetId ? outcome.status : "failed";

  useEffect(() => {
    const root = rootRef.current;
    if (near || !root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: NEAR_SCREEN },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, [near]);

  useEffect(() => {
    const host = hostRef.current;
    if (!near || !tweetId || !host) return;

    const target = document.createElement("div");
    host.append(target);
    let active = true;
    const settle = (next: Status) => {
      if (active) setOutcome({ key, status: next });
    };
    const giveUp = window.setTimeout(() => settle("failed"), GIVE_UP_MS);

    loadTwitterWidgets()
      .then((twttr) =>
        twttr.widgets.createTweet(tweetId, target, {
          theme,
          dnt: true,
          align: "center",
        }),
      )
      .then((post) => settle(post ? "shown" : "failed"))
      .catch(() => settle("failed"))
      .finally(() => window.clearTimeout(giveUp));

    return () => {
      active = false;
      window.clearTimeout(giveUp);
      target.remove();
    };
  }, [key, near, theme, tweetId]);

  return (
    <div ref={rootRef} className="relative" aria-busy={status === "loading"}>
      {status === "loading" && <XPostSkeleton />}
      {status === "failed" && (
        <EmbedFallback
          link={link}
          message="This post can’t be shown here."
          action="Open on X"
          className="mx-auto my-2.5 max-w-[550px]"
        />
      )}
      <div
        ref={hostRef}
        inert={status !== "shown"}
        className={cn(
          "ease-smooth transition-opacity duration-200",
          status === "shown"
            ? "opacity-100"
            : "pointer-events-none absolute inset-x-0 top-0 opacity-0",
        )}
      />
    </div>
  );
}
