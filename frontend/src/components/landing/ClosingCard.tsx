import { Link } from "react-router";
import { XMark, YouTubeMark } from "./brand";
import { useInViewOnce } from "./hooks";

/* Three saves gathered into a loose pile; only the top one has words */
function SavedPile() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>("0px 0px -20% 0px");
  return (
    <div ref={ref} className="saved-pile" data-in={inView || undefined} aria-hidden="true">
      <div className="pile-card pile-card--back mock-surface p-3.5">
        <div className="flex items-center gap-3">
          <span className="bg-paper text-coal grid size-8 shrink-0 place-items-center rounded-[9px]">
            <XMark size={13} />
          </span>
          <span className="bg-coal/10 h-1.5 w-[50%] rounded-full" />
        </div>
        <div className="bg-paper mt-3.5 aspect-video rounded-[12px]" />
      </div>
      <div className="pile-card pile-card--middle mock-surface p-3.5">
        <div className="flex items-center gap-3">
          <span className="bg-paper text-coal grid size-8 shrink-0 place-items-center rounded-[9px]">
            <YouTubeMark size={15} />
          </span>
          <span className="bg-coal/10 h-1.5 w-[62%] rounded-full" />
        </div>
        <div className="bd-tone-1 mt-3.5 aspect-video rounded-[12px]" />
      </div>
      <div className="pile-card pile-card--top mock-surface p-3.5">
        <div className="flex items-center gap-3">
          <span className="bg-paper text-coal grid size-8 shrink-0 place-items-center rounded-[9px]">
            <YouTubeMark size={15} />
          </span>
          <span className="text-coal min-w-0 flex-1 truncate text-[14px] font-semibold">
            Spaced repetition
          </span>
        </div>
        <div className="bd-tone-0 mt-3.5 aspect-video rounded-[12px]" />
      </div>
    </div>
  );
}

export function ClosingCard({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="closing-card">
      <div className="auth-slot px-7 py-12 sm:px-12 sm:py-16 lg:col-span-6 lg:py-20 lg:pl-16">
        <h2
          id="closing-title"
          className="font-editorial text-coal text-[clamp(2.25rem,4.6vw,4rem)] leading-[1.03] tracking-[-0.02em] text-balance"
        >
          {signedIn
            ? "Your library is where you left it."
            : "Start your second brain for the internet."}
        </h2>
        <p className="text-stone mt-5 max-w-[42ch] text-base leading-7 sm:text-lg sm:leading-8">
          {signedIn
            ? "Pick up a video you meant to finish, or add the next thing worth keeping."
            : "Make an account with your email or Google, then save your first video or post."}
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          {signedIn ? (
            <Link to="/dashboard" className="landing-cta">
              Open your dock
            </Link>
          ) : (
            <>
              <Link to="/signup" className="landing-cta">
                Start your second brain
              </Link>
              <Link to="/signin" className="landing-cta-secondary">
                Sign in
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="closing-visual lg:col-span-6">
        <SavedPile />
      </div>
    </div>
  );
}
