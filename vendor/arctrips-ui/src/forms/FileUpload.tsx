"use client";

import { CircleAlert, CircleCheck, Upload, X, type LucideIcon } from "lucide-react";
import { useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Button, IconButton } from "../buttons-and-links";
import { ProgressBar } from "../feedback-and-status";
import IconDisc from "../foundations/IconDisc";

export type UploadItem = {
  id: string;
  name: string;
  sizeMb: number;
  status: "queued" | "uploading" | "done" | "failed";
  /** 0 to 100, for the uploading status. */
  progress?: number;
  /** The message for a failed item, in words. */
  error?: string;
};

export type FileUploadProps = {
  label: string;
  /** Replaces the line built from accept and maxSizeMb. */
  hint?: string;
  /** MIME types, for example ["image/jpeg", "image/png", "image/webp"]. */
  accept: readonly string[];
  /** The size limit in megabytes. A limit is a business value, so there is no default. */
  maxSizeMb: number;
  multiple?: boolean;
  files: readonly UploadItem[];
  /** Called with the files that passed the type and size checks. Nothing is uploaded here. */
  onFiles: (files: File[]) => void;
  onRetry?: (id: string) => void;
  onRemove?: (id: string) => void;
  disabled?: boolean;
  /** `dashed` is the default zone: a dashed border on paper. `tint` is an azure-100 ground with a 2px azure-300 ring, a 56px icon disc, a title line and 32px by 24px padding. */
  appearance?: "dashed" | "tint";
  /** Tint only. The glyph in the disc. Default Upload. */
  icon?: LucideIcon;
  /** Tint only. The line above the hint. Default "Drag files here". */
  title?: string;
  /** The picker button label. Default "Choose files". */
  buttonLabel?: string;
  /** Tint only. A second line under the title, for example "or upload from your device". When set, the hint moves under the button and the button gets the upload glyph. */
  subtitle?: string;
  /** Keeps the label for screen readers only, when the page heading already names the field. Default false. */
  labelHidden?: boolean;
  /** Draws the dragging look without a drag, for docs and tests. */
  forceState?: "dragging";
};

const typeNames: Record<string, string> = {
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WebP",
  "application/pdf": "PDF",
};

function typeLabel(mime: string): string {
  if (typeNames[mime]) return typeNames[mime];
  const [kind, subtype] = mime.split("/");
  return subtype === "*" ? kind : subtype.toUpperCase();
}

/** "JPG, PNG or WebP" */
function joinTypes(accept: readonly string[]): string {
  const labels = accept.map(typeLabel);
  return labels.length < 2 ? labels.join("") : `${labels.slice(0, -1).join(", ")} or ${labels[labels.length - 1]}`;
}

function acceptsType(accept: readonly string[], file: File): boolean {
  return accept.some((entry) => (entry.endsWith("/*") ? file.type.startsWith(entry.slice(0, -1)) : file.type === entry));
}

function formatMb(mb: number): string {
  return `${Math.round(mb * 10) / 10} MB`;
}

const tintBase = "flex flex-col items-center gap-3 rounded-card px-6 py-8 text-center text-azure-800 ring-2 ring-inset transition-colors duration-150 ease-arc";
const zoneBase = "flex flex-col items-center gap-3 rounded-card border border-dashed p-4 text-center transition-colors duration-150 ease-arc";

/** A drop zone and file picker with a per-file list. It reports files and draws the progress it is given. */
export default function FileUpload({ label, hint, accept, maxSizeMb, multiple = false, files, onFiles, onRetry, onRemove, disabled = false, appearance = "dashed", icon = Upload, title = "Drag files here", buttonLabel = "Choose files", subtitle, labelHidden = false, forceState }: FileUploadProps) {
  const uid = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const counter = useRef(0);
  const [over, setOver] = useState(false);
  const [rejected, setRejected] = useState<UploadItem[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const dragging = !disabled && (over || forceState === "dragging");
  const hintText = hint ?? `${joinTypes(accept)}, up to ${maxSizeMb} MB each`;

  function take(list: FileList | File[]) {
    const incoming = Array.from(list);
    const chosen = multiple ? incoming : incoming.slice(0, 1);
    const accepted: File[] = [];
    const bad: UploadItem[] = [];
    for (const file of chosen) {
      const sizeMb = file.size / (1024 * 1024);
      let error = "";
      if (!acceptsType(accept, file)) error = `${file.name} is not a ${joinTypes(accept)} file.`;
      else if (sizeMb > maxSizeMb) error = `${file.name} is ${formatMb(sizeMb)}. The limit is ${maxSizeMb} MB.`;
      if (error) {
        counter.current += 1;
        bad.push({ id: `rejected-${uid}-${counter.current}`, name: file.name, sizeMb, status: "failed", error });
      } else accepted.push(file);
    }
    if (accepted.length > 0) onFiles(accepted);
    setRejected((prev) => (multiple ? [...prev, ...bad] : bad));
    setAnnouncement(bad.map((b) => b.error).join(" "));
  }

  function onPick(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) take(event.target.files);
    event.target.value = "";
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setOver(false);
    if (!disabled) take(event.dataTransfer.files);
  }

  function onDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!disabled) setOver(true);
  }

  function onDragLeave(event: DragEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
  }

  const rejectedIds = new Set(rejected.map((r) => r.id));
  const items = [...files, ...rejected];

  function remove(id: string) {
    if (rejectedIds.has(id)) setRejected((prev) => prev.filter((r) => r.id !== id));
    else onRemove?.(id);
  }

  const tint = appearance === "tint";
  const zoneClass = tint
    ? disabled
      ? `${tintBase} bg-neutral-50 ring-neutral-150`
      : dragging
        ? `${tintBase} bg-azure-200 ring-azure-600`
        : rejected.length > 0
          ? `${tintBase} bg-error-100 ring-error-600`
          : `${tintBase} bg-azure-100 ring-azure-300 has-focus-visible:ring-azure-600`
    : disabled
    ? `${zoneBase} border-neutral-150 bg-neutral-50`
    : dragging
      ? `${zoneBase} border-azure-600 bg-azure-100`
      : rejected.length > 0
        ? `${zoneBase} border-solid border-error-600 bg-error-100`
        : `${zoneBase} border-neutral-200 bg-paper`;

  return (
    <div className="flex w-full flex-col gap-3">
      <label htmlFor={`${uid}-input`} className={labelHidden ? "sr-only" : `text-control font-medium ${disabled ? "text-neutral-600" : "text-neutral-900"}`}>
        {label}
      </label>
      <div className={zoneClass} onDragOver={onDragOver} onDragEnter={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}>
        {tint ? (
          <>
            <IconDisc icon={icon} size="lg" tone="paper" />
            <p className={`text-body leading-snug font-semibold ${disabled ? "text-neutral-600" : "text-navy"}`}>{title}</p>
            {subtitle ? (
              <>
                <p className="text-control text-neutral-600">{subtitle}</p>
                <Button variant="outline" iconStart={Upload} disabled={disabled} onClick={() => inputRef.current?.click()}>
                  {buttonLabel}
                </Button>
                <p id={`${uid}-hint`} className="max-w-measure text-control text-neutral-600">
                  {hintText}
                </p>
              </>
            ) : (
              <>
                <p id={`${uid}-hint`} className="max-w-measure text-control text-neutral-600">
                  {hintText}
                </p>
                <Button variant="outline" disabled={disabled} onClick={() => inputRef.current?.click()}>
                  {buttonLabel}
                </Button>
              </>
            )}
          </>
        ) : (
          <>
            <Upload size={16} strokeWidth={2} aria-hidden="true" className="text-neutral-600" />
            <p className="text-control text-neutral-900">Drag files here, or</p>
            <Button variant="outline" disabled={disabled} onClick={() => inputRef.current?.click()}>
              {buttonLabel}
            </Button>
            <p id={`${uid}-hint`} className="text-control text-neutral-600">
              {hintText}
            </p>
          </>
        )}
        <input
          ref={inputRef}
          id={`${uid}-input`}
          type="file"
          className="sr-only"
          tabIndex={-1}
          accept={accept.join(",")}
          multiple={multiple}
          disabled={disabled}
          aria-describedby={`${uid}-hint`}
          onChange={onPick}
        />
      </div>
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
      {items.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {items.map((item) => {
            const isRejected = rejectedIds.has(item.id);
            return (
              <li key={item.id} className="flex flex-col gap-2 rounded-card border border-neutral-150 bg-paper p-3">
                <div className="flex items-center gap-3">
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-control font-medium text-neutral-900">{item.name}</span>
                    <span className="text-control tabular-nums text-neutral-600">{formatMb(item.sizeMb)}</span>
                  </div>
                  <IconButton icon={X} label={`Remove ${item.name}`} size="sm" disabled={disabled} onClick={() => remove(item.id)} />
                </div>
                {item.status === "queued" ? <p className="text-control text-neutral-600">Waiting</p> : null}
                {item.status === "uploading" ? <ProgressBar value={item.progress ?? 0} label={`Uploading ${item.name}`} showLabel={false} /> : null}
                {item.status === "done" ? (
                  <p className="flex items-center gap-2 text-control font-medium text-success-700">
                    <CircleCheck size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                    Uploaded
                  </p>
                ) : null}
                {item.status === "failed" ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex min-w-0 items-start gap-2 text-control font-medium text-error-600">
                      <CircleAlert size={16} strokeWidth={2} aria-hidden="true" className="mt-1 shrink-0" />
                      <span>
                        <span className="sr-only">Error: </span>
                        {item.error ?? "This file did not upload. Nothing was lost."}
                      </span>
                    </p>
                    {onRetry && !isRejected ? (
                      <Button variant="ghost" size="sm" disabled={disabled} onClick={() => onRetry(item.id)}>
                        Try again
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
