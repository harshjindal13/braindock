import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "@clerk/react";
import { ArrowLeft, ArrowUpRight, Link2Off } from "lucide-react";
import { BrandTile } from "../components/BrandTile";
import { Bone } from "../components/Skeleton";
import { ThemeToggle } from "../components/ThemeToggle";
import { useGenerateOnce } from "../hooks/useGenerateOnce";
import type { GenerationOptions } from "../lib/ui-generation.js";
import { cn } from "../lib/utils";

/* The empty card draws itself in dots the first time in a page load, with the
   same quick, light drawing as the save dialog. Only the card: the message and
   the ways out are there at once. */
const CARD_GENERATION: GenerationOptions = {
  variant: "generation",
  mode: "skeleton",
  lite: true,
  duration: 730,
  fadeAt: 450,
  fadeIn: 250,
  reduced: "calm",
};

const BUTTON =
  "rounded-control inline-flex min-h-11 items-center justify-center px-5 text-sm font-semibold transition-colors";
const PRIMARY = cn(
  BUTTON,
  "bg-accent-solid text-text-on-accent hover:bg-accent-solid-hover",
);
const SECONDARY = cn(
  BUTTON,
  "border-border-surface bg-bg-subtle text-text-primary hover:border-border-surface-hover hover:bg-bg-hover border",
);

/** A saved-item card with nothing in it: the broken link stands for the source. */
function EmptyCard() {
  const ref = useRef<HTMLDivElement>(null);
  useGenerateOnce(ref, {
    key: "not-found-card",
    active: true,
    options: CARD_GENERATION,
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="border-border-surface bg-bg-surface w-full max-w-sm overflow-hidden rounded-xl border text-left dark:shadow-lg dark:shadow-black/10"
    >
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <span className="bg-bg-subtle text-accent-text ring-border-inset grid size-9 shrink-0 place-items-center rounded-lg ring-1 ring-inset">
          <Link2Off size={18} strokeWidth={1.8} />
        </span>
        <div className="flex-1 space-y-2">
          <Bone className="h-2.5 w-3/4" />
          <Bone className="h-2.5 w-1/2" />
        </div>
        <ArrowUpRight size={17} className="text-text-secondary shrink-0" />
      </div>
      <div className="border-border-inset bg-bg-inset border-t p-3">
        <div className="border-border-surface-hover grid aspect-video place-items-center rounded-lg border border-dashed">
          <span className="font-display text-text-primary text-8xl leading-none">
            404
          </span>
        </div>
      </div>
    </div>
  );
}

/** Shown for any address no other route answers. */
export function NotFound() {
  const navigate = useNavigate();
  const { isLoaded, isSignedIn } = useAuth();
  // A tab opened straight onto a bad link has nowhere to go back to.
  const canGoBack = window.history.length > 1;

  useEffect(() => {
    const previous = document.title;
    document.title = "Page not found · Braindock";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <main className="app-shell app-shell-navy flex min-h-screen flex-col px-4 py-8 sm:px-7 sm:py-12">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3">
        <Link
          to="/"
          className="border-border-inset bg-bg-subtle text-text-primary hover:border-border-surface-hover hover:bg-bg-hover inline-flex items-center gap-2.5 rounded-2xl border py-2 pr-4 pl-2 text-base font-semibold transition-colors"
        >
          <BrandTile />
          Braindock
        </Link>
        <ThemeToggle />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
        <EmptyCard />

        <h1 className="font-display text-text-primary mt-8 text-4xl leading-tight tracking-tight text-balance sm:text-5xl">
          <span className="sr-only">Error 404: </span>
          This page isn’t in your dock.
        </h1>
        <p className="text-text-secondary mt-3 text-sm leading-6 sm:text-base">
          The link may be old or mistyped.
        </p>

        {/* Held back until Clerk knows who this is, so no button changes its
            label under the pointer. */}
        <div
          className={cn(
            "mt-7 flex flex-wrap items-center justify-center gap-3",
            !isLoaded && "invisible",
          )}
        >
          {isSignedIn ? (
            <>
              <Link to="/dashboard" className={PRIMARY}>
                Open your dock
              </Link>
              <Link to="/" className={SECONDARY}>
                Back to home
              </Link>
            </>
          ) : (
            <>
              <Link to="/" className={PRIMARY}>
                Back to home
              </Link>
              <Link to="/signin" className={SECONDARY}>
                Sign in
              </Link>
            </>
          )}
        </div>

        {canGoBack && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-text-secondary hover:text-text-primary rounded-control mt-3 inline-flex min-h-11 cursor-pointer items-center gap-1.5 px-3 text-sm font-medium transition-colors"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Go back
          </button>
        )}
      </div>
    </main>
  );
}
