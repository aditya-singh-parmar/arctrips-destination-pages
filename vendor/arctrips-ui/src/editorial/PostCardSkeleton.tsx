import { Skeleton } from "../feedback-and-status";

export type PostCardSkeletonVariant = "default" | "featured" | "compact";

/** The loading stand-in for BlogPostCard, in the real layout of each variant. Internal to this category. */
export default function PostCardSkeleton({ variant = "default" }: { variant?: PostCardSkeletonVariant }) {
  if (variant === "compact") {
    return (
      <div aria-busy="true" className="flex flex-col gap-2 px-4 py-4">
        <span className="sr-only">Loading</span>
        <Skeleton lines={2} height={6} />
        <Skeleton width="1/2" />
      </div>
    );
  }
  if (variant === "featured") {
    return (
      <div className="@container">
        <div aria-busy="true" className="flex flex-col gap-6 @2xl:grid @2xl:grid-cols-2 @2xl:items-center @2xl:gap-8">
          <span className="sr-only">Loading</span>
          <Skeleton shape="block" aspect="4/3" />
          <div className="flex flex-col gap-4">
            <Skeleton lines={3} height={8} />
            <Skeleton lines={3} />
            <Skeleton width="1/2" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <span className="sr-only">Loading</span>
      <Skeleton shape="block" aspect="4/3" />
      <Skeleton lines={2} height={6} />
      <Skeleton lines={2} />
      <Skeleton width="1/2" />
    </div>
  );
}
