import { Moon, Sun } from "lucide-react";
import { cn } from "../lib/utils";
import { setTheme } from "../theme/theme";
import { useTheme } from "../theme/useTheme";

/* Both icons stay mounted in one grid cell and cross-fade. Reduced motion
   keeps only the opacity fade. `theme-icon` exempts them from the pause on
   transitions during the switch. */
const iconLayer =
  "theme-icon [grid-area:1/1] transition-[opacity,filter,scale] duration-300 ease-smooth motion-reduce:scale-100 motion-reduce:blur-[0px]";
const shown = "scale-100 opacity-100 blur-[0px]";
const hidden = "scale-[0.25] opacity-0 blur-[4px]";

/**
 * A 40px icon button that switches between the light and dark theme. It
 * shows the theme it switches to: a moon in light, a sun in dark.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const isDark = useTheme() === "dark";

  return (
    <button
      type="button"
      aria-label="Dark theme"
      aria-pressed={isDark}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark", { animate: true })}
      className={cn(
        "text-text-secondary hover:bg-bg-hover hover:text-text-primary rounded-control grid size-10 shrink-0 cursor-pointer place-items-center transition-colors duration-150 [-webkit-tap-highlight-color:transparent]",
        className,
      )}
    >
      <span aria-hidden="true" className="grid place-items-center">
        <Moon
          size={18}
          strokeWidth={1.8}
          className={cn(iconLayer, isDark ? hidden : shown)}
        />
        <Sun
          size={18}
          strokeWidth={1.8}
          className={cn(iconLayer, isDark ? shown : hidden)}
        />
      </span>
    </button>
  );
}
