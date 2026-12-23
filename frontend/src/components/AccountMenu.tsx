import { useEffect, useId, useRef, useState } from "react";
import { useClerk, useUser } from "@clerk/react";
import { ChevronsUpDown, LogOut, UserRound, UserRoundCog } from "lucide-react";
import { BrandTile } from "./BrandTile";
import { usePresence } from "../hooks/usePresence";
import { useLogout } from "../hooks/useLogout";
import { cn } from "../lib/utils";

const CLOSE_MS = 150;

type AccountMenuProps = {
  /** full: avatar, name and chevron, for the desktop sidebar footer.
      compact: the avatar alone, for the top bar on smaller screens. */
  variant: "full" | "compact";
  className?: string;
};

/**
 * Who is signed in, Manage account and Log out. A disclosure rather than an
 * ARIA menu: it holds two actions, so Tab reaches them with no arrow-key model
 * to learn. Closes on Escape (focus back to the button), on a press outside,
 * or when focus leaves it, including into an embedded video or post (an
 * iframe, whose presses never reach this document).
 */
export function AccountMenu({ variant, className }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const { present, closing } = usePresence(open, CLOSE_MS);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const logout = useLogout();
  const { openUserProfile } = useClerk();
  const { user } = useUser();

  const username = user?.username;
  const name = username ?? "Your account";
  const initial = username
    ? Array.from(username.trim())[0]?.toLocaleUpperCase()
    : undefined;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    const close = () => setOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("blur", close);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("blur", close);
    };
  }, [open]);

  const avatar = (
    <BrandTile className="size-8 rounded-lg text-sm font-semibold">
      {initial ?? <UserRound size={17} strokeWidth={2} />}
    </BrandTile>
  );

  return (
    <div
      ref={rootRef}
      className={cn("relative", className)}
      onBlur={(event) => {
        // relatedTarget is null when a press lands on plain text inside;
        // that is not leaving, so only a real focus target outside closes.
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Account, ${name}`}
        aria-expanded={open}
        aria-controls={panelId}
        title={variant === "compact" ? name : undefined}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className={cn(
          "rounded-control hover:bg-bg-hover aria-expanded:bg-bg-hover cursor-pointer transition-colors duration-150 [-webkit-tap-highlight-color:transparent]",
          variant === "full"
            ? "flex min-h-12 w-full items-center gap-3 px-2 text-left"
            : "grid size-10 shrink-0 place-items-center",
        )}
      >
        {avatar}
        {variant === "full" && (
          <>
            <span className="text-text-primary min-w-0 flex-1 truncate text-sm font-medium">
              {name}
            </span>
            <ChevronsUpDown
              size={16}
              strokeWidth={1.8}
              aria-hidden="true"
              className="text-text-secondary shrink-0"
            />
          </>
        )}
      </button>

      {present && (
        <div
          id={panelId}
          className={cn(
            "bg-bg-popover border-border-popover absolute z-40 rounded-xl border p-2 shadow-lg shadow-black/10 dark:shadow-black/50",
            "ease-smooth transition-[opacity,scale] duration-200 starting:opacity-0 motion-safe:starting:scale-97",
            // Grows out of the button: upward from the sidebar footer;
            // down from the top bar, kept on screen at either edge.
            variant === "full"
              ? "bottom-full left-0 mb-2 w-full origin-bottom"
              : "top-full right-0 mt-2 w-60 origin-top-right sm:right-auto sm:left-0 sm:origin-top-left",
            closing &&
              "pointer-events-none opacity-0 duration-150 motion-safe:scale-97",
          )}
        >
          {username && (
            <div className="border-border-separator mb-2 border-b px-2.5 pt-1.5 pb-3">
              <p className="text-text-secondary text-xs">Signed in as</p>
              <p
                className="text-text-primary truncate text-sm font-medium"
                title={username}
              >
                {username}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              // Clerk's modal gives focus back to whatever had it when it
              // opened. This button is about to unmount, so hand focus to the
              // account button first, which stays.
              setOpen(false);
              triggerRef.current?.focus();
              openUserProfile();
            }}
            className="text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:bg-bg-hover focus-visible:text-text-primary flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors duration-150"
          >
            <UserRoundCog size={17} strokeWidth={1.8} aria-hidden="true" />
            Manage account
          </button>
          <button
            type="button"
            onClick={() => logout()}
            className="text-text-secondary hover:bg-danger-subtle hover:text-danger-text focus-visible:bg-danger-subtle focus-visible:text-danger-text flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors duration-150"
          >
            <LogOut size={17} strokeWidth={1.8} aria-hidden="true" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
