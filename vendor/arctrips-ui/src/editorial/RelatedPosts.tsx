import { useId, type ReactNode } from "react";
import { Heading } from "../typography";
import { defaultPostHref, type Post } from "../lib/editorial";
import BlogPostCard from "./BlogPostCard";
import PostCardSkeleton from "./PostCardSkeleton";

export type RelatedPostsProps = {
  posts: readonly Post[];
  /** The section heading. Default "Keep reading". */
  heading?: string;
  /** cards shows photos in a row of three, compact is a photo-free list. */
  variant?: "cards" | "compact";
  /** Where each post goes. Default is /blog/<slug>. */
  hrefFor?: (post: Post) => string;
  /** Shows skeletons in the layout of the variant. */
  loading?: boolean;
  /** Sits under the grid, for example a secondary button "All articles" with a back arrow. */
  footer?: ReactNode;
};

const MAX_POSTS = 3;

/** Up to three more posts under an article. It renders nothing when there are none. Server component. */
export default function RelatedPosts({ posts, heading = "Keep reading", variant = "cards", hrefFor = defaultPostHref, loading = false, footer }: RelatedPostsProps) {
  const headingId = useId();
  const shown: (Post | null)[] = loading ? [null, null, null] : posts.slice(0, MAX_POSTS);
  if (shown.length === 0) return null;

  return (
    <section aria-labelledby={headingId} aria-busy={loading || undefined} className="flex flex-col gap-8">
      <Heading level={2} size="panel" id={headingId}>
        {heading}
      </Heading>
      {variant === "compact" ? (
        <ul className="divide-y divide-neutral-150 border-y border-neutral-150">
          {shown.map((post, index) => (
            <li key={post?.slug ?? index}>
              {post ? <BlogPostCard post={post} variant="compact" href={hrefFor(post)} /> : <PostCardSkeleton variant="compact" />}
            </li>
          ))}
        </ul>
      ) : (
        <div className="@container">
          <ul className="grid grid-cols-1 gap-8 @2xl:grid-cols-3">
            {shown.map((post, index) => (
              <li key={post?.slug ?? index} className="min-w-0">
                {post ? <BlogPostCard post={post} href={hrefFor(post)} /> : <PostCardSkeleton />}
              </li>
            ))}
          </ul>
        </div>
      )}
      {footer ? <div>{footer}</div> : null}
    </section>
  );
}
