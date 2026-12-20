import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { XMark, YouTubeMark } from "./brand";
import { useOnScreen, usePrefersReducedMotion } from "./hooks";

type ExampleSave =
  | { kind: "youtube"; title: string; channel: string; length: string; tone: number }
  | { kind: "x"; name: string; handle: string; text: string; tint: string };

// Invented examples, labelled as such on the page.
const ROW_ONE: ExampleSave[] = [
  { kind: "youtube", title: "How spaced repetition rewires memory", channel: "Lumen Lectures", length: "14:08", tone: 0 },
  { kind: "x", name: "Maya Chen", handle: "@mayadraws", text: "Keep a list of questions you can't answer yet. It's the best reading list you'll ever have.", tint: "#e6cfb8" },
  { kind: "youtube", title: "A calm desk setup for deep work", channel: "Field Notes Studio", length: "9:31", tone: 1 },
  { kind: "x", name: "Theo Brandt", handle: "@theobuilds", text: "Shipped the smallest version today. Twelve people used it. Learned more than in a month of planning.", tint: "#c9d6dc" },
  { kind: "youtube", title: "The history of the index card", channel: "Paper Trail", length: "22:47", tone: 2 },
  { kind: "x", name: "Ines Duarte", handle: "@inescooks", text: "Weeknight rule: one pan, one acid, one crunchy thing. Dinner is solved.", tint: "#d5dfc9" },
];

const ROW_TWO: ExampleSave[] = [
  { kind: "x", name: "Lena Park", handle: "@lenareads", text: "Nine books that changed how I take notes. A thread, with the one idea I kept from each.", tint: "#e3d3cc" },
  { kind: "youtube", title: "Sourdough, start to finish", channel: "Crumb & Co", length: "18:02", tone: 3 },
  { kind: "x", name: "Sam Okafor", handle: "@samruns", text: "Ran my first 10k without stopping. Slow is still running.", tint: "#ddd5c3" },
  { kind: "youtube", title: "Why cities plant street trees", channel: "Urban Atlas", length: "16:20", tone: 4 },
  { kind: "x", name: "Jonas Weber", handle: "@jonasdesign", text: "Good typography is mostly spacing. The rest is choosing one typeface and staying with it.", tint: "#cfd3dc" },
  { kind: "youtube", title: "Piano chords for any song, in 20 minutes", channel: "Keys at Home", length: "20:15", tone: 5 },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("");
}

function SaveCard({ save }: { save: ExampleSave }) {
  if (save.kind === "youtube") {
    return (
      <article className="save-card">
        <div className={`save-thumb bd-tone-${save.tone}`}>
          <span className="save-length">{save.length}</span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-coal line-clamp-2 text-[15px] leading-5 font-semibold">
            {save.title}
          </h3>
          <p className="text-stone mt-1.5 flex items-center gap-1.5 text-[13px] leading-5">
            <YouTubeMark size={14} className="text-coal shrink-0" />
            <span className="truncate">{save.channel}</span>
          </p>
        </div>
      </article>
    );
  }
  return (
    <article className="save-card save-card--post">
      <div className="flex items-center gap-2.5">
        <span
          className="text-coal grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold"
          style={{ background: save.tint }}
        >
          {initials(save.name)}
        </span>
        <p className="min-w-0 flex-1 truncate text-[13px] leading-5">
          <span className="text-coal font-semibold">{save.name}</span>{" "}
          <span className="text-stone">{save.handle}</span>
        </p>
        <XMark size={13} className="text-coal shrink-0" />
      </div>
      <p className="text-coal/90 mt-2 line-clamp-2 text-[14px] leading-5">
        {save.text}
      </p>
    </article>
  );
}

function MarqueeRow({
  saves,
  reverse = false,
  seconds,
}: {
  saves: ExampleSave[];
  reverse?: boolean;
  seconds: number;
}) {
  return (
    <div
      className="marquee-row"
      data-reverse={reverse || undefined}
      style={{ ["--marquee-duration" as string]: `${seconds}s` }}
    >
      <ul className="marquee-track">
        {saves.map((save, i) => (
          <li key={i}>
            <SaveCard save={save} />
          </li>
        ))}
      </ul>
      {/* The second copy makes the loop seamless; screen readers skip it */}
      <ul className="marquee-track marquee-copy" aria-hidden="true">
        {saves.map((save, i) => (
          <li key={i}>
            <SaveCard save={save} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SavesMarquee() {
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();
  const running = !reduced && !paused && onScreen;

  return (
    <div
      ref={ref}
      className="saves-marquee"
      data-running={running || undefined}
      data-still={reduced || undefined}
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
        <p className="text-stone text-sm">Example saves</p>
        {!reduced && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="landing-quiet-button"
          >
            {paused ? <Play size={13} aria-hidden /> : <Pause size={13} aria-hidden />}
            {paused ? "Play" : "Pause"}
            <span className="sr-only"> example saves</span>
          </button>
        )}
      </div>
      <div className="mt-5 flex flex-col gap-4" role="group" aria-label="Example saves">
        <MarqueeRow saves={ROW_ONE} seconds={72} />
        <MarqueeRow saves={ROW_TWO} seconds={84} reverse />
      </div>
    </div>
  );
}
