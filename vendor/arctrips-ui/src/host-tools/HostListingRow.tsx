"use client";

import { CircleAlert, CircleCheck, CirclePause, EllipsisVertical, Eye, FilePen, MapPin, Pause, Play, Trash2, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { PriceTag } from "../booking-and-checkout";
import { Button, IconButton } from "../buttons-and-links";
import { AvailabilityBadge, Badge, Skeleton, StatusDot } from "../feedback-and-status";
import type { StatusDotTone } from "../feedback-and-status";
import { ConfirmDialog, DropdownMenu } from "../overlays";
import type { DropdownItem } from "../overlays";
import { categoryMeta } from "../lib/categories";
import type { Listing } from "../lib/types";

export type HostListingStatus = "listed" | "paused" | "draft";

export type HostListingFact = { icon: LucideIcon; label: string; value: string };

export type HostListingRowProps = {
  listing: Listing;
  status: HostListingStatus;
  /** card is the listing card for a grid. row is the dense list row. */
  layout?: "card" | "row";
  /** Card only. Label and value pairs under the summary, for example Next sailing or Check in. */
  facts?: HostListingFact[];
  /** Card only. A short warning under the facts, for example a missing step. */
  notice?: string;
  editHref: string;
  previewHref: string;
  onPause?: () => void;
  onResume?: () => void;
  onDelete?: () => void;
  state?: "loading" | "ready";
};

const statusMeta: Record<HostListingStatus, { tone: StatusDotTone; label: string }> = {
  listed: { tone: "success", label: "Listed" },
  paused: { tone: "warning", label: "Paused" },
  draft: { tone: "neutral", label: "Draft" },
};

const cardClass = "group/card flex flex-col overflow-hidden rounded-card bg-paper ring-1 ring-neutral-900/10 transition-shadow duration-300 ease-arc hover:shadow-lift";

const rowClass = "flex flex-col gap-4 border-b border-neutral-150 py-4 md:flex-row md:items-center";

/**
 * One of the host's listings in their dashboard list, with its price, state and
 * actions. The price leads the middle column on the shared price pattern. Renders an li: put it in a ul. Client component.
 */
export default function HostListingRow({ listing, status, layout = "card", facts, notice, editHref, previewHref, onPause, onResume, onDelete, state = "ready" }: HostListingRowProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (state === "loading" && layout === "card") {
    return (
      <li className={cardClass} aria-busy="true">
        <span className="sr-only">Loading listing</span>
        <div className="aspect-4/3 w-full animate-shimmer bg-neutral-100" aria-hidden="true" />
        <div className="flex flex-1 flex-col gap-3 p-4" aria-hidden="true">
          <Skeleton width="1/3" />
          <Skeleton width="3/4" />
          <Skeleton lines={2} />
          <Skeleton width="1/2" />
          <Skeleton width="1/2" />
          <Skeleton width="1/3" />
        </div>
        <div className="border-t border-neutral-150 p-4" aria-hidden="true">
          <Skeleton shape="block" height={12} />
        </div>
      </li>
    );
  }

  if (state === "loading") {
    return (
      <li className={rowClass} aria-busy="true">
        <span className="sr-only">Loading listing</span>
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="h-16 w-24 shrink-0">
            <Skeleton shape="block" height={16} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton width="3/4" />
            <Skeleton width="1/2" />
            <Skeleton width="1/3" />
          </div>
        </div>
        <div className="flex items-center gap-3 md:w-56 md:shrink-0">
          <Skeleton width="1/2" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton shape="block" height={12} width="1/2" />
        </div>
      </li>
    );
  }

  const category = categoryMeta[listing.category];
  const CategoryIcon = category.icon;
  const meta = statusMeta[status];

  const items: DropdownItem[] = [{ type: "link", label: "Preview", icon: Eye, href: previewHref }];
  if (status === "listed") items.push({ type: "action", label: "Pause listing", icon: Pause, onSelect: () => onPause?.(), disabled: !onPause });
  if (status === "paused") items.push({ type: "action", label: "Resume listing", icon: Play, onSelect: () => onResume?.(), disabled: !onResume });
  items.push({ type: "separator" });
  items.push({ type: "action", label: "Delete listing", icon: Trash2, destructive: true, onSelect: () => setConfirmOpen(true) });

  const confirm = (
    <ConfirmDialog
      open={confirmOpen}
      onCancel={() => setConfirmOpen(false)}
      onConfirm={() => {
        setConfirmOpen(false);
        onDelete?.();
      }}
      title={`Delete ${listing.title}?`}
      body="Guests can no longer find or book it. Existing bookings stay as they are."
      confirmLabel="Delete listing"
      cancelLabel="Keep listing"
      tone="destructive"
    />
  );

  const menu = (
    <DropdownMenu
      label={`Actions for ${listing.title}`}
      align="end"
      items={items}
      renderTrigger={({ onClick }) => (
        <IconButton icon={EllipsisVertical} label={`More actions for ${listing.title}`} variant="ghost" size="sm" onClick={onClick} />
      )}
    />
  );

  if (layout === "card") {
    return (
      <li className={cardClass}>
        <div className="relative aspect-4/3 w-full overflow-hidden">
          <Image
            src={listing.photos[0].src}
            alt=""
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 ease-arc motion-safe:group-hover/card:scale-105"
          />
          <div className="absolute top-3 left-3">
            {status === "listed" ? (
              <Badge tone="ocean" icon={CircleCheck}>
                Listed
              </Badge>
            ) : status === "paused" ? (
              <Badge tone="warning" icon={CirclePause}>
                Paused
              </Badge>
            ) : (
              <Badge tone="neutral" icon={FilePen}>
                Draft
              </Badge>
            )}
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="flex items-center gap-1 text-control text-neutral-600">
              <MapPin size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
              <span className="truncate">
                {category.label}, {listing.place}
              </span>
            </p>
            <p className="text-title font-medium text-neutral-900">{listing.title}</p>
            <p className="line-clamp-2 text-control text-neutral-600">{listing.summary}</p>
          </div>
          {facts && facts.length > 0 ? (
            <dl className="flex flex-col gap-2 text-control">
              {facts.map((fact) => {
                const FactIcon = fact.icon;
                return (
                  <div key={fact.label} className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-neutral-600">
                      <FactIcon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                      {fact.label}
                    </dt>
                    <dd className="font-medium tabular-nums text-neutral-900">{fact.value}</dd>
                  </div>
                );
              })}
            </dl>
          ) : null}
          {notice ? (
            <p className="flex items-start gap-2 rounded-control bg-warning-100 px-3 py-2 text-control text-warning-700">
              <CircleAlert size={16} strokeWidth={2} aria-hidden="true" className="mt-px shrink-0" />
              {notice}
            </p>
          ) : null}
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>
              <PriceTag amount={listing.price.amount} unit={listing.price.unit} />
            </p>
            <AvailabilityBadge listing={listing} size="sm" />
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-neutral-150 p-4">
          <div className="flex-1">
            <Button variant="outline" href={editHref} ariaLabel={`Edit ${listing.title}`} fullWidth>
              Edit listing
            </Button>
          </div>
          {menu}
        </div>
        {confirm}
      </li>
    );
  }

  return (
    <li className={rowClass}>
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-control">
          <Image src={listing.photos[0].src} alt="" fill sizes="96px" className="object-cover" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="line-clamp-2 text-control font-semibold text-neutral-900">{listing.title}</p>
          <p className="flex items-center gap-2 text-control-sm text-neutral-600">
            <CategoryIcon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
            <span className="truncate">
              {category.label}, {listing.place}
            </span>
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 md:w-56 md:shrink-0 md:flex-col md:items-start md:gap-2">
        <p>
          <PriceTag amount={listing.price.amount} unit={listing.price.unit} />
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <StatusDot tone={meta.tone} label={meta.label} />
          <AvailabilityBadge listing={listing} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" href={editHref} ariaLabel={`Edit ${listing.title}`}>
          Edit
        </Button>
        {menu}
      </div>
      {confirm}
    </li>
  );
}
