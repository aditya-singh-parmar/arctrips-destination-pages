/* Pages made to be read: a guide, a whale watching story, an experience. Herm's article with its own photographs in
   place, a stay button at the top, midway and at the end, and the places it names linked at the bottom. */
import { Fragment } from "react";
import { NotebookPen, Plus } from "lucide-react";
import { ArticleBody, headingId, type ArticleBlock } from "../../../../ds/components/Article";
import { DestinationCard } from "../../../../ds/components/Cards";
import { EmptyState, StayBand } from "../../../../ds/components/Content";
import { Section, SectionHeader } from "../../../../ds/components/Section";
import type { Photo } from "../../../../ds/cx";
import { Opening as MonthOpening } from "../../../../ds/explore/Opening";
import { activityById } from "../../_lib/catalog";
import { allArticles, allTowns, getDestination, getTown, guidesFor, townsIn } from "../../_lib/content";
import { SCOPE_NAME, openingTiles, tiles, type Scope } from "../../_lib/experiences";
import { crowdsOf } from "../../_lib/explore";
import type { Article, Destination } from "../../_lib/model";
import { trail } from "../../_lib/nav";
import { route, staysIn } from "../../_lib/urls";
import { Actions, BookingPath, Soon, StayStrip, charter, stay } from "../Booking";
import { Crumbs } from "../PageNav";
import { Pair, PhotoTiles, Questions, guideTile } from "../Parts";
import { BC_SAYS } from "./Province";
import { ISLAND_SAYS } from "./VancouverIsland";
import type { Crumb } from "../../../../ds/components/Navigation";

const titles = (blocks: readonly ArticleBlock[], level: number) => blocks.flatMap((b) => (b.type === "heading" && b.level === level ? [b.text] : []));

/** The article in two halves, split at the section nearest its middle, so the stay strip never lands inside one. */
function halves(blocks: readonly ArticleBlock[]): [ArticleBlock[], ArticleBlock[]] {
  /* The middle of the reading, not of the block count; a smaller heading serves when no section starts near it. */
  const size = blocks.map((b) => ("text" in b ? b.text.length : b.type === "list" ? b.items.join("").length : b.type === "table" ? b.rows.flat().join("").length : 60)), total = size.reduce((s, v) => s + v, 0);
  const share = (i: number) => size.slice(0, i).reduce((s, v) => s + v, 0) / total;
  const cuts = (lv: number) => blocks.flatMap((b, i) => (i && b.type === "heading" && b.level === lv ? [i] : [])).sort((a, b) => Math.abs(share(a) - 0.5) - Math.abs(share(b) - 0.5));
  const near = (i?: number) => i !== undefined && Math.abs(share(i) - 0.5) < 0.18, [h2] = cuts(2), [h3] = cuts(3);
  const at = near(h2) ? h2 : near(h3) ? h3 : (h2 ?? h3 ?? blocks.length);
  return [blocks.slice(0, at), blocks.slice(at)];
}

/** The towns an article sends people to: the ones its headings name, then the ones its text does. */
function named(a: Article): Destination[] {
  const heads = a.blocks.flatMap((b) => (b.type === "heading" ? [b.text] : [])).join(" | "), text = a.blocks.flatMap((b) => (b.type === "paragraph" ? [b.text] : [])).join(" ");
  const key = (t: Destination) => (t.id === "saanich-oak-bay" ? /Saanich|Oak Bay/ : t.id === "okanagan" ? /Okanagan|Kelowna/ : t.id === "nanoose" ? /Nanoose/ : new RegExp(`\\b${t.name}\\b${t.id === "vancouver" ? "(?! Island)" : ""}`));
  const L = allTowns().filter((t) => t.id !== a.location && t.hero);
  return [...L.filter((t) => key(t).test(heads)), ...L.filter((t) => !key(t).test(heads) && key(t).test(text))].slice(0, 4);
}

function Opening({ crumbs, title, dek, actions, photos }: { crumbs: Crumb[]; title: string; dek: string; actions: React.ReactNode; photos: Photo[] }) {
  return (
    <>
      <Crumbs items={crumbs} />
      <Section className="pt-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="flex flex-col justify-center gap-4">
            <h1 className="text-display">{title}</h1>
            <p className="max-w-lede text-neutral-900">{dek}</p>
            {actions}
          </div>
          <Pair photos={photos} />
        </div>
      </Section>
    </>
  );
}

function Body({ a, place }: { a: Article; place: Pick<Destination, "id" | "name"> }) {
  /* A guide without a summary of its own opens on its first paragraph: it is not said twice. */
  const first = a.blocks[0], blocks = first?.type === "paragraph" && first.text === a.dek ? a.blocks.slice(1) : a.blocks;
  const [one, two] = halves(blocks), top = titles(a.blocks, 2), heads = top.length > 3 ? top : [];
  return (
    <Section flush="top">
      {heads.length ? (
        <details className="group/toc mx-auto mb-12 max-w-[720px] border-y border-neutral-200">
          <summary className="flex min-h-14 cursor-pointer items-center justify-between font-semibold text-neutral-900 hover:text-azure-700 [&::-webkit-details-marker]:hidden">In this guide<Plus aria-hidden size={20} strokeWidth={1.75} className="shrink-0 text-azure-600 transition-transform duration-300 ease-out-expo group-open/toc:rotate-45" /></summary>
          <ul className="flex flex-col pb-4">
            {heads.map((h) => (
              <li key={h}>
                <a href={`#${headingId(h)}`} className="flex min-h-tap items-center text-azure-700 hover:underline">{h}</a>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <ArticleBody blocks={one} />
      {two.length ? (
        <>
          <div className="mx-auto mt-14 mb-14 max-w-[720px] [&>aside]:mb-0">
            <StayStrip town={place} />
          </div>
          <ArticleBody blocks={two} after={2} />
        </>
      ) : null}
    </Section>
  );
}

function Named({ a }: { a: Article }) {
  const L = named(a);
  return L.length > 1 ? (
    <Section className="border-t border-neutral-150">
      <div className="mb-9">
        <SectionHeader heading="Places in this guide" align="start" />
      </div>
      <PhotoTiles items={L.map((t) => ({ title: t.name, photo: t.hero!, href: route.destination(t) }))} />
    </Section>
  ) : null;
}

/** A photograph the page does not show anywhere else: from the towns it names, then its own town's, then the island. */
function spare(a: Article, ...not: (Photo | undefined)[]): Photo[] {
  const used = new Set([a.hero.src, ...a.blocks.flatMap((b) => (b.type === "figure" ? [b.photo.src] : b.type === "cards" ? b.items.flatMap((i) => i.photo?.src ?? []) : [])), ...not.map((p) => p?.src), ...named(a).map((t) => t.hero?.src)]);
  const towns = [getTown(a.location), ...named(a).map((t) => getTown(t.id)), getTown("sooke"), getTown("sidney")];
  return towns.flatMap((t) => (t ? [...t.photos, ...(t.hero ? [t.hero] : [])] : [])).filter((p) => !used.has(p.src) && used.add(p.src));
}

export function GuidePage({ article }: { article: Article }) {
  const place = getDestination(article.location)!, town = getTown(article.location);
  const fishing = /fishing/i.test(article.title), more = guidesFor(article.location).filter((g) => g.slug !== article.slug), i = guidesFor(article.location).findIndex((g) => g.slug === article.slug);
  /* Getting to the island is one page; the ferry guide and getting around stand below it. */
  const below = article.slug === "vancouver-to-vancouver-island-how-to-get-there" ? ["vancouver-island-ferry-guide", "how-to-get-around-vancouver-island"] : [];
  const next = [...below.flatMap((s) => more.find((g) => g.slug === s) ?? []), ...[...more.slice(i), ...more.slice(0, i)].filter((g) => !below.includes(g.slug))].slice(0, 4), [ask, end] = spare(article, ...next.map((g) => g.hero));
  return (
    <>
      <Opening crumbs={trail(place.id, [{ label: "Travel guides", href: route.guidesHub() }, { label: article.title.split(":")[0] }])} title={article.title} dek={article.dek} photos={[article.hero]} actions={<Actions items={[stay(place, `Find a stay ${town ? `in ${place.name}` : ""}`.trim()), ...(fishing ? [charter] : [])]} />} />
      <Body a={article} place={place} />
      <Questions items={article.faqs} photo={ask} />
      <Named a={article} />
      {next.length > 1 ? (
        <Section className="border-t border-neutral-150">
          <div className="mb-9">
            <SectionHeader heading="Read next" align="start" />
          </div>
          <PhotoTiles items={next.map(guideTile)} />
        </Section>
      ) : null}
      <BookingPath town={place} activity={article.section === "whale-watching" ? "whale-watching" : undefined} photo={end} />
    </>
  );
}

const crumbs = (scope: Scope, last?: string) => trail(scope, [{ label: "Experiences", href: route.experiences(scope) }, ...(last ? [{ label: last }] : [])]);

export function ExperiencesPage({ scope }: { scope: Scope }) {
  /* The stay stands between two full rows, so neither half ends short. */
  const place = getDestination(scope)!, list = tiles(scope), mid = Math.ceil(list.length / 6) * 3;
  return (
    <>
      <Crumbs items={crumbs(scope)} />
      <MonthOpening crowds={crowdsOf(scope === "bc" ? allTowns() : townsIn(scope))} says={scope === "bc" ? BC_SAYS : ISLAND_SAYS} tiles={openingTiles(scope)}>
          <h1 className="text-display">{`Experiences ${scope === "bc" ? "in British Columbia" : "on Vancouver Island"}`}</h1>
          <p className="max-w-lede text-neutral-600">{scope === "bc" ? "Discover exciting activities and experiences across British Columbia." : "From ocean adventures to mountain trails, discover activities for every kind of traveler."}</p>
          <Actions items={[stay(place)]} />
      </MonthOpening>
      <Section className="border-t border-neutral-150 pt-10">
        <h2 className="mb-9 text-heading">Every experience</h2>
        {[list.slice(0, mid), list.slice(mid)].map((part, i) => (
          <Fragment key={i}>
            {i ? <div className="my-11 [&>aside]:my-0"><StayStrip town={place} /></div> : null}
            <ul className="grid grid-cols-1 gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
              {part.map((t) => (
                <li key={t.id}>
                  <DestinationCard photo={t.article?.hero ?? t.photo} title={t.name} meta={`Best ${t.when.replace("All year", "all year")}`} text={t.article?.dek} href={route.experience(scope, t.id)} cta={`Explore ${t.name.toLowerCase()}`} aspect="aspect-4/3" />
                </li>
              ))}
            </ul>
          </Fragment>
        ))}
      </Section>
      <StayBand heading="Looking for somewhere to stay?" lede={`Discover accommodation close to your next ${SCOPE_NAME[scope]} adventure.`} photo={place.hero} href={staysIn(scope)} cta="Find a stay" />
    </>
  );
}

export function ExperiencePage({ scope, id, name, article }: { scope: Scope; id: string; name: string; article?: Article }) {
  const tile = tiles(scope).find((t) => t.id === id)!, place = getDestination(scope)!, where = SCOPE_NAME[scope];
  if (!article)
    return (
      <>
        <Crumbs items={crumbs(scope, name)} />
        <Section>
          <EmptyState level={1} icon={NotebookPen} heading={`${name} ${scope === "bc" ? "in" : "on"} ${where}`} body="This guide is being written." action={{ label: "All experiences", href: route.experiences(scope) }} />
        </Section>
      </>
    );
  const booking = activityById.get(id)?.booking;
  const rx = id === "wildlife-watching" ? /wildlife|whale|bear|bird/i : new RegExp(id.split("-")[0].replace(/ing$/, ""), "i"), related = allArticles().filter((g) => rx.test(g.title)).sort((x, y) => Number(y.location === scope) - Number(x.location === scope)).slice(0, 4), [ask, end] = spare(article, ...related.map((g) => g.hero));
  return (
    <>
      <Opening crumbs={crumbs(scope, name)} title={article.title} dek={article.dek} photos={[article.hero ?? tile.photo]} actions={<Actions items={[...(id === "fishing" ? [charter] : []), stay(place), ...(booking === "coming-soon" ? [{ label: `Book ${name.toLowerCase()}`, href: "#book" }] : [])]} />} />
      <Body a={article} place={place} />
      <Questions items={article.faqs} photo={ask} />
      <Named a={article} />
      {related.length > 1 ? (
        <Section className="border-t border-neutral-150">
          <div className="mb-9">
            <SectionHeader heading="Related travel guides" align="start" />
          </div>
          <PhotoTiles items={related.map(guideTile)} />
        </Section>
      ) : null}
      {booking === "coming-soon" ? <Soon what={name.toLowerCase()} where={where} /> : null}
      <StayBand heading="Looking for somewhere to stay?" lede={`Discover accommodation close to your next ${where} adventure.`} photo={end ?? getTown("sooke")!.hero!} href={staysIn(scope)} cta="Find a stay" />
    </>
  );
}
