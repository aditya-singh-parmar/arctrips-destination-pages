import { ArrowLink } from "@arctrips/ui/buttons-and-links";
import Image from "next/image";
import { ArticleBody } from "@arctrips/ui/editorial";
import { Container, Section } from "@arctrips/ui/layout-and-surfaces";
import { FaqSection } from "@arctrips/ui/marketing-sections";
import { SectionIntro } from "@arctrips/ui/typography";
import type { PostBlock } from "@arctrips/ui/lib/editorial";
import { activityById } from "../../_lib/catalog";
import { type ArticleWithBody, cloudinary, getDestination, getTown, itinerariesFor } from "../../_lib/content";
import { trail } from "../../_lib/nav";
import { href, route } from "../../_lib/urls";
import BookingPath from "../BookingPath";
import { PhotoCard } from "../Cards";
import PageNav from "../PageNav";

const date = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function ArticlePage({ article }: { article: ArticleWithBody }) {
  const place = getDestination(article.location)!;
  const town = getTown(article.location);
  const activity = article.activity ? activityById.get(article.activity) : undefined;
  const blocks: PostBlock[] = article.json.blocks.map((b) => (b.type === "figure" ? { type: "figure", photo: cloudinary(b.id, b.alt, 1400, 933), size: "text" } : b));
  const trips = itinerariesFor(article.location).slice(0, 3);
  return (
    <>
      <PageNav label={article.title} trail={trail(place.id, [{ label: "Travel guides", href: href(route.guidesHub()) }, { label: article.title }])} />
      <article>
        <Container width="measure" className="flex flex-col gap-6 pt-12 pb-8 md:pt-16">
          <h1 className="text-section text-neutral-900">{article.title}</h1>
          <p className="max-w-lede text-lede text-neutral-600">{article.dek}</p>
          <p className="text-control text-neutral-600 tabular-nums">
            <span className="font-semibold text-neutral-900">{place.name}</span>
            {activity ? `, ${activity.name.toLowerCase()}` : ""}. {article.readingMinutes} minute read. Updated {date(article.publishedAt)}.
          </p>
        </Container>
        <Container width="wrap">
          <div className="relative aspect-video overflow-hidden rounded-card shadow-media">
            <Image src={article.hero.src} alt={article.hero.alt} fill priority sizes="(min-width: 1200px) 1200px, 100vw" className="object-cover" />
          </div>
        </Container>
        <Container width="measure" className="py-12">
          <ArticleBody blocks={blocks} />
        </Container>
      </article>
      {article.json.faqs.length ? (
        <Section ground="sunken">
          <FaqSection heading="Frequently asked questions" items={article.json.faqs.map((f, i) => ({ id: `faq-${i}`, question: f.question, answer: f.answer }))} />
        </Section>
      ) : null}
      {trips.length ? (
        <Section>
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionIntro heading={`Itineraries through ${place.name}`} />
              <ArrowLink href={href(route.itineraries())}>All itineraries</ArrowLink>
            </div>
            <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {trips.map((i) => (
                <li key={i.slug}>
                  <PhotoCard photo={i.hero} title={i.title} meta={`${i.days} ${i.days === 1 ? "day" : "days"}`} href={href(route.itinerary(i.slug))} />
                </li>
              ))}
            </ul>
          </div>
        </Section>
      ) : null}
      <BookingPath town={town ?? place} activity={activity} />
    </>
  );
}
