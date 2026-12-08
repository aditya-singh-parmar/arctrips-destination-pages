import Image from "next/image";
import { ArticleBody, type ArticleBlock } from "../../../../../ds/components/Article";
import { ArrowLink } from "../../../../../ds/components/Button";
import { DestinationCard } from "../../../../../ds/components/Cards";
import { Faq } from "../../../../../ds/components/Content";
import { Grid, Section, SectionHeader, Wrap } from "../../../../../ds/components/Section";
import { activityById } from "../../_lib/catalog";
import { type ArticleWithBody, cloudinary, getDestination, getTown, itinerariesFor } from "../../_lib/content";
import { trail } from "../../_lib/nav";
import { href, route } from "../../_lib/urls";
import BookingPath from "../BookingPath";
import PageNav from "../PageNav";

const date = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function ArticlePage({ article }: { article: ArticleWithBody }) {
  const place = getDestination(article.location)!;
  const town = getTown(article.location);
  const activity = article.activity ? activityById.get(article.activity) : undefined;
  const blocks: ArticleBlock[] = article.json.blocks.map((b) => (b.type === "figure" ? { type: "figure", photo: cloudinary(b.id, b.alt, 1400, 933) } : b));
  const trips = itinerariesFor(article.location).slice(0, 3);
  return (
    <>
      <PageNav label={article.title} trail={trail(place.id, [{ label: "Travel guides", href: href(route.guidesHub()) }, { label: article.title }])} />
      <article>
        <Wrap className="pt-12 pb-8 md:pt-16">
          <div className="mx-auto flex max-w-measure flex-col gap-6">
            <h1 className="text-display text-neutral-900">{article.title}</h1>
            <p className="max-w-lede text-body text-neutral-600">{article.dek}</p>
            <p className="text-small text-neutral-600 tabular-nums">
              <span className="font-semibold text-neutral-900">{place.name}</span>
              {activity ? `, ${activity.name.toLowerCase()}` : ""}. {article.readingMinutes} minute read. Updated {date(article.publishedAt)}.
            </p>
          </div>
        </Wrap>
        <Wrap>
          <div className="relative aspect-video overflow-hidden rounded-card bg-neutral-100">
            <Image src={article.hero.src} alt={article.hero.alt} fill priority sizes="(min-width: 1200px) 1200px, 100vw" className="object-cover" />
          </div>
        </Wrap>
        <Wrap className="py-12">
          <div className="mx-auto max-w-measure">
            <ArticleBody blocks={blocks} />
          </div>
        </Wrap>
      </article>
      {article.json.faqs.length ? (
        <Faq heading="Frequently asked questions" items={article.json.faqs} schema />
      ) : null}
      {trips.length ? (
        <Section>
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader heading={`Itineraries through ${place.name}`} align="start" />
              <ArrowLink href={href(route.itineraries())}>All itineraries</ArrowLink>
            </div>
            <Grid cols={3}>
              {trips.map((i) => (
                <li key={i.slug}>
                  <DestinationCard photo={i.hero} title={i.title} meta={`${i.days} ${i.days === 1 ? "day" : "days"}`} href={href(route.itinerary(i.slug))} cta="View itinerary" />
                </li>
              ))}
            </Grid>
          </div>
        </Section>
      ) : null}
      <BookingPath town={town ?? place} activity={activity} />
    </>
  );
}
