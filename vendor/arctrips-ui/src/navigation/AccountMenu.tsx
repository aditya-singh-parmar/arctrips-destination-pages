"use client";

import { ChevronRight, CircleHelp, LogIn, LogOut, Menu, Repeat, User, UserPlus, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { Avatar } from "../data-display";
import { BottomSheet } from "../overlays";
import { closedClass, openClass, panelBase, placementClass, useFlip } from "../overlays/floating";
import type { Photo } from "../lib/types";

type ItemBase = {
  label: string;
  icon: LucideIcon;
  /** A number after the label. 0 shows nothing, a number over 99 reads 99+, "loading" shows a skeleton. */
  count?: number | "loading";
  /** What the count counts, spoken after the number. Default "unread". */
  countLabel?: string;
};

/** A row of the menu: a link (`href`) or an action (`onSelect`). */
export type AccountMenuItem = ItemBase & ({ href: string; onSelect?: never } | { onSelect: () => void; href?: never });

type Shared = {
  /** Below this width the menu opens as a bottom sheet titled Menu. `always` and `never` pin one form, for specimens. Default "md". */
  sheetBelow?: "md" | "lg" | "always" | "never";
  /** Controlled open state. Leave it out and the menu keeps its own. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * `pill` is the menu icon and avatar in a bordered pill (default). `avatar` is the host header button: a 44px navy
   * round with white initials, no menu icon and no border. The unread dot stays. Signed in only.
   */
  trigger?: "pill" | "avatar";
};

export type AccountMenuProps =
  | (Shared & {
      status?: "signed-in";
      /** The signed-in person's full name. Long names truncate and keep the full name in a title. */
      name: string;
      photo?: Photo;
      /** A line under the name, for example "Co-host for Owen Mercer". */
      detail?: string;
      /** Where the profile card goes. */
      profileHref: string;
      /** Groups of rows, with a hairline between groups. The trigger's unread dot shows when the counts add up to more than 0. */
      groups: AccountMenuItem[][];
      /** For an account that hosts: the row above Sign out. Only drawn when passed. */
      modeSwitch?: { to: "hosting" | "travelling"; onSwitch: () => void };
      onSignOut: () => void;
    })
  | (Shared & {
      status: "signed-out";
      /** Default "/signin". */
      signInHref?: string;
      /** Default "/signup". */
      createAccountHref?: string;
      /** Default "/help". */
      helpHref?: string;
    })
  | { status: "loading" };

const mediaQuery = { md: "(min-width: 48rem)", lg: "(min-width: 64rem)", always: "(min-width: 48rem)", never: "(min-width: 0px)" } as const;

function useWide(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => true,
  );
}

const trigClass =
  "inline-flex h-11 items-center gap-3 rounded-full border border-neutral-150 bg-paper pr-1 pl-4 text-neutral-900 transition-colors duration-150 ease-arc hover:border-neutral-200 hover:bg-neutral-50 active:bg-azure-100 aria-expanded:border-neutral-200 aria-expanded:bg-neutral-50";

const avatarTrigClass =
  "relative inline-flex size-11 items-center justify-center rounded-full transition-opacity duration-150 ease-arc hover:opacity-90 focus-visible:outline-offset-2";

const rowBase =
  "flex w-full items-center gap-3 rounded-control px-3 text-left text-control font-menu text-content transition-colors duration-150 ease-arc hover:bg-neutral-50 focus-visible:bg-neutral-50 active:bg-azure-100";

const separator = <div role="separator" className="my-1 h-px bg-neutral-150" />;

function spokenCount(count: number): string {
  return count > 99 ? "more than 99" : String(count);
}

function Count({ count, noun }: { count: number | "loading"; noun: string }) {
  if (count === "loading") {
    return (
      <>
        <span aria-hidden="true" className="h-6 w-7 shrink-0 animate-shimmer rounded-full bg-neutral-100" />
        <span className="sr-only">, loading count</span>
      </>
    );
  }
  if (count <= 0) return null;
  return (
    <>
      <span aria-hidden="true" className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-azure-100 px-2 text-control-sm font-semibold text-azure-800 tabular-nums">
        {count > 99 ? "99+" : count}
      </span>
      <span className="sr-only">
        , {spokenCount(count)} {noun}
      </span>
    </>
  );
}

type Ctx = {
  sheet: boolean;
  /** Closes the menu. `focus` returns focus to the trigger. */
  pick: (focus: boolean) => void;
};

function Row({ item, ctx, strong = false }: { item: AccountMenuItem; ctx: Ctx; strong?: boolean }) {
  const Icon = item.icon;
  const className = `${rowBase} ${ctx.sheet ? "min-h-12" : "min-h-tap"} ${strong ? "font-semibold text-navy" : ""}`;
  const content = (
    <>
      <Icon size={20} strokeWidth={2} aria-hidden="true" className="shrink-0 text-neutral-700" />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.count === undefined ? null : <Count count={item.count} noun={item.countLabel ?? "unread"} />}
    </>
  );
  if (item.href !== undefined) {
    const external = item.href.startsWith("http");
    return external ? (
      <a role="menuitem" tabIndex={-1} href={item.href} target="_blank" rel="noopener noreferrer" className={className} onClick={() => ctx.pick(true)}>
        {content}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    ) : (
      <Link role="menuitem" tabIndex={-1} href={item.href} className={className} onClick={() => ctx.pick(true)}>
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      className={className}
      onClick={() => {
        item.onSelect();
        ctx.pick(true);
      }}
    >
      {content}
    </button>
  );
}

type ShellProps = {
  /** The accessible name of the trigger. */
  triggerLabel: string;
  triggerContent: ReactNode;
  children: (ctx: Ctx) => ReactNode;
} & Shared;

/** The trigger, the dropdown panel from md up and the bottom sheet below it. Keyboard: APG menu button. */
function MenuShell({ triggerLabel, triggerContent, children, sheetBelow = "md", open, onOpenChange, trigger: triggerStyle = "pill" }: ShellProps) {
  const panelId = useId();
  const wrapper = useRef<HTMLDivElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const intent = useRef<"first" | "last">("first");
  const typed = useRef({ text: "", at: 0 });
  const [inner, setInner] = useState(false);
  const isOpen = open ?? inner;
  const wasOpen = useRef(isOpen);
  const wide = useWide(mediaQuery[sheetBelow]);
  const sheet = sheetBelow === "always" || !wide;
  const placed = useFlip(isOpen, "below-end", wrapper, panel, true);

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );
  const restoreFocus = useRef(false);
  const close = useCallback(
    (focus: boolean) => {
      restoreFocus.current = focus;
      setOpen(false);
      if (focus) trigger.current?.focus();
    },
    [setOpen],
  );

  // The sheet is a modal dialog and keeps the page inert until it has closed, so focus returns after the close, too.
  useEffect(() => {
    if (!isOpen && restoreFocus.current) {
      restoreFocus.current = false;
      trigger.current?.focus();
    }
  }, [isOpen]);

  const reachable = useCallback((): HTMLElement[] => (panel.current ? Array.from(panel.current.querySelectorAll<HTMLElement>('[role="menuitem"]')) : []), []);

  useEffect(() => {
    if (sheet) return;
    if (isOpen && !wasOpen.current) {
      const list = reachable();
      (intent.current === "last" ? list[list.length - 1] : list[0])?.focus();
    }
    wasOpen.current = isOpen;
    intent.current = "first";
  }, [isOpen, sheet, reachable]);

  useEffect(() => {
    if (!isOpen || sheet) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen, sheet, setOpen]);

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      intent.current = event.key === "ArrowUp" ? "last" : "first";
      if (sheet) setOpen(true);
      else if (isOpen) {
        const list = reachable();
        (event.key === "ArrowUp" ? list[list.length - 1] : list[0])?.focus();
      } else setOpen(true);
    } else if (event.key === "Escape" && isOpen && !sheet) close(true);
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const list = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    const index = list.indexOf(target);
    const focusAt = (i: number) => list[(i + list.length) % list.length]?.focus();
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusAt(index + 1);
        return;
      case "ArrowUp":
        event.preventDefault();
        focusAt(index < 0 ? -1 : index - 1);
        return;
      case "Home":
        event.preventDefault();
        list[0]?.focus();
        return;
      case "End":
        event.preventDefault();
        list[list.length - 1]?.focus();
        return;
      case "Escape":
        if (!sheet) {
          event.preventDefault();
          close(true);
        }
        return;
      case "Tab":
        // Tab leaves the menu. Focus goes to the trigger first, so Tab continues in page order from there.
        if (!sheet) close(true);
        return;
      case " ":
        if (target.tagName === "A") {
          event.preventDefault();
          target.click();
        }
        return;
      default:
        break;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      const state = typed.current;
      state.text = now - state.at > 600 ? event.key.toLowerCase() : state.text + event.key.toLowerCase();
      state.at = now;
      const from = state.text.length === 1 ? index + 1 : index;
      for (let step = 0; step < list.length; step += 1) {
        const candidate = list[(from + step) % list.length];
        if (candidate.textContent?.trim().toLowerCase().startsWith(state.text)) {
          candidate.focus();
          break;
        }
      }
    }
  };

  // A specimen held open (never a sheet, open forced) keeps its panel in the page flow, so it takes its own height.
  const inFlow = sheetBelow === "never" && open === true;
  const ctx: Ctx = { sheet, pick: close };
  const menu = (
    <div role="menu" aria-label="Account" onKeyDown={onMenuKeyDown} className="flex flex-col">
      {children(ctx)}
    </div>
  );

  return (
    <div ref={wrapper} className={inFlow ? "flex w-full flex-col items-end" : "relative inline-flex"}>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={sheet ? undefined : panelId}
        aria-label={triggerLabel}
        onClick={() => setOpen(!isOpen)}
        onKeyDown={onTriggerKeyDown}
        className={triggerStyle === "avatar" ? avatarTrigClass : trigClass}
      >
        {triggerContent}
      </button>
      {sheet ? (
        <BottomSheet open={isOpen} onClose={() => close(true)} title="Menu">
          {menu}
        </BottomSheet>
      ) : (
        <div ref={panel} id={panelId} className={[panelBase, "max-h-screen w-80 overflow-y-auto p-2", inFlow ? "static mt-2 max-w-full" : placementClass[placed], isOpen ? openClass : closedClass].join(" ")}>
          {menu}
        </div>
      )}
    </div>
  );
}

const menuIcon = <Menu aria-hidden="true" size={16} strokeWidth={2} className="shrink-0" />;

function SignedOut({ signInHref = "/signin", createAccountHref = "/signup", helpHref = "/help", ...shared }: Extract<AccountMenuProps, { status: "signed-out" }>) {
  return (
    <MenuShell
      {...shared}
      trigger="pill"
      triggerLabel="Account menu, signed out"
      triggerContent={
        <>
          {menuIcon}
          <span aria-hidden="true" className="inline-flex size-8 items-center justify-center overflow-hidden rounded-full bg-neutral-100 text-neutral-600">
            <User size={20} strokeWidth={2} fill="currentColor" />
          </span>
        </>
      }
    >
      {(ctx) => (
        <>
          <Row ctx={ctx} strong item={{ label: "Sign in", icon: LogIn, href: signInHref }} />
          <Row ctx={ctx} item={{ label: "Create account", icon: UserPlus, href: createAccountHref }} />
          {separator}
          <Row ctx={ctx} item={{ label: "Help centre", icon: CircleHelp, href: helpHref }} />
        </>
      )}
    </MenuShell>
  );
}

function SignedIn({ name, photo, detail, profileHref, groups, modeSwitch, onSignOut, ...shared }: Extract<AccountMenuProps, { status?: "signed-in" }>) {
  const unread = groups.flat().reduce((sum, item) => sum + (typeof item.count === "number" ? item.count : 0), 0);
  const label = `Account menu for ${name}${unread > 0 ? `, ${spokenCount(unread)} unread` : ""}`;
  return (
    <MenuShell
      {...shared}
      triggerLabel={label}
      triggerContent={
        shared.trigger === "avatar" ? (
          <>
            <Avatar name={name} photo={photo} size="xl" tone="solid" />
            {unread > 0 ? <span aria-hidden="true" className="absolute top-0 right-0 size-3 rounded-full bg-azure-600 ring-2 ring-paper" /> : null}
          </>
        ) : (
          <>
            {menuIcon}
            <span className="relative inline-flex">
              <Avatar name={name} photo={photo} size="md" />
              {unread > 0 ? <span aria-hidden="true" className="absolute -top-1 -right-1 size-3 rounded-full bg-azure-600 ring-2 ring-paper" /> : null}
            </span>
          </>
        )
      }
    >
      {(ctx) => (
        <>
          <Link
            role="menuitem"
            tabIndex={-1}
            href={profileHref}
            title={name}
            onClick={() => ctx.pick(true)}
            className={`${rowBase} min-h-18 p-3`}
          >
            <Avatar name={name} photo={photo} size="xl" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-semibold text-navy">{name}</span>
              {detail ? <span className="truncate text-control-sm font-normal text-neutral-600">{detail}</span> : null}
              <span className="text-control-sm font-semibold text-azure-600">View profile</span>
            </span>
            <ChevronRight size={16} strokeWidth={2} aria-hidden="true" className="shrink-0 text-neutral-500" />
          </Link>
          {separator}
          {groups.map((group, gi) => (
            <Fragment key={gi}>
              {gi > 0 ? separator : null}
              {group.map((item) => (
                <Row key={item.label} ctx={ctx} item={item} />
              ))}
            </Fragment>
          ))}
          {separator}
          {modeSwitch ? <Row ctx={ctx} item={{ label: `Switch to ${modeSwitch.to}`, icon: Repeat, onSelect: modeSwitch.onSwitch }} /> : null}
          <Row ctx={ctx} item={{ label: "Sign out", icon: LogOut, onSelect: onSignOut }} />
        </>
      )}
    </MenuShell>
  );
}

/**
 * The account trigger and its menu: a pill with a menu icon and an avatar,
 * opening a dropdown from md up and a bottom sheet below it. Signed in (a
 * profile card, groups of rows with counts, an optional mode switch and Sign
 * out), signed out (Sign in, Create account, Help centre) and loading (a
 * skeleton pill). Use it in the header's actions on the guest and host sides.
 * Client component.
 */
export default function AccountMenu(props: AccountMenuProps) {
  if (props.status === "loading") {
    return <span role="status" aria-label="Loading account" className="inline-flex h-11 w-20 animate-shimmer rounded-full bg-neutral-100" />;
  }
  if (props.status === "signed-out") return <SignedOut {...props} />;
  return <SignedIn {...props} />;
}
