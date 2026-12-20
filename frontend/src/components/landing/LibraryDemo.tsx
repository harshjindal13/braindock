import { Check, LayoutGrid, Plus, Share2, Trash2 } from "lucide-react";
import {
  Bar,
  Button,
  Collapse,
  Field,
  Icon,
  Popover,
  Roll,
  Segmented,
  Stage,
  Toast,
  Window,
  type Act,
} from "../../stageshow/kit";
import { XMark, YouTubeMark } from "./brand";
import "./library-demo.css";

// One save, start to finish: name a video, paste its link, save it into the
// library (the count rolls 12 → 13), copy the library's share link, then
// delete the save with its own trash button, which returns the opening frame.

type S = {
  composer: boolean;
  focus: "" | "title" | "link";
  title: string;
  link: string;
  added: boolean;
  count: number;
  copied: boolean;
};

const initial: S = {
  composer: false,
  focus: "",
  title: "",
  link: "",
  added: false,
  count: 12,
  copied: false,
};

// Most people only ever see this frame: the save in place, the link copied.
const POSTER: S = { ...initial, added: true, count: 13, copied: true };

const TITLE = "Spaced repetition";
const LINK = "youtu.be/qN8x2Lm4Ta0";

async function script(a: Act<S>) {
  await a.wait(700);

  // Open the composer
  await a.move({ at: "add", x: 0.8, y: 0.7 });
  await a.wait(200);
  await a.click();
  await a.set({ composer: true, focus: "title" });
  await a.wait(450);

  // Name it, paste the link
  await a.type("title", TITLE);
  await a.wait(250);
  await a.click("link-field");
  await a.set({ focus: "link" });
  await a.wait(200);
  await a.key("cmd+v");
  await a.set({ link: LINK });
  await a.wait(500);

  // Save: the card drops in at the top of the first column
  await a.move({ at: "save", x: 0.62, y: 0.62 });
  await a.click();
  await a.set({ composer: false, focus: "", title: "", link: "" });
  await a.wait(180);
  await a.set({ added: true });
  await a.wait(350);
  await a.set({ count: 13 });
  await a.wait(900);

  // Share the whole library
  await a.move({ at: "share", x: 0.8, y: 0.7 });
  await a.click();
  await a.set({ copied: true });
  await a.wait(2000);

  // The toast leaves on its own, then the new save is deleted
  await a.set({ copied: false });
  await a.move("trash-new");
  await a.wait(300);
  await a.click();
  await a.set({ added: false });
  await a.wait(300);
  await a.set({ count: 12 });
  await a.move("rest");
  await a.wait(700);
}

type Saved =
  | { kind: "youtube"; tone: number; lines: number[] }
  | { kind: "x"; lines: number[]; media?: boolean };

// The library around the save: filler, never words.
const COLUMNS: Saved[][] = [
  [
    { kind: "x", lines: [88, 72, 40] },
    { kind: "youtube", tone: 2, lines: [70, 46] },
  ],
  [
    { kind: "youtube", tone: 1, lines: [80, 52] },
    { kind: "x", lines: [92, 84, 64, 30], media: true },
  ],
  // Under the open composer: no card edge lines up with its Save button
  [
    { kind: "youtube", tone: 3, lines: [64, 40] },
    { kind: "x", lines: [80, 90, 56] },
    { kind: "x", lines: [86, 60] },
  ],
];

const COMPACT_COLUMNS: Saved[][] = [
  [COLUMNS[0][0], COLUMNS[0][1]],
  [COLUMNS[1][0], COLUMNS[2][1], COLUMNS[2][0]],
];

function SourceTile({ kind }: { kind: "youtube" | "x" }) {
  return (
    <span className="bd-source">
      {kind === "youtube" ? <YouTubeMark size={14} /> : <XMark size={12} />}
    </span>
  );
}

function Thumb({ tone }: { tone: number }) {
  return (
    <div className="bd-thumb" data-tone={tone}>
      <span className="bd-play">
        <Icon name="play" filled size={12} />
      </span>
    </div>
  );
}

function FillerCard({ card }: { card: Saved }) {
  if (card.kind === "youtube") {
    return (
      <div className="bd-card">
        <div className="bd-card-head">
          <SourceTile kind="youtube" />
          <div className="bd-card-lines">
            {card.lines.map((w, i) => (
              <Bar key={i} w={`${w}%`} h={6} tone={i === 0 ? 3 : 2} />
            ))}
          </div>
        </div>
        <Thumb tone={card.tone} />
      </div>
    );
  }
  return (
    <div className="bd-card">
      <div className="bd-card-head">
        <SourceTile kind="x" />
        <div className="bd-card-lines">
          <Bar w="58%" h={6} tone={3} />
        </div>
      </div>
      <div className="bd-post">
        <div className="bd-post-author">
          <span className="bd-avatar" />
          <Bar w={64} h={6} tone={3} />
          <Bar w={40} h={6} tone={2} />
        </div>
        {card.lines.map((w, i) => (
          <Bar key={i} w={`${w}%`} h={6} tone={2} />
        ))}
        {card.media && <div className="bd-post-image" />}
      </div>
    </div>
  );
}

function NewCard() {
  return (
    <div className="bd-card bd-card-new">
      <div className="bd-card-head">
        <SourceTile kind="youtube" />
        <span className="bd-card-title">{TITLE}</span>
        <span
          className="bd-trash"
          data-target="trash-new"
          data-cursor="pointer"
          aria-hidden
        >
          <Trash2 size={14} />
        </span>
      </div>
      <Thumb tone={0} />
    </div>
  );
}

// The page around the demo already names the product, so the sidebar keeps
// only the filters. Every glyph in it is filled.
function Sidebar() {
  return (
    <div className="bd-sidebar">
      <div className="bd-nav">
        <div className="bd-nav-item" data-selected>
          <LayoutGrid size={14} fill="currentColor" strokeWidth={0} />
          Everything
        </div>
        <div className="bd-nav-item">
          <XMark size={12} />X / Twitter
        </div>
        <div className="bd-nav-item">
          <YouTubeMark size={15} />
          YouTube
        </div>
      </div>
      {/* The real sidebar's closing note */}
      <div className="bd-note">Keep the things that make you think.</div>
    </div>
  );
}

export function LibraryDemo({ paused = false }: { paused?: boolean }) {
  return (
    <Stage
      width={1040}
      height={540}
      compact={{ below: 720, width: 358, height: 356 }}
      theme="light"
      initial={initial}
      poster={POSTER}
      script={paused ? undefined : script}
      cursor={paused ? undefined : { at: { wide: { x: 760, y: 320 }, compact: { x: 250, y: 300 } } }}
      className="bd-demo"
    >
      {(s, _rect, layout) => {
        const compact = layout === "compact";
        const columns = compact ? COMPACT_COLUMNS : COLUMNS;
        // Under "Add a save", its right edge on the content inset
        const composerAt = compact
          ? { left: 24, top: 40 }
          : { left: 656, top: 112 };
        return (
          <>
            <Window
              className="bd-window"
              sidebar={compact ? undefined : <Sidebar />}
              sidebarWidth={196}
            >
              <div className="bd-content">
                <div className="bd-header">
                  <div className="bd-heading">
                    <span className="bd-title">Your library</span>
                    <span className="bd-count">
                      <Roll>{`${s.count} saved`}</Roll>
                    </span>
                  </div>
                  <div className="bd-actions">
                    <Button
                      data-target="share"
                      data-cursor="pointer"
                      icon={<Share2 size={14} />}
                    >
                      Share library
                    </Button>
                    <Button
                      variant="primary"
                      data-target="add"
                      data-cursor="pointer"
                      data-open={s.composer || undefined}
                      icon={<Plus size={14} />}
                    >
                      Add a save
                    </Button>
                  </div>
                </div>

                <div className="bd-grid">
                  {columns.map((column, c) => (
                    <div key={c} className="bd-column">
                      {c === 0 && (
                        <Collapse open={s.added} reveal="drop">
                          <div className="bd-slot">
                            <NewCard />
                          </div>
                        </Collapse>
                      )}
                      {column.map((card, i) => (
                        <FillerCard key={i} card={card} />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </Window>

            <Popover
              show={s.composer}
              origin={compact ? "top left" : "top right"}
              className="bd-composer"
              style={composerAt}
            >
              <div className="bd-composer-title">Save something good</div>
              <Field
                label="Give it a name"
                value={s.title}
                placeholder="e.g. A better way to take notes"
                focused={s.focus === "title"}
              />
              <Field
                label="Link"
                value={s.link}
                placeholder="https://"
                focused={s.focus === "link"}
                box={{ "data-target": "link-field", "data-cursor": "ibeam" }}
              />
              <Segmented
                className="bd-seg-control"
                value={0}
                items={[
                  <span key="y" className="bd-seg">
                    <YouTubeMark size={13} /> YouTube
                  </span>,
                  <span key="x" className="bd-seg">
                    <XMark size={11} /> X / Twitter
                  </span>,
                ]}
              />
              <Button
                variant="primary"
                className="bd-save"
                data-target="save"
                data-cursor="pointer"
              >
                Save to library
              </Button>
            </Popover>

            {/* Where the real app's toast shows: centered at the top */}
            <div
              className={
                compact ? "bd-toast-slot bd-toast-slot--low" : "bd-toast-slot"
              }
            >
              <Toast
                show={s.copied}
                icon={
                  <Check size={14} strokeWidth={2.5} className="bd-toast-check" />
                }
              >
                Link copied to clipboard!
              </Toast>
            </div>

            <span
              data-target="rest"
              className="bd-rest"
              style={compact ? { left: 250, top: 300 } : { left: 760, top: 320 }}
            />
          </>
        );
      }}
    </Stage>
  );
}
