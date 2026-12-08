import type { ReactNode } from "react";

export type MessageBubbleProps = {
  /** `mine` is the viewer's own message: azure-600 with paper text for a guest, azure-100 with ink in the host scope. `theirs` is neutral-50 with ink. */
  side: "mine" | "theirs";
  children: ReactNode;
  /** `text` is the 14px by 10px message padding. `media` is a 6px frame, for a message that holds photos. */
  content?: "text" | "media";
  /** The element that carries the bubble. Use `div` when the children hold blocks such as a photo grid. */
  as?: "p" | "div";
};

const sideClass = {
  mine: "bg-bubble-mine text-bubble-mine-ink",
  theirs: "bg-neutral-50 text-content",
} as const;

const contentClass = {
  text: "px-bubble-x py-bubble-y",
  media: "p-bubble-media",
} as const;

/**
 * One message in a conversation: a 14px rounded box at the body size and the
 * bubble line height, with the text as the box itself. Stacks, names and times
 * around it belong to the caller (MessageThread draws them). Server component.
 */
export default function MessageBubble({ side, children, content = "text", as = "p" }: MessageBubbleProps) {
  const Tag = as;
  return <Tag className={["rounded-card text-body leading-bubble whitespace-pre-wrap", contentClass[content], sideClass[side]].join(" ")}>{children}</Tag>;
}
