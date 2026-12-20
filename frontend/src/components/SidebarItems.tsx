import type { LucideIcon } from "lucide-react";
import { cn } from "../lib/utils";

interface SidebarItemsProps {
  text: string;
  icon: LucideIcon;
  active?: boolean;
  onClick?: () => void;
}

export const SidebarItems = ({
  text,
  icon: Icon,
  active = false,
  onClick,
}: SidebarItemsProps) => {
  return (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      className={cn(
        "rounded-control flex min-h-10 cursor-pointer items-center justify-center gap-2 px-3 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm lg:justify-start lg:px-3",
        active
          ? "bg-bg-selected text-text-on-selected"
          : "text-text-secondary hover:bg-bg-hover hover:text-text-primary",
      )}
    >
      {/* Below 360px the three labels only fit without their icons. */}
      <Icon size={17} strokeWidth={1.8} className="shrink-0 max-[359px]:hidden" />
      {text}
    </button>
  );
};
