import { Brain, Twitter, Youtube } from "lucide-react";
import { Link } from "react-router";
import { AccountMenu } from "./AccountMenu";
import { BrandTile } from "./BrandTile";
import { SidebarItems } from "./SidebarItems";
import { ThemeToggle } from "./ThemeToggle";

type SidebarProps = {
  activeFilter: "all" | "twitter" | "youtube";
  onFilterChange: (filter: "all" | "twitter" | "youtube") => void;
};

export const Sidebar = ({ activeFilter, onFilterChange }: SidebarProps) => {
  return (
    <aside className="bg-bg-chrome border-border-chrome fixed inset-x-0 top-0 z-30 flex h-auto min-h-16 flex-wrap items-center justify-between gap-y-2 border-b px-4 py-2 backdrop-blur-xl backdrop-saturate-155 sm:h-16 sm:flex-nowrap sm:gap-x-4 sm:py-0 lg:inset-y-0 lg:right-auto lg:h-auto lg:w-62 lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start lg:border-r lg:border-b-0 lg:px-5 lg:py-7">
      <div className="flex w-full items-center justify-between gap-2 sm:w-auto lg:w-full">
        <Link
          to="/dashboard"
          className="text-text-primary flex items-center gap-2.5 rounded-xl text-[15px] font-semibold tracking-tight"
        >
          <BrandTile />
          <span>Braindock</span>
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle className="lg:-mr-2" />
          <AccountMenu variant="compact" className="lg:hidden" />
        </div>
      </div>

      <nav
        aria-label="Content collections"
        className="flex w-full items-center justify-between gap-1 sm:w-auto sm:justify-normal lg:mt-14 lg:w-auto lg:flex-col lg:items-stretch"
      >
        <SidebarItems
          icon={Brain}
          text="Everything"
          active={activeFilter === "all"}
          onClick={() => onFilterChange("all")}
        />
        <SidebarItems
          icon={Twitter}
          text="X / Twitter"
          active={activeFilter === "twitter"}
          onClick={() => onFilterChange("twitter")}
        />
        <SidebarItems
          icon={Youtube}
          text="YouTube"
          active={activeFilter === "youtube"}
          onClick={() => onFilterChange("youtube")}
        />
      </nav>

      <div className="bg-bg-subtle text-text-secondary border-border-inset mt-auto hidden rounded-xl border p-4 text-sm leading-6 lg:block">
        Keep the things that make you think.
      </div>

      <AccountMenu variant="full" className="mt-3 hidden lg:block" />
    </aside>
  );
};
