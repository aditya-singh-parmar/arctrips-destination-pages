import { Avatar } from "../data-display";
import { formatDateMonthFirst } from "../lib/format";
import type { PostAuthor } from "../lib/editorial";

export type AuthorBylineProps = {
  author: PostAuthor;
  /** ISO date. */
  publishedAt: string;
  readingMinutes: number;
  /** plain is one muted line, "Name, July 28, 2026, 6 min read". card adds the avatar and the role. */
  variant?: "plain" | "card";
  /** card only. md is for the article header, sm for a footer or a list. */
  size?: "md" | "sm";
};

/** Who wrote it, and when. Plain by default; the card form adds an avatar that is decorative because the name is written beside it. Server component. */
export default function AuthorByline({ author, publishedAt, readingMinutes, variant = "plain", size = "md" }: AuthorBylineProps) {
  const date = <time dateTime={publishedAt}>{formatDateMonthFirst(publishedAt)}</time>;
  if (variant === "plain") {
    return (
      <p className="pt-2 text-control tabular-nums text-neutral-600">
        <span className="sr-only">By </span>
        {author.name}, {date}, {readingMinutes} min read
      </p>
    );
  }
  const meta = (
    <>
      {date} &middot; {readingMinutes} min read
    </>
  );
  return (
    <div className="flex items-center gap-4">
      <Avatar name={author.name} photo={author.avatar} size={size === "md" ? "lg" : "sm"} decorative />
      <div className="flex min-w-0 flex-col">
        <p className="text-control font-semibold text-neutral-900">
          <span className="sr-only">By </span>
          {author.name}
        </p>
        {size === "md" ? (
          <>
            <p className="text-control text-neutral-600">{author.role}</p>
            <p className="text-control tabular-nums text-neutral-600">{meta}</p>
          </>
        ) : (
          <p className="text-control tabular-nums text-neutral-600">{meta}</p>
        )}
      </div>
    </div>
  );
}
