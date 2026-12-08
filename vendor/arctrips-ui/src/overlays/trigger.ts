const triggerSelector = 'button, a[href], [role="link"], input, select, textarea, [tabindex]:not([tabindex="-1"])';

const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The first focusable element inside a wrapper: the trigger the caller rendered. */
export function findTrigger(wrapper: HTMLElement | null, exclude?: HTMLElement | null): HTMLElement | null {
  if (!wrapper) return null;
  const all = Array.from(wrapper.querySelectorAll<HTMLElement>(triggerSelector));
  return all.find((el) => !exclude || !exclude.contains(el)) ?? null;
}

/** Visible, enabled focusable descendants of a panel, in tree order. */
export function focusableIn(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(focusableSelector));
}
