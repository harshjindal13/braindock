export interface GenerationOptions {
  variant?: "ui" | "generation";
  mode?: "skeleton" | "skeleton-texts";
  delay?: number;
  duration?: number;
  /** Reveal "fade-in" (the generation variant): ms from the start until the real UI starts fading in. */
  fadeAt?: number;
  /** Reveal "fade-in": how long the real UI takes to fade in, in ms. */
  fadeIn?: number;
  /**
   * Only the dot field, the outline and the traced parts: no falling or flying dots, guides, handles, labels or
   * reticle, and the dot field fades as two groups instead of dot by dot. Cheaper per frame.
   */
  lite?: boolean;
  /**
   * With prefers-reduced-motion: "fade" (the default) skips the drawing and fades the element in;
   * "calm" shows the finished dotted wireframe standing still and crossfades it into the element (~600ms).
   */
  reduced?: "fade" | "calm";
  /** Called once when the real UI starts to come in. Not called when the run is cancelled first. */
  onReveal?: (element: HTMLElement) => void;
}

export interface GenerationRun {
  finished: Promise<HTMLElement>;
  cancel: () => void;
  element: HTMLElement;
}

export function generate(
  element: HTMLElement,
  options?: GenerationOptions,
): GenerationRun;
