import type { ReactNode } from "react";
import { Bookmark, Play } from "lucide-react";
import { Link } from "react-router";
import { BrandTile } from "./BrandTile";
import { ThemeToggle } from "./ThemeToggle";

type AuthShellProps = {
  children: ReactNode;
};

export function AuthShell({ children }: AuthShellProps) {
  return (
    <main className="app-shell flex min-h-screen items-center justify-center p-3 sm:p-6">
      <div className="border-border-surface bg-bg-surface grid min-h-[min(760px,calc(100vh-1.5rem))] w-full max-w-6xl overflow-hidden rounded-2xl border shadow-[0_24px_80px_rgba(30,29,27,0.08)] sm:min-h-[min(760px,calc(100vh-3rem))] md:grid-cols-[1.05fr_0.95fr] dark:shadow-[0_24px_80px_rgba(0,0,0,0.35)] dark:backdrop-blur-xl">
        <section className="bg-bg-inset text-text-primary relative flex flex-col overflow-hidden px-6 py-6 sm:px-10 sm:py-9 lg:px-14 lg:py-12">
          <div className="relative z-10 flex items-center justify-between gap-3">
            <Link
              to="/dashboard"
              className="flex w-fit items-center gap-2.5 rounded-xl text-sm font-semibold tracking-tight"
            >
              <BrandTile />
              Braindock
            </Link>
            <ThemeToggle className="-mr-2" />
          </div>

          <div className="relative z-10 my-10 max-w-md sm:my-auto">
            <h2 className="font-display text-5xl leading-[0.98] tracking-tight sm:text-6xl">
              Good ideas deserve a place to land.
            </h2>
            <p className="text-text-secondary mt-5 max-w-sm text-sm leading-6 sm:text-base sm:leading-7">
              Save the things you learn. Find them again when they matter.
            </p>
          </div>

          <div
            aria-hidden="true"
            className="border-border-surface bg-bg-surface relative z-10 hidden max-w-md items-center gap-3 rounded-xl border p-4 sm:flex"
          >
            <span className="bg-bg-brand text-text-brand grid size-10 shrink-0 place-items-center rounded-lg">
              <Bookmark size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="bg-bg-placeholder-strong h-2 w-24 rounded-full" />
              <div className="bg-bg-placeholder mt-2 h-1.5 w-36 max-w-full rounded-full" />
            </div>
            <span className="border-border-surface text-accent-text grid size-8 shrink-0 place-items-center rounded-full border">
              <Play size={13} fill="currentColor" />
            </span>
          </div>
        </section>

        <section
          data-sheet
          className="bg-bg-surface flex items-center justify-center px-6 py-9 sm:px-10 lg:px-14"
        >
          <div className="w-full max-w-sm">
            {children}
            <p className="text-text-secondary mt-6 text-center text-xs leading-5">
              By continuing, you agree to the{" "}
              <Link to="/terms" className="underline underline-offset-2">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link to="/privacy" className="underline underline-offset-2">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
