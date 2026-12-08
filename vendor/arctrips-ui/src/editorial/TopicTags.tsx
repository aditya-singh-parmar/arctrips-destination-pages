import Link from "next/link";
import { defaultTopicHref, type Topic } from "../lib/editorial";

export type TopicTagsProps = {
  topics: readonly Topic[];
  /** Where each channel chip goes. Default is /blog/topic/<channel>. */
  hrefFor?: (topic: Topic) => string;
  /** The channel being read or filtered. It takes the selected look and aria-current. */
  current?: Topic;
  /** The accessible name of the navigation. Default "Channels". */
  label?: string;
};

const chip =
  "inline-flex min-h-tap items-center rounded-full border px-4 text-control font-medium whitespace-nowrap transition-colors duration-150 ease-arc";
const rest = "border-neutral-150 bg-paper text-neutral-900 hover:bg-azure-100 active:bg-azure-200";
const selected = "border-azure-600 bg-azure-100 text-azure-800 hover:bg-azure-200 active:bg-azure-250";

/** Channel chips as links. They sit under the content or in a byline row, never above a heading. Use it where a post names its channel; use Chip for filters that change a list in place. Server component. */
export default function TopicTags({ topics, hrefFor = defaultTopicHref, current, label = "Channels" }: TopicTagsProps) {
  if (topics.length === 0) return null;
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {topics.map((topic) => (
          <li key={topic}>
            <Link href={hrefFor(topic)} aria-current={topic === current ? "page" : undefined} className={`${chip} ${topic === current ? selected : rest}`}>
              {topic}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
