import { Badge } from "../feedback-and-status";
import { Breadcrumbs, type BreadcrumbItem } from "../navigation";
import { Lede } from "../typography";
import type { Post } from "../lib/editorial";
import ArticleFigure from "./ArticleFigure";
import AuthorByline from "./AuthorByline";

export type ArticleHeaderProps = {
  post: Post;
  /** `p` only when the page already has its own h1, as in a docs specimen. */
  as?: "h1" | "p";
  /** Shows a breadcrumb trail above the title. Off by default. */
  trail?: BreadcrumbItem[];
  /** Set on the article page, so the hero loads first. Default true. */
  priority?: boolean;
  /** The byline form. plain is one muted line. card adds an avatar and the role. */
  byline?: "plain" | "card";
};

/** The top of an article: the title at the section tier, the dek, a byline row with the channel and type as small badges, and the 4:3 hero. Server component. */
export default function ArticleHeader({ post, as = "h1", trail, priority = true, byline = "plain" }: ArticleHeaderProps) {
  const Title = as;
  return (
    <header className="flex flex-col gap-8">
      <div className="flex max-w-2xl flex-col gap-6">
        {trail ? <Breadcrumbs items={trail} /> : null}
        <div className="flex flex-col gap-4">
          <Title className="text-section text-balance text-neutral-900">{post.title}</Title>
          <Lede>{post.dek}</Lede>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brand" size="sm">
              {post.topic}
            </Badge>
            <Badge tone="brand" size="sm">
              {post.kind}
            </Badge>
          </div>
          <AuthorByline author={post.author} publishedAt={post.publishedAt} readingMinutes={post.readingMinutes} variant={byline} />
        </div>
      </div>
      <ArticleFigure photo={post.hero} size="full" priority={priority} />
    </header>
  );
}
