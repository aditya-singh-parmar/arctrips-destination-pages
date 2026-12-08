"use client";

import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Star, Trash2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { Button, IconButton } from "../buttons-and-links";
import { Alert, Badge } from "../feedback-and-status";
import { FileUpload, FormField, TextField } from "../forms";
import type { UploadItem } from "../forms";
import { ConfirmDialog } from "../overlays";
import { Caption, Heading } from "../typography";
import { formatCount } from "../lib/format";
import type { Photo } from "../lib/types";

export type PhotoItem = {
  id: string;
  photo: Photo;
  /** The description read to guests who use a screen reader. */
  alt: string;
};

export type PhotoUploaderProps = {
  photos: PhotoItem[];
  onChange: (photos: PhotoItem[]) => void;
  /** Files in flight, shown by the upload zone. */
  upload: UploadItem[];
  onFiles: (files: File[]) => void;
  /** The size limit in megabytes. A limit is a business value, so there is no default. */
  maxSizeMb: number;
  /** No default: how many photos a listing needs is a publishing rule that is not decided here. */
  minPhotos?: number;
  onRetryUpload?: (id: string) => void;
  onRemoveUpload?: (id: string) => void;
  /** list is compact rows with up and down. grid is large tiles with earlier and later. */
  layout?: "list" | "grid";
  /** Shows "How a guest sees it": the cover and four more in a mosaic. Defaults on for the list. */
  preview?: boolean;
};

const accept = ["image/jpeg", "image/png", "image/webp"] as const;
const altHint = "Photo descriptions are read to guests who use a screen reader. Name the place: 'The porch of the cabin, looking at the forest.'";
const altError = "Describe the photo so every guest can picture it.";

/** The order of the four controls under each tile, used to keep focus on the same one after a change. */
const control = { earlier: 0, later: 1, cover: 2, remove: 3 } as const;

function Mosaic({ items, showAll, onToggle }: { items: PhotoItem[]; showAll: boolean; onToggle: () => void }) {
  const total = items.length;
  const slots = items.slice(0, 5);
  const more = total - 5;
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-subtitle font-semibold text-neutral-900">How a guest sees it</h3>
      {showAll ? (
        <ul className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {items.map((item) => (
            <li key={item.id} className="relative aspect-4/3 overflow-hidden rounded-card shadow-media">
              <Image src={item.photo.src} alt={item.alt} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover" />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid aspect-16/9 grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-card shadow-media">
          {[0, 1, 2, 3, 4].map((i) => {
            const item = slots[i];
            return (
              <li key={i} className={`relative overflow-hidden bg-neutral-100 ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
                {item ? <Image src={item.photo.src} alt={item.alt} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" /> : null}
                {i === 4 && more > 0 ? (
                  <span className="absolute inset-0 flex items-center justify-center bg-navy/62 text-subtitle font-semibold text-paper">+{more}</span>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      {total > 5 ? (
        <div>
          <Button variant="outline" onClick={onToggle}>
            {showAll ? "Show fewer photos" : `Show all ${total} photos`}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

const trashClass =
  "inline-flex size-tap shrink-0 items-center justify-center rounded-full bg-error-100 text-error-700 transition duration-150 ease-arc select-none hover:bg-error-600/20 motion-safe:active:translate-y-px";

/**
 * The host's photo manager: upload, order, describe and remove. Every reorder
 * has buttons, so nothing depends on dragging. Client component.
 */
export default function PhotoUploader({ photos, onChange, upload, onFiles, maxSizeMb, minPhotos, onRetryUpload, onRemoveUpload, layout = "list", preview }: PhotoUploaderProps) {
  const uid = useId();
  const list = useRef<HTMLUListElement>(null);
  const pending = useRef<{ id: string; control: number } | null>(null);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [announce, setAnnounce] = useState({ text: "", n: 0 });

  const total = photos.length;
  const described = photos.filter((p) => p.alt.trim() !== "").length;
  const belowMin = minPhotos !== undefined && total < minPhotos;

  // Reordering moves DOM nodes, which drops focus. Put it back on the same control of the same tile.
  useEffect(() => {
    const target = pending.current;
    if (!target) return;
    pending.current = null;
    const frame = requestAnimationFrame(() => {
      const tile = Array.from(list.current?.querySelectorAll<HTMLElement>("[data-tile-id]") ?? []).find((el) => el.getAttribute("data-tile-id") === target.id);
      const buttons = Array.from(tile?.querySelectorAll<HTMLButtonElement>("[data-tile-controls] button") ?? []);
      const same = buttons[target.control];
      const next = same && !same.disabled ? same : (buttons.slice(target.control + 1).find((b) => !b.disabled) ?? buttons.find((b) => !b.disabled));
      next?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [photos]);

  function say(text: string) {
    setAnnounce((a) => ({ text, n: a.n + 1 }));
  }

  function move(from: number, to: number, focus: number) {
    if (to < 0 || to >= total || from === to) return;
    const next = [...photos];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    pending.current = { id: item.id, control: focus };
    say(to === 0 && focus === control.cover ? `Moved to position 1 of ${total}. It is now the cover photo.` : `Moved to position ${to + 1} of ${total}.`);
    onChange(next);
  }

  function setAlt(id: string, alt: string) {
    onChange(photos.map((p) => (p.id === id ? { ...p, alt } : p)));
  }

  function confirmRemove() {
    const index = photos.findIndex((p) => p.id === removeId);
    if (index < 0) {
      setRemoveId(null);
      return;
    }
    const neighbour = photos[index + 1] ?? photos[index - 1];
    if (neighbour) pending.current = { id: neighbour.id, control: control.remove };
    say(`Photo removed. ${formatCount(total - 1, "photo", "photos")} left.`);
    setRemoveId(null);
    onChange(photos.filter((p) => p.id !== removeId));
  }

  return (
    <div className="flex flex-col gap-6">
      {total === 0 && upload.length === 0 ? <Heading level={3}>Add your first photos</Heading> : null}
      <FileUpload
        label="Add photos"
        accept={accept}
        maxSizeMb={maxSizeMb}
        multiple
        files={upload}
        onFiles={onFiles}
        onRetry={onRetryUpload}
        onRemove={onRemoveUpload}
      />

      {belowMin && minPhotos !== undefined ? <Alert tone="warning" title={`Add at least ${formatCount(minPhotos, "photo", "photos")} to publish. You have ${total}.`} /> : null}

      {total > 0 ? (
        <>
          <div className="flex flex-col gap-1">
            <p className="text-control font-semibold tabular-nums text-neutral-900">
              {described} of {formatCount(total, "photo", "photos")} described
            </p>
            <Caption id={`${uid}-alt-hint`}>{altHint}</Caption>
          </div>
          {layout === "list" ? (
            <ul ref={list} className="flex flex-col gap-3">
              {photos.map((item, index) => {
                const missing = item.alt.trim() === "";
                return (
                  <li key={item.id} data-tile-id={item.id} className="flex flex-wrap items-center gap-3 rounded-card border border-neutral-150 p-3">
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-control">
                      <Image src={item.photo.src} alt={item.alt} fill sizes="96px" className="object-cover" />
                    </div>
                    <div className="flex min-w-40 flex-1 flex-col gap-2">
                      {index === 0 ? (
                        <div>
                          <Badge tone="brand">Cover photo</Badge>
                        </div>
                      ) : null}
                      <FormField label={`Describe photo ${index + 1}`} error={missing ? altError : undefined} id={`${uid}-alt-${item.id}`}>
                        {(f) => (
                          <TextField
                            id={f.id}
                            name={`alt-${item.id}`}
                            value={item.alt}
                            invalid={f.invalid}
                            aria-describedby={[f.describedBy, `${uid}-alt-hint`].filter(Boolean).join(" ")}
                            onChange={(e) => setAlt(item.id, e.target.value)}
                          />
                        )}
                      </FormField>
                    </div>
                    <div data-tile-controls className="flex items-center gap-1">
                      <IconButton icon={ArrowUp} label={`Move photo ${index + 1} up`} variant="outline" size="sm" disabled={index === 0} onClick={() => move(index, index - 1, control.earlier)} />
                      <IconButton icon={ArrowDown} label={`Move photo ${index + 1} down`} variant="outline" size="sm" disabled={index === total - 1} onClick={() => move(index, index + 1, control.later)} />
                      <IconButton icon={Star} label={`Make photo ${index + 1} the cover photo`} variant="outline" size="sm" disabled={index === 0} onClick={() => move(index, 0, control.cover)} />
                      <button type="button" aria-label={`Remove photo ${index + 1}`} className={trashClass} onClick={() => setRemoveId(item.id)}>
                        <Trash2 size={20} strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
  <ul ref={list} className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {photos.map((item, index) => {
                const missing = item.alt.trim() === "";
                return (
                  <li key={item.id} data-tile-id={item.id} className="flex flex-col gap-3">
                    <div className="relative aspect-4/3 overflow-hidden rounded-card">
                      <Image src={item.photo.src} alt={item.alt} fill sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw" className="object-cover" />
                      {index === 0 ? (
                        <div className="absolute top-3 left-3">
                          <Badge tone="onPhoto">Cover photo</Badge>
                        </div>
                      ) : null}
                    </div>
                    <FormField label={`Describe photo ${index + 1}`} error={missing ? altError : undefined} id={`${uid}-alt-${item.id}`}>
                      {(f) => (
                        <TextField
                          id={f.id}
                          name={`alt-${item.id}`}
                          value={item.alt}
                          invalid={f.invalid}
                          aria-describedby={[f.describedBy, `${uid}-alt-hint`].filter(Boolean).join(" ")}
                          onChange={(e) => setAlt(item.id, e.target.value)}
                        />
                      )}
                    </FormField>
                    <div data-tile-controls className="flex items-center gap-2">
                      <IconButton icon={ChevronLeft} label={`Move photo ${index + 1} earlier`} variant="outline" size="sm" disabled={index === 0} onClick={() => move(index, index - 1, control.earlier)} />
                      <IconButton icon={ChevronRight} label={`Move photo ${index + 1} later`} variant="outline" size="sm" disabled={index === total - 1} onClick={() => move(index, index + 1, control.later)} />
                      <span aria-hidden="true" className="flex-1" />
                      <IconButton icon={Star} label={`Make photo ${index + 1} the cover photo`} variant="outline" size="sm" disabled={index === 0} onClick={() => move(index, 0, control.cover)} />
                      <IconButton icon={Trash2} label={`Remove photo ${index + 1}`} variant="outline" size="sm" onClick={() => setRemoveId(item.id)} />
                    </div>
                  </li>
                );
              })}
            </ul>
            )}
          {(preview ?? layout === "list") ? <Mosaic items={photos} showAll={showAll} onToggle={() => setShowAll((v) => !v)} /> : null}
        </>
      ) : null}

      <div role="status" aria-live="polite" className="sr-only">
        <p key={announce.n}>{announce.text}</p>
      </div>

      <ConfirmDialog
        open={removeId !== null}
        onCancel={() => setRemoveId(null)}
        onConfirm={confirmRemove}
        title="Remove this photo?"
        body="It will no longer show on your listing."
        confirmLabel="Remove photo"
        cancelLabel="Keep photo"
        tone="destructive"
      />
    </div>
  );
}
