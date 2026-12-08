"use client";

import { useEffect, useRef, type MouseEvent, type PointerEvent, type RefObject, type SyntheticEvent } from "react";

/** How many modals hold the page scroll lock. Stacked modals release it together. */
let scrollLocks = 0;

const lockClass = "overflow-hidden";

function lockScroll() {
  scrollLocks += 1;
  document.documentElement.classList.add(lockClass);
}

function unlockScroll() {
  scrollLocks = Math.max(0, scrollLocks - 1);
  if (scrollLocks === 0) document.documentElement.classList.remove(lockClass);
}

type Options = {
  open: boolean;
  onClose: () => void;
  /** False while a task runs: Escape and a backdrop click are ignored. */
  dismissible?: boolean;
  /** Picks the element that takes focus on open. Return null to keep the browser default. */
  initialFocus?: (root: HTMLElement) => HTMLElement | null;
};

type ModalHandlers = {
  ref: RefObject<HTMLDialogElement | null>;
  onCancel: (event: SyntheticEvent<HTMLDialogElement>) => void;
  /** The native close event. It catches a second Escape, which some browsers let through. */
  onNativeClose: () => void;
  onPointerDown: (event: PointerEvent<HTMLDialogElement>) => void;
  onClick: (event: MouseEvent<HTMLDialogElement>) => void;
};

/**
 * The Modal recipe for a native dialog: showModal on open, close on close,
 * focus back to the opener, page scroll locked while open, Escape and a
 * backdrop click routed to onClose. Focus trap and inert background come
 * from the platform.
 */
export function useModal({ open, onClose, dismissible = true, initialFocus }: Options): ModalHandlers {
  const ref = useRef<HTMLDialogElement | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const locked = useRef(false);
  const downOnBackdrop = useRef(false);
  const focusPicker = useRef(initialFocus);
  focusPicker.current = initialFocus;
  const openNow = useRef(open);
  openNow.current = open;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current ??= document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
      if (!locked.current) {
        locked.current = true;
        lockScroll();
      }
      const pick = focusPicker.current?.(dialog);
      if (pick) pick.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
    if (!open) {
      if (locked.current) {
        locked.current = false;
        unlockScroll();
      }
      const back = opener.current;
      opener.current = null;
      if (back && back.isConnected) back.focus();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    return () => {
      if (dialog?.open) dialog.close();
      if (locked.current) {
        locked.current = false;
        unlockScroll();
      }
    };
  }, []);

  return {
    ref,
    onCancel: (event) => {
      event.preventDefault();
      if (dismissible) onClose();
    },
    onNativeClose: () => {
      if (!openNow.current) return;
      if (dismissible) onClose();
      else ref.current?.showModal();
    },
    onPointerDown: (event) => {
      downOnBackdrop.current = event.target === event.currentTarget;
    },
    onClick: (event) => {
      const started = downOnBackdrop.current;
      downOnBackdrop.current = false;
      if (dismissible && started && event.target === event.currentTarget) onClose();
    },
  };
}
