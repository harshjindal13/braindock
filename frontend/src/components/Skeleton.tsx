import { cn } from "../lib/utils";

/* Calm loading placeholders, each shaped like what it stands in for so
   nothing jumps when the real thing arrives. No dots (cards stay dot-free);
   a gentle opacity pulse that stops under reduced motion. All are hidden from
   screen readers: the region that is loading says so instead. */

const PULSE = "motion-safe:animate-pulse";

/** One placeholder shape: a bar by default; size and round it with className. */
export function Bone({ className }: { className?: string }) {
  return <div className={cn("bg-bg-placeholder rounded-full", className)} />;
}

/** An X post: avatar, name, three lines of text, the date and the actions.
    Sized like a short post, with the 10px margin X puts around its embed. */
export function XPostSkeleton() {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "border-border-surface bg-bg-surface mx-auto my-2.5 max-w-[550px] rounded-xl border p-4",
        PULSE,
      )}
    >
      <div className="flex items-center gap-3">
        <Bone className="size-10 shrink-0" />
        <div className="flex-1 space-y-2">
          <Bone className="h-2.5 w-28" />
          <Bone className="h-2 w-20" />
        </div>
      </div>
      <div className="mt-4 space-y-2.5">
        <Bone className="h-2.5 w-full" />
        <Bone className="h-2.5 w-11/12" />
        <Bone className="h-2.5 w-2/3" />
      </div>
      <Bone className="mt-5 h-2 w-24" />
      <div className="border-border-separator mt-4 flex gap-6 border-t pt-3">
        <Bone className="h-2 w-10" />
        <Bone className="h-2 w-10" />
        <Bone className="h-2 w-16" />
      </div>
    </div>
  );
}

/** A YouTube player before it loads: fills its positioned 16:9 parent, with
    the channel and title at the top and the play button in the middle.
    `animate={false}` inside a skeleton that already pulses. */
export function VideoSkeleton({ animate = true }: { animate?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "bg-bg-subtle absolute inset-0 rounded-lg",
        animate && PULSE,
      )}
    >
      <div className="absolute inset-x-3 top-3 flex items-center gap-2.5">
        <Bone className="size-8 shrink-0" />
        <Bone className="h-2.5 w-2/5" />
      </div>
      <Bone className="absolute top-1/2 left-1/2 h-11 w-16 -translate-x-1/2 -translate-y-1/2 rounded-xl" />
    </div>
  );
}

/** A whole saved-item card, for a page still waiting for its list. */
export function CardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "border-border-surface bg-bg-surface flex flex-col overflow-hidden rounded-xl border",
        PULSE,
      )}
    >
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <Bone className="size-9 shrink-0 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Bone className="h-2.5 w-3/4" />
          <Bone className="h-2.5 w-1/2" />
        </div>
      </div>
      <div className="border-border-inset bg-bg-inset border-t p-3">
        <div className="relative aspect-video">
          <VideoSkeleton animate={false} />
        </div>
      </div>
    </div>
  );
}
