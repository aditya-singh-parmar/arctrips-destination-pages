import type { ReactNode } from "react";
import { Button } from "../buttons-and-links";
import Logo from "../foundations/Logo";
import { Caption, Heading, Text } from "../typography";
import { TextLink } from "../buttons-and-links";
import { formatDateRange, formatMoneyCode } from "../lib/format";
import type { Booking } from "../lib/types";
import PhotoFrame from "./PhotoFrame";

export type EmailTemplateContent = {
  /** Mail client header. */
  sender: string;
  recipientLine: string;
  sentOn: string;
  subject: string;
  /** The email itself. */
  heading: string;
  greeting: string;
  labels: { dates: string; guests: string; code: string; total: string };
  /** For example "2 guests", built by the caller so the plural is right. */
  guestsText: string;
  checkIn: { title: string; text: string };
  host: { title: string; text: string };
  button: { label: string; href: string };
  footer: readonly string[];
};

export type EmailClient = {
  sender: string;
  recipientLine: string;
  sentOn: string;
  subject: string;
};

type EmailSlots = {
  /** The one heading of the email. */
  heading: string;
  /** The body: paragraphs, a list, a photograph. Any email goes here. */
  children: ReactNode;
  /** The one primary button. */
  action?: { label: string; href: string };
  /** The legal strip: address, why the reader got the email. One line each. */
  footer: readonly string[];
  /** The line mail clients show next to the subject in the inbox. */
  preheader?: string;
  /** The "Choose which emails you receive" link under the legal lines. */
  preferences?: { label: string; href: string };
  /** The mail client header around the card. Docs only. */
  client?: EmailClient;
  booking?: undefined;
  content?: undefined;
};

type EmailPreset = {
  booking: Booking;
  content: EmailTemplateContent;
  preferences?: { label: string; href: string };
  heading?: undefined;
  children?: undefined;
  action?: undefined;
  footer?: undefined;
  preheader?: undefined;
  client?: undefined;
};

/** Slots for any email, or `booking` and `content` for the booking confirmation preset. */
export type EmailTemplateProps = EmailSlots | EmailPreset;

/** The total of every price line, with credits taken off. */
function bookingTotal(booking: Booking): number {
  return booking.lines.reduce((sum, line) => sum + (line.credit ? -line.amount : line.amount), 0);
}

/** The booking confirmation, as the body slot of the frame. */
function ConfirmationBody({ booking, content: c }: { booking: Booking; content: EmailTemplateContent }) {
  const listing = booking.listing;
  return (
    <>
      <p className="text-control leading-relaxed text-neutral-900">{c.greeting}</p>

      <div className="flex flex-col gap-4">
        <PhotoFrame photo={listing.photos[0]} aspect="4/3" sizes="(min-width: 768px) 536px, 100vw" />
        <div className="flex flex-col">
          <Heading level={4}>{listing.title}</Heading>
          <Caption>{`${listing.place}, ${listing.region}`}</Caption>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-neutral-150 pt-6">
        <div className="flex flex-col">
          <dt><Caption>{c.labels.dates}</Caption></dt>
          <dd><Text weight="semibold" tabular>{formatDateRange(booking.start, booking.end)}</Text></dd>
        </div>
        <div className="flex flex-col">
          <dt><Caption>{c.labels.guests}</Caption></dt>
          <dd><Text weight="semibold" tabular>{c.guestsText}</Text></dd>
        </div>
        <div className="col-span-2 flex flex-col">
          <dt><Caption>{c.labels.code}</Caption></dt>
          <dd><Text weight="semibold" tabular>{booking.code}</Text></dd>
        </div>
      </dl>

      <div className="flex flex-col gap-1 rounded-control bg-neutral-50 p-6">
        <Caption>{c.labels.total}</Caption>
        <p className="text-title-lg font-semibold tabular-nums text-neutral-900">{formatMoneyCode(bookingTotal(booking))}</p>
      </div>

      <div className="flex flex-col gap-2">
        <Heading level={4}>{c.checkIn.title}</Heading>
        <p className="text-control leading-relaxed text-neutral-900">{c.checkIn.text}</p>
      </div>

      <div className="flex flex-col gap-2">
        <Heading level={4}>{c.host.title}</Heading>
        <p className="text-control leading-relaxed text-neutral-900">{c.host.text}</p>
      </div>
    </>
  );
}

/**
 * A transactional email in a 600px frame: the lockup, one heading, a body you
 * fill, one primary button and a legal strip with a preferences link. Pass
 * `heading`, `children`, `action` and `footer` for any email, or `booking` and
 * `content` for the booking confirmation preset, which fills the body for you.
 * `client` adds a mail client header around the card, for docs. Server component.
 */
export default function EmailTemplate(props: EmailTemplateProps) {
  const preset = props.booking && props.content;
  const heading = preset ? props.content.heading : props.heading;
  const action = preset ? props.content.button : props.action;
  const footer = preset ? props.content.footer : props.footer;
  const client: EmailClient | undefined = preset
    ? { sender: props.content.sender, recipientLine: props.content.recipientLine, sentOn: props.content.sentOn, subject: props.content.subject }
    : props.client;
  const body = preset ? <ConfirmationBody booking={props.booking} content={props.content} /> : props.children;
  const preferences = props.preferences;

  return (
    <div className="overflow-hidden rounded-card bg-paper shadow-raise">
      {client ? (
        <div className="flex flex-col gap-3 border-b border-neutral-150 bg-paper p-4 md:p-6">
          <Text weight="semibold">{client.subject}</Text>
          {props.preheader ? <Caption>{props.preheader}</Caption> : null}
          <div className="flex items-center gap-3">
            <Logo variant="icon" size="md" decorative />
            <div className="flex min-w-0 flex-1 flex-col">
              <Text size="small" weight="semibold">{client.sender}</Text>
              <Caption>{client.recipientLine}</Caption>
            </div>
            <Caption tabular>{client.sentOn}</Caption>
          </div>
        </div>
      ) : null}

      <div className="bg-neutral-50 p-3 md:p-6">
        <div className="mx-auto flex w-full max-w-150 flex-col overflow-hidden rounded-control border border-neutral-150 bg-paper">
          <div className="border-b border-neutral-150 px-8 py-6">
            <Logo variant="lockup" size="md" />
          </div>

          <div className="flex flex-col gap-6 p-8">
            <h4 className="text-title-lg font-semibold text-neutral-900">{heading}</h4>
            {body}
            {action ? (
              <div>
                <Button href={action.href} size="md">{action.label}</Button>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-1 bg-neutral-50 px-8 py-4">
            {footer?.map((line) => (
              <p key={line} className="text-control-sm text-neutral-600">{line}</p>
            ))}
            {preferences ? (
              <p className="text-control-sm">
                <TextLink href={preferences.href}>{preferences.label}</TextLink>
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
