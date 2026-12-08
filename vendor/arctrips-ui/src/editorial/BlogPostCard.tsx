import Image from "next/image";
import Link from "next/link";
import { Heading } from "../typography";
import { defaultPostHref, type Post } from "../lib/editorial";
import PostCardSkeleton from "./PostCardSkeleton";
import { PostMeta } from "./postText";

export type BlogPostCardVariant = "default" | "featured" | "compact";

type BlogPostCardCommon = {
  variant?: BlogPostCardVariant;
  /** Where the card goes. Default is /blog/<slug>. */
  href?: string;
  /** The heading level of the title. Default 3, under a section h2. */
  headingLevel?: 2 | 3;
  /** Set on the first card of a page, so its photo loads first. */
  priority?: boolean;
};

/** A post to show, or `loading` for a skeleton in the real layout of the variant, which needs no post. */
export type BlogPostCardProps = BlogPostCardCommon & ({ post: Post; loading?: false } | { loading: true; post?: undefined });

/** The whole card is one target: the title link stretches over it. The ring is drawn on the card. */
const focusRing = "has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-azure-600";
const stretchedLink = "after:absolute after:inset-0 underline-offset-4 group-hover:underline focus-visible:outline-transparent";
const photoFrame = "relative aspect-4/3 w-full overflow-hidden rounded-card shadow-media";
const photoZoom = "object-cover transition-transform duration-500 ease-arc motion-safe:group-hover:scale-105";

const photoSizes: Record<Exclude<BlogPostCardVariant, "compact">, string> = {
  default: "(min-width: 1024px) 384px, (min-width: 576px) 50vw, 100vw",
  featured: "(min-width: 1200px) 568px, (min-width: 768px) 50vw, 100vw",
};

/**
 * A post as a card: a 4:3 photo, title, excerpt and a meta line that starts with the channel and type.
 * Default suits a grid, featured leads an index, compact is a photo-free row
 * for lists. Server component.
 */
export default function BlogPostCard({ post, variant = "default", href, headingLevel = 3, priority = false }: BlogPostCardProps) {
  if (!post) return <PostCardSkeleton variant={variant} />;
  const target = href ?? defaultPostHref(post);
  const title = (
    <Heading level={headingLevel} size={variant === "featured" ? "section" : "panel"}>
      <Link href={target} className={stretchedLink}>
        {post.title}
      </Link>
    </Heading>
  );

  if (variant === "compact") {
    return (
      <article className="group relative flex flex-col gap-2 rounded-card px-4 py-4 transition-colors duration-150 ease-arc hover:bg-neutral-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-azure-600">
        {title}
        <PostMeta post={post} />
      </article>
    );
  }

  const photo = (
    <div className={photoFrame}>
      <Image src={post.hero.src} alt="" fill sizes={photoSizes[variant]} priority={priority} className={photoZoom} />
    </div>
  );

  if (variant === "featured") {
    return (
      <div className="@container">
        <article className={`group relative flex flex-col gap-6 rounded-card @2xl:grid @2xl:grid-cols-2 @2xl:items-center @2xl:gap-8 ${focusRing}`}>
          {photo}
          <div className="flex flex-col gap-4">
            {title}
            <p className="text-lede text-neutral-600">{post.dek}</p>
            <PostMeta post={post} />
          </div>
        </article>
      </div>
    );
  }

  return (
    <article className={`group relative flex h-full flex-col gap-4 rounded-card ${focusRing}`}>
      {photo}
      {title}
      <p className="flex-1 text-body text-neutral-600">{post.dek}</p>
      <PostMeta post={post} />
    </article>
  );
}
