/**
 * The Input recipe, ported from Whale Watching and shared by TextField, TextArea
 * and Select. Radius 14px (9px in the host scope), px-3, 4px vertical (none in the host scope; a textarea sets its own), 17px text below md and 14px from md, a 3px focus
 * ring at half strength, a tinted invalid state. There is no hover change.
 * Height is left to each component: TextField and Select use controlHeight,
 * TextArea grows with its content.
 */
const base = "w-full min-w-0 border placeholder:text-hint transition-colors duration-150 ease-arc";

/** What the control sets itself: a single line takes the 4px vertical padding and the body text; a textarea sets its own padding; the amount field sets its own size. */
const kindClass = {
  line: "py-input-y text-body md:text-control",
  area: "py-area-y text-body md:text-control",
  areaTall: "py-2 text-body md:text-control",
  composer: "py-composer-y text-body leading-bubble md:text-control",
  amount: "py-0 text-amount",
} as const;
export type InputKind = keyof typeof kindClass;

/** `default` is the box. `pill` is fully round with 16px sides: the search and sort controls on a host tab row. `composer` is the 14px radius with the composer sides: the message box. */
export type InputShape = "default" | "pill" | "composer";
/** `content` is the text colour of the scope. `heading` is the Select value ink: navy in the host scope. */
export type InputInk = "content" | "heading";
const shapeClass: Record<InputShape, string> = { default: "rounded-input px-3", pill: "rounded-full px-pill-x", composer: "rounded-card px-composer-x" };
const inkClass: Record<InputInk, string> = { content: "text-content", heading: "text-heading" };

/** 44px below md (the touch target), 36px from md where a pointer is fine (44px in the host scope). Also the single-line line height, which TextArea does not take. */
export const controlHeight = "h-11 md:h-input-h leading-field md:leading-field-md";
/** The pill is 44px at every width. */
export const pillHeight = "h-11 leading-field md:leading-field-md";

/** `default` is 44px below md and 36px from md. `tall` stays 44px at every width (pillHeight), for a form that is the page. */
export type FieldSize = "default" | "tall";

const idle = "border-neutral-200 bg-paper focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50 focus-visible:outline-none";
const invalidClass = "border-error-600 bg-error-100 ring-3 ring-error-600/25 focus-visible:border-error-600 focus-visible:ring-error-600/40 focus-visible:outline-none";

/** Disabled wins over invalid. */
const locked =
  "disabled:cursor-not-allowed disabled:border-neutral-150 disabled:bg-neutral-50 disabled:text-neutral-600 disabled:ring-0";

/** Applied by the component only for a text input or textarea that is readOnly and not disabled. Never on a Select trigger. */
const readOnlyClass = "rounded-t-none rounded-b-none border-transparent border-b-neutral-200 bg-transparent px-0 font-medium ring-0";

/** Focus as plain classes, for a docs page that has to show it. */
const previewClass = {
  focus: "border-azure-600! ring-3 ring-azure-600/50",
} as const;

export type InputPreview = keyof typeof previewClass;

/** readOnly drops the box and keeps a hairline under the value. */
export function inputClasses(invalid: boolean, preview?: InputPreview, readOnly = false, shape: InputShape = "default", ink: InputInk = "content", kind: InputKind = "line"): string {
  return [base, kindClass[kind], shapeClass[shape], inkClass[ink], invalid ? invalidClass : idle, locked, readOnly ? readOnlyClass : "", preview ? previewClass[preview] : ""].filter(Boolean).join(" ");
}

/** The 16px box of Checkbox, RadioGroup and ChoiceCardGroup. The caller adds the shape and the checked fill. */
export const choiceBox =
  "peer size-4 shrink-0 appearance-none border border-neutral-200 bg-paper transition-colors duration-150 ease-arc focus-visible:ring-3 focus-visible:ring-azure-600/50 focus-visible:outline-none disabled:opacity-50";

/** The invalid look of a choice box. */
export const choiceInvalid = "border-error-600! ring-3 ring-error-600/20";
