export type SkipLinkProps = {
  /** The id of the element to move focus to. That element needs tabIndex={-1}. Whale-shaped shells use "content". */
  targetId?: string;
  children?: string;
};

export default function SkipLink({ targetId = "main", children = "Skip to content" }: SkipLinkProps) {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:inline-flex focus:h-11 focus:items-center focus:rounded-full focus:bg-navy focus:px-6 focus:text-control focus:font-medium focus:text-paper focus:shadow-raise"
    >
      {children}
    </a>
  );
}
