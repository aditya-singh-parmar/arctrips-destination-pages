import Image from "next/image";
import { useId, type ReactNode } from "react";
import { Container, Section, Stack } from "../layout-and-surfaces";
import { Display, Lede } from "../typography";
import type { Photo } from "../lib/types";

export type HeroBlockProps = {
  /** The page headline. Rendered as the page h1. */
  title: string;
  lede: string;
  /** A photograph of the place. Its alt text names the scene and the place. */
  photo: Photo;
  /** A ButtonGroup. Hero buttons are size="lg" (56px). On the overlay layout use the onNavy and onMedia variants. */
  actions?: ReactNode;
  /** A SearchBar, passed in so this category does not import listings. */
  search?: ReactNode;
  /** below puts the search in its own band under the hero. inside keeps it on the photograph. The split layout always runs it under the text and photograph. */
  searchPlacement?: "below" | "inside";
  /** overlay is the full bleed hero with the headline on the photograph. split is text beside the photograph. */
  layout?: "overlay" | "split";
  /** gradient fades navy left to right so the subject stays visible. flat is one even navy wash. Overlay only. */
  scrim?: "gradient" | "flat";
  /** A short azure rule under the headline, for an about page. */
  rule?: boolean;
  /** Loads the photo first. Leave on for a real page, where the hero is above the fold. */
  priority?: boolean;
  /** `p` is for a docs specimen on a page that already has its own h1. A real page keeps `h1`. */
  titleAs?: "h1" | "p";
  /** Overlay only. center sets the h1, the lede, the search and the actions in the middle of the photograph. */
  align?: "start" | "center";
};

/**
 * The hero scrim. Whale wins here over the older no gradient rule: a flat 75%
 * navy on a phone, then a left to right fade from 85% to 15% so the subject on
 * the right stays visible.
 */
const gradientScrim = "bg-navy/75 md:bg-transparent md:bg-linear-to-r md:from-navy/85 md:via-navy/80 md:via-60% md:to-navy/15";
const flatScrim = "bg-navy/62";

type IntroProps = { title: string; lede: string; id: string; titleAs: "h1" | "p"; onNavy: boolean; rule: boolean; center?: boolean;
};

function HeroIntro({ title, lede, id, titleAs, onNavy, rule, center = false }: IntroProps) {
  return (
    <div className={`flex flex-col gap-4 ${center ? "items-center" : ""}`}>
      <Display as={titleAs} id={id} tone={onNavy ? "paper" : "ink"} measure>
        {title}
      </Display>
      {rule ? <span aria-hidden="true" className={`h-1 w-16 rounded-full ${onNavy ? "bg-azure-300" : "bg-azure-600"}`} /> : null}
      <Lede tone={onNavy ? "onNavy" : "default"}>{lede}</Lede>
    </div>
  );
}

/** The top band of a marketing page: the one h1, a lede, actions and a photograph. The full bleed overlay is the default. Server component. */
export default function HeroBlock({
  title,
  lede,
  photo,
  actions,
  search,
  searchPlacement = "below",
  layout = "overlay",
  scrim = "gradient",
  rule = false,
  priority = true,
  titleAs = "h1",
  align = "start",
}: HeroBlockProps) {
  const id = useId();
  const onNavy = layout === "overlay";
  const intro = <HeroIntro title={title} lede={lede} id={id} titleAs={titleAs} onNavy={onNavy} rule={rule} center={align === "center" && layout === "overlay"} />;

  if (layout === "overlay") {
    const inside = searchPlacement === "inside";
    return (
      <>
        {/* The photograph is clipped in its own layer, not the section, so a search inside the hero can open its
            panels (Where, the calendar, Who) past the hero's foot. Inside, the hero also sits above the page below. */}
        <section aria-labelledby={id} data-ground="navy" className={`relative isolate flex items-end bg-navy ${inside ? "z-20" : ""}`}>
          <div className="absolute inset-0 -z-10 overflow-hidden">
            <Image src={photo.src} alt={photo.alt} fill priority={priority} sizes="100vw" className="object-cover" />
            <div aria-hidden="true" className={`absolute inset-0 ${scrim === "gradient" ? gradientScrim : flatScrim}`} />
          </div>
          <Container className="pt-12 pb-16 md:pt-16 md:pb-24">
            {align === "center" ? (
              <div className="mx-auto flex max-w-4xl flex-col items-center gap-8 text-center">
                {intro}
                {inside ? <div className="w-full text-left">{search}</div> : null}
                {actions}
              </div>
            ) : (
              <Stack gap={8} className="max-w-3xl">
                {intro}
                {inside ? search : null}
                {actions}
              </Stack>
            )}
          </Container>
        </section>
        {search && !inside ? (
          <Section spacing="strip" as="div">
            {search}
          </Section>
        ) : null}
      </>
    );
  }

  return (
    <Section labelledBy={id}>
      <div className="@container">
        <div className="grid grid-cols-1 items-center gap-8 @5xl:grid-cols-2 @5xl:gap-x-12">
          <Stack gap={8} className="min-w-0 @5xl:row-start-1">
            {intro}
            {actions}
          </Stack>
          {search ? <div className="min-w-0 @5xl:col-span-2 @5xl:row-start-2">{search}</div> : null}
          <div className="relative aspect-4/3 min-w-0 overflow-hidden rounded-card shadow-media @3xl:aspect-video @5xl:col-start-2 @5xl:row-start-1 @5xl:aspect-4/3">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </Section>
  );
}
