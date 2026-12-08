import { Check, MessageSquare, Star } from "lucide-react";
import { Button } from "../buttons-and-links";
import { Skeleton } from "../feedback-and-status";
import { Avatar, Card } from "../data-display";
import { Caption } from "../typography";
import { formatCount, formatMonth } from "../lib/format";
import type { Host } from "../lib/types";

export type HostCardProps = {
  host: Host;
  /** Where "Message" goes. Use one of messageHref or onMessage. */
  messageHref?: string;
  onMessage?: () => void;
  state?: "loading" | "ready";
  /** A short line under the name, for example "Skipper and owner". */
  role?: string;
};

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "English", "English and Swedish", "English, French and Punjabi". */
function joinLanguages(languages: string[]): string {
  if (languages.length <= 1) return languages.join("");
  return `${languages.slice(0, -1).join(", ")} and ${languages[languages.length - 1]}`;
}

function HostSkeleton() {
  return (
    <Card>
      <div aria-busy="true" className="flex flex-col gap-6">
        <span className="sr-only">Loading host</span>
        <div className="flex items-center gap-4">
          <div className="size-16 shrink-0 *:size-full">
            <Skeleton shape="circle" />
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton height={6} width="3/4" />
            <Skeleton height={4} width="1/2" />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton height={4} width="1/2" />
          <Skeleton height={4} width="3/4" />
          <Skeleton height={4} width="1/3" />
        </div>
        <Skeleton shape="block" height={12} width="1/2" />
      </div>
    </Card>
  );
}

/** One fact about the host. Side by side when the card is wide, a label and value row when it is narrow. */
function Fact({ term, description }: { term: string; description: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 @md:flex-col @md:justify-start @md:gap-1">
      <dt className="text-control-sm font-normal text-neutral-600">{term}</dt>
      <dd className="text-right text-control font-semibold text-neutral-900 tabular-nums @md:text-left">{description}</dd>
    </div>
  );
}

/** Who runs this listing, with a way to contact them. Shows no email or phone. */
export default function HostCard({ host, messageHref, onMessage, state = "ready", role }: HostCardProps) {
  if (state === "loading") return <HostSkeleton />;
  const firstName = host.name.split(" ")[0];
  const hasAbout = Boolean(host.bio) || (host.credentials?.length ?? 0) > 0;
  return (
    <Card>
      <div className="@container">
        <div className="flex flex-col gap-6 @3xl:flex-row @3xl:gap-12">
          <div className="flex flex-col gap-4 @3xl:w-80 @3xl:shrink-0">
            <div className="flex items-center gap-4">
              <Avatar name={host.name} photo={host.avatar} size="lg" />
              <div className="flex min-w-0 flex-col gap-1">
                <h3 className="text-title font-medium text-neutral-900">{`Hosted by ${host.name}`}</h3>
                {role ? <Caption>{role}</Caption> : null}
                <Caption>{`Hosting in ${host.place} since ${formatMonth(host.since)}`}</Caption>
              </div>
            </div>
            {host.rating ? (
              <p className="flex items-center gap-2 text-control">
                <Star size={16} strokeWidth={2} aria-hidden="true" className="shrink-0 fill-warning-fill text-warning-fill" />
                <span className="font-medium text-neutral-900 tabular-nums">{host.rating.value.toFixed(1)}</span>
                <span className="text-neutral-600">{`(${formatCount(host.rating.count, "review", "reviews")})`}</span>
              </p>
            ) : null}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-6">
            {hasAbout ? (
              <div className="flex flex-col gap-3">
                {host.bio ? <p className="text-control text-neutral-600">{host.bio}</p> : null}
                {host.credentials && host.credentials.length > 0 ? (
                  <ul className="flex flex-col gap-2 text-control text-neutral-800">
                    {host.credentials.map((c) => (
                      <li key={c} className="flex items-start gap-2">
                        <Check size={16} strokeWidth={2} aria-hidden="true" className="mt-1 shrink-0 text-azure-600" />
                        {c}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
            <dl className={["flex flex-col gap-3 @md:grid @md:grid-cols-3 @md:gap-6", hasAbout ? "border-t border-neutral-150 pt-6" : ""].join(" ")}>
              <Fact term="Replies" description={capitalise(host.responseTime)} />
              <Fact term="Speaks" description={joinLanguages(host.languages)} />
              <Fact term="Listings" description={formatCount(host.listingsCount, "listing", "listings")} />
            </dl>
            <div>
              <Button variant="outline" iconStart={MessageSquare} href={messageHref} onClick={onMessage}>
                {`Message ${firstName}`}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
