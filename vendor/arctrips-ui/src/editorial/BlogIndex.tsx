"use client";

import { useRef, useState, type MouseEvent } from "react";
import { Button } from "../buttons-and-links";
import { Chip, EmptyState } from "../feedback-and-status";
import { Pagination } from "../navigation";
import { defaultPostHref, topics, type Post, type Topic } from "../lib/editorial";
import BlogPostCard from "./BlogPostCard";
import PostCardSkeleton from "./PostCardSkeleton";

export type BlogIndexStatus = "ready" | "loading" | "error";

export type BlogIndexProps = {
  /** Newest first. The first post of the filtered list leads the first page as the featured card. */
  posts: readonly Post[];
  /** Cards per page below the featured one. Default 6. */
  pageSize?: number;
  /** The channel filter on first render. Default "all". */
  initialTopic?: Topic | "all";
  status?: BlogIndexStatus;
  /** Shown as "Try again" in the error state. Pass it from a client component. */
  onRetry?: () => void;
  /** Where each post goes. Default is /blog/<slug>. */
  postHref?: (post: Post) => string;
};

type Filter = Topic | "all";

/** Page links are real links (?page=2), so they work without JavaScript; with it, a click changes the page in place. */
const pageHref = (page: number) => `?page=${page}`;

/**
 * The blog home: channel filter, a featured post, a grid of cards and page
 * links. Loading, empty and error are built in. Client component.
 */
export default function BlogIndex({ posts, pageSize = 6, initialTopic = "all", status = "ready", onRetry, postHref = defaultPostHref }: BlogIndexProps) {
  const [filter, setFilter] = useState<Filter>(initialTopic);
  const [page, setPage] = useState(1);
  const resultsHeading = useRef<HTMLHeadingElement>(null);

  const filtered = filter === "all" ? posts : posts.filter((post) => post.topic === filter);
  const gridPosts = filtered.slice(1);
  const pageCount = Math.max(1, Math.ceil(gridPosts.length / pageSize));
  const current = Math.min(page, pageCount);
  const featured = current === 1 ? filtered[0] : undefined;
  const pagePosts = gridPosts.slice((current - 1) * pageSize, current * pageSize);
  const firstShown = current === 1 ? 1 : 1 + (current - 1) * pageSize + 1;
  const lastShown = current === 1 ? (filtered.length === 0 ? 0 : 1 + pagePosts.length) : 1 + (current - 1) * pageSize + pagePosts.length;

  function choose(next: Filter) {
    setFilter(next);
    setPage(1);
  }

  function goTo(next: number) {
    setPage(next);
    requestAnimationFrame(() => resultsHeading.current?.focus());
  }

  /** Delegated click: the page links stay real anchors, and a plain click on one becomes a state change. */
  function onPageClick(event: MouseEvent<HTMLDivElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as HTMLElement).closest("a");
    if (!anchor) return;
    const next = Number(new URL(anchor.href).searchParams.get("page"));
    if (!Number.isInteger(next) || next < 1) return;
    event.preventDefault();
    goTo(next);
  }

  const countFor = (topic: Topic) => posts.filter((post) => post.topic === topic).length;

  return (
    <div className="flex flex-col gap-8">
      <div role="group" aria-label="Filter posts by channel" className="flex flex-wrap gap-2">
        <Chip selected={filter === "all"} onToggle={() => choose("all")} count={posts.length}>
          All
        </Chip>
        {topics.map((topic) => (
          <Chip key={topic} selected={filter === topic} onToggle={() => choose(topic)} count={countFor(topic)}>
            {topic}
          </Chip>
        ))}
      </div>

      {status === "loading" ? (
        <div className="flex flex-col gap-12" aria-busy="true">
          <PostCardSkeleton variant="featured" />
          <div className="@container">
            <ul className="grid grid-cols-1 gap-8 @xl:grid-cols-2 @4xl:grid-cols-3">
              {[0, 1, 2].map((slot) => (
                <li key={slot}>
                  <PostCardSkeleton />
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : status === "error" ? (
        <EmptyState
          tone="error"
          title="The posts did not load"
          body="Nothing was lost. Check your connection and try again."
          onRetry={onRetry}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={filter === "all" ? "No posts yet" : `No posts in ${filter} yet`}
          body={filter === "all" ? "New guides, reviews and reports land here as they are written." : "Pick another channel, or read everything we have published."}
          action={
            filter === "all" ? undefined : (
              <Button variant="outline" onClick={() => choose("all")}>
                See all posts
              </Button>
            )
          }
        />
      ) : (
        <div className="flex flex-col gap-12">
          <h2 ref={resultsHeading} tabIndex={-1} className="sr-only">
            {`Posts, page ${current} of ${pageCount}`}
          </h2>
          <p role="status" className="sr-only">
            {filter === "all" ? `${filtered.length} posts` : `${filtered.length} posts in ${filter}`}
          </p>
          {featured ? <BlogPostCard post={featured} variant="featured" href={postHref(featured)} /> : null}
          {featured && pagePosts.length > 0 ? <hr className="border-t border-neutral-150" /> : null}
          {pagePosts.length > 0 ? (
            <div className="@container">
              <ul className="grid grid-cols-1 gap-8 @xl:grid-cols-2 @4xl:grid-cols-3">
                {pagePosts.map((post) => (
                  <li key={post.slug} className="min-w-0">
                    <BlogPostCard post={post} href={postHref(post)} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {pageCount > 1 ? (
            <div onClick={onPageClick}>
              <Pagination
                page={current}
                pageCount={pageCount}
                hrefFor={pageHref}
                label="Posts pages"
                summary={`Showing ${firstShown} to ${lastShown} of ${filtered.length} posts`}
              />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
