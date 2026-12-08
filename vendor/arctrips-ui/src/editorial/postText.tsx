import { formatDateMonthFirst } from "../lib/format";
import type { Post } from "../lib/editorial";

/**
 * "Arc Outdoors · Guide · July 14, 2026 · 3 min read": the channel and the post
 * type lead the meta line, so no label sits above a heading. The author joins
 * the front only when showAuthor is on. Dates go through lib/format.ts.
 */
export function PostMeta({ post, showAuthor = false }: { post: Pick<Post, "topic" | "kind" | "author" | "publishedAt" | "readingMinutes">; showAuthor?: boolean }) {
  return (
    <p className="text-control text-neutral-600 tabular-nums">
      {showAuthor ? <>{post.author.name} &middot; </> : null}
      {post.topic} &middot; {post.kind} &middot; <time dateTime={post.publishedAt}>{formatDateMonthFirst(post.publishedAt)}</time> &middot; {post.readingMinutes} min read
    </p>
  );
}
