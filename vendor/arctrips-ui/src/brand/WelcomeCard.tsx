import { Clock, KeyRound, Phone, Wifi, type LucideIcon } from "lucide-react";
import Logo from "../foundations/Logo";
import { Caption, Text } from "../typography";

export type WelcomeCardFact = {
  icon: "wifi" | "key" | "clock" | "phone";
  label: string;
  value: string;
};

export type WelcomeCardContent = {
  /** The line on the front, for example "Welcome to Timber cabin above Big Beach". */
  welcome: string;
  /** Who the card is from, on the front. */
  from: string;
  back: {
    /** The facts on the back: wifi, check-out, the host's phone. Four fit the card. */
    facts: readonly WelcomeCardFact[];
    scan: string;
    /** The label in the outlined square. */
    qr: string;
  };
};

const factIcon: Record<WelcomeCardFact["icon"], LucideIcon> = { wifi: Wifi, key: KeyRound, clock: Clock, phone: Phone };

export type WelcomeCardProps = {
  side: "front" | "back";
  content: WelcomeCardContent;
};

/**
 * The printed card a host leaves in a cabin or on a boat, A6 landscape
 * (148 by 105 mm). The front carries the mark and the welcome. The back has
 * wifi, check-out, the host's phone and the print spec for the QR code: an
 * outlined square, not a drawn code. Server component.
 */
export default function WelcomeCard({ side, content }: WelcomeCardProps) {
  const shell = "aspect-148/105 w-full rounded-card shadow-raise";

  if (side === "front") {
    return (
      <div data-ground="navy" className={`${shell} flex flex-col justify-between bg-navy p-6 md:p-8`}>
        <Logo variant="mark" colourway="white" size="lg" />
        <div className="flex flex-col gap-1">
          <p className="text-panel text-paper">{content.welcome}</p>
          <Caption tone="onNavy">{content.from}</Caption>
        </div>
      </div>
    );
  }

  const b = content.back;

  return (
    <div className={`${shell} flex flex-col justify-between gap-3 bg-paper p-6 md:p-8`}>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        {b.facts.map((fact) => {
          const Icon = factIcon[fact.icon];
          return (
            <div key={fact.label} className="flex min-w-0 items-start gap-2">
              <Icon size={16} strokeWidth={2} aria-hidden="true" focusable="false" className="mt-1 shrink-0 text-neutral-900" />
              <div className="flex min-w-0 flex-col">
                <dt className="text-control-sm text-neutral-600">{fact.label}</dt>
                <dd className="text-control-sm font-semibold tabular-nums text-neutral-900">{fact.value}</dd>
              </div>
            </div>
          );
        })}
      </dl>
      <div className="flex items-center justify-between gap-4 border-t border-neutral-150 pt-3">
        <Text size="small" weight="semibold">{b.scan}</Text>
        <div className="flex size-16 shrink-0 items-center justify-center rounded-control border border-dashed border-neutral-300">
          <span className="text-control-sm text-neutral-600">{b.qr}</span>
        </div>
      </div>
    </div>
  );
}
