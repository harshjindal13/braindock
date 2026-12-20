import { useState, type FocusEvent } from "react";
import { Check, Trash2 } from "lucide-react";
import { XMark, YouTubeMark } from "./brand";
import { useOnScreen, usePrefersReducedMotion } from "./hooks";

const STEPS = [
  {
    title: "Give it a name",
    body: "Call it something you'll recognise later. The name is what you'll search for when you need it again.",
  },
  {
    title: "Paste the link",
    body: "Drop in a YouTube or X link and choose where it's from. Then save it to your library.",
  },
  {
    title: "Keep it, or share it",
    body: "It's in your library from then on. Come back to it whenever you like, or share your whole library with one link.",
  },
];

const STEP_MS = 5600;
const NAME = "Spaced repetition";
const LINK = "youtube.com/watch?v=qN8x2Lm4Ta0";

function MockField({
  label,
  value,
  placeholder,
  focused,
}: {
  label: string;
  value?: string;
  placeholder: string;
  focused: boolean;
}) {
  return (
    <div>
      <div className="text-coal text-[13px] font-medium">{label}</div>
      <div className="mock-field mt-1.5" data-focused={focused || undefined}>
        <span className="mock-field-value" data-shown={value ? true : undefined}>
          {value}
          {focused && <span className="search-caret ml-px" />}
        </span>
        <span className="mock-field-placeholder" data-shown={value ? undefined : true}>
          {placeholder}
        </span>
      </div>
    </div>
  );
}

/* One composer that fills in step by step, then the save in the library */
function StepVisual({ step }: { step: number }) {
  return (
    <div className="steps-visual" aria-hidden="true" data-step={step}>
      <div className="steps-composer mock-surface">
        <div className="font-editorial text-coal text-[24px] leading-none">
          Save something good
        </div>
        <div className="mt-5 flex flex-col gap-4">
          <MockField
            label="Give it a name"
            value={NAME}
            placeholder="e.g. A better way to take notes"
            focused={step === 0}
          />
          <MockField
            label="Link"
            value={step >= 1 ? LINK : undefined}
            placeholder="https://"
            focused={step === 1}
          />
          <div>
            <div className="text-coal text-[13px] font-medium">Where is it from?</div>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <span className="mock-choice" data-on={step >= 1 || undefined}>
                <YouTubeMark size={14} /> YouTube
              </span>
              <span className="mock-choice">
                <XMark size={12} /> X / Twitter
              </span>
            </div>
          </div>
          <span className="mock-primary">Save to library</span>
        </div>
      </div>

      <div className="steps-library">
        <div className="steps-toast">
          <Check size={15} strokeWidth={2.5} className="text-[#2f9e44]" />
          Link copied to clipboard!
        </div>
        <div className="mock-surface steps-saved p-3.5">
          <div className="flex items-center gap-3">
            <span className="bg-paper text-coal grid size-8 shrink-0 place-items-center rounded-[9px]">
              <YouTubeMark size={15} />
            </span>
            <span className="text-coal min-w-0 flex-1 truncate text-[14px] font-semibold">
              {NAME}
            </span>
            <span className="text-stone grid size-8 shrink-0 place-items-center">
              <Trash2 size={15} />
            </span>
          </div>
          <div className="bd-tone-0 mt-3.5 aspect-video rounded-[12px]" />
        </div>
      </div>
    </div>
  );
}

export function Steps() {
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  // Turns off for good once the visitor picks a step themselves
  const [auto, setAuto] = useState(true);
  // Hover or keyboard focus inside holds the current step
  const [hold, setHold] = useState(false);
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();
  const cycling = auto && !reduced;
  const playing = cycling && !hold && onScreen;

  const choose = (i: number) => {
    setAuto(false);
    setActive(i);
  };

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setHold(false);
    }
  };

  return (
    <div
      ref={ref}
      className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16"
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={onBlur}
    >
      <div className="min-w-0 lg:col-span-5">
        <h2
          id="how-title"
          className="font-editorial text-coal text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.04] tracking-[-0.02em] text-balance"
        >
          From link to library in three steps.
        </h2>
        <ol className="mt-10 flex flex-col">
          {STEPS.map((step, i) => {
            const isActive = i === active;
            return (
              <li key={step.title} className="step-item" data-active={isActive || undefined}>
                <button
                  type="button"
                  className="step-button"
                  aria-expanded={isActive}
                  aria-controls={`step-body-${i}`}
                  onClick={() => choose(i)}
                >
                  <span className="step-index" aria-hidden="true">
                    {i + 1}
                  </span>
                  {step.title}
                </button>
                <div
                  id={`step-body-${i}`}
                  className="step-body"
                  data-active={isActive || undefined}
                  aria-hidden={!isActive}
                >
                  <div>
                    <p className="text-stone pb-5 pl-10 text-[15px] leading-6">{step.body}</p>
                  </div>
                </div>
                <span className="step-track" aria-hidden="true">
                  <span
                    className="step-fill"
                    data-active={isActive || undefined}
                    data-cycling={cycling || undefined}
                    data-playing={playing || undefined}
                    style={{ ["--step-ms" as string]: `${STEP_MS}ms` }}
                    onAnimationEnd={() => setActive((a) => (a + 1) % STEPS.length)}
                  />
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="min-w-0 lg:col-span-7">
        <StepVisual step={active} />
      </div>
    </div>
  );
}
