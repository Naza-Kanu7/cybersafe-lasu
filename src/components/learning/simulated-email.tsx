"use client";

import type { ReactNode } from "react";
import { Inbox, Mail, Paperclip } from "lucide-react";
import {
  outcomeLabel,
  SENDER_FLAG_ID,
  type EmailAttemptReview,
  type EmailFlagOutcome,
} from "@/lib/email-scenario";
import type { EmailMessage } from "@/types/scenario";
import { cn } from "@/lib/utils";

type SimulatedEmailProps = {
  message: EmailMessage;
  selectedIds: readonly string[];
  review: EmailAttemptReview | null;
  onToggle: (flagId: string) => void;
};

export function SimulatedEmail({
  message,
  selectedIds,
  review,
  onToggle,
}: SimulatedEmailProps) {
  return (
    <article aria-label="Email" className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
      <div
        aria-hidden="true"
        className="flex items-center gap-3 border-b border-border bg-neutral-100 px-3 py-2.5"
      >
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-danger-300" />
          <span className="size-2.5 rounded-full bg-lasu-gold" />
          <span className="size-2.5 rounded-full bg-success-400" />
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-card px-3 py-1.5 text-xs text-muted-foreground shadow-xs">
          <Mail className="size-3.5 shrink-0" />
          <span className="truncate">Inbox — Mail</span>
        </span>
      </div>

      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5 text-sm">
        <Inbox className="size-4 text-primary" aria-hidden="true" />
        <span className="font-medium">Inbox</span>
        <span className="ml-auto rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
          1
        </span>
      </div>

      <header className="border-b border-border px-4 py-4">
        <h2 className="font-heading text-xl leading-7 font-semibold tracking-tight">{message.subject}</h2>
        <div className="mt-4 flex gap-3">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground ring-2 ring-lasu-gold ring-offset-2 ring-offset-card"
          >
            {initials(message.fromName)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold">{message.fromName}</p>
              <p className="shrink-0 text-xs text-muted-foreground">{message.displayTime}</p>
            </div>
            <Hotspot
              flagId={SENDER_FLAG_ID}
              selectedIds={selectedIds}
              review={review}
              onToggle={onToggle}
              className="mt-1 flex min-h-11 w-full items-center justify-between gap-2 px-2 py-1 font-mono text-sm break-all"
            >
              <span>
                <span className="sr-only">Sender address. </span>
                {message.fromAddress}
              </span>
            </Hotspot>
            <p className="mt-1 px-2 text-xs text-muted-foreground">to me</p>
          </div>
        </div>
      </header>

      <div className="px-4 py-4 text-base leading-7 whitespace-pre-wrap">
        {message.segments.map((segment, index) => {
          if (segment.type === "text") {
            return <span key={index}>{segment.text}</span>;
          }

          if (segment.type === "wording") {
            const wording = message.wordings.find((item) => item.id === segment.wordingId);
            if (!wording) {
              return null;
            }

            return (
              <Hotspot
                key={wording.id}
                flagId={wording.id}
                quiet
                selectedIds={selectedIds}
                review={review}
                onToggle={onToggle}
                className="mx-0.5 inline-flex items-baseline gap-1 px-1 py-0.5 align-baseline"
              >
                <span>
                  <span className="sr-only">Wording. </span>
                  {wording.text}
                </span>
              </Hotspot>
            );
          }

          const link = message.links.find((item) => item.id === segment.linkId);
          if (!link) {
            return null;
          }

          return (
            <Hotspot
              key={link.id}
              flagId={link.id}
              selectedIds={selectedIds}
              review={review}
              onToggle={onToggle}
              className="my-2 flex w-full flex-col items-start gap-0.5 px-3 py-2"
            >
              <span className="text-primary underline underline-offset-2">
                <span className="sr-only">Link. </span>
                {link.label}
              </span>
              <span className="font-mono text-xs break-all text-muted-foreground">{link.url}</span>
            </Hotspot>
          );
        })}
      </div>

      {message.attachments.length > 0 ? (
        <div className="border-t border-border px-4 py-4">
          <h3 className="text-sm font-semibold">Attachments</h3>
          <ul className="mt-2 flex list-none flex-col gap-2">
            {message.attachments.map((attachment) => (
              <li key={attachment.id}>
                <Hotspot
                  flagId={attachment.id}
                  selectedIds={selectedIds}
                  review={review}
                  onToggle={onToggle}
                  className="inline-flex min-h-11 max-w-full items-center gap-2 px-3 py-2"
                >
                  <Paperclip className="size-4 shrink-0" aria-hidden="true" />
                  <span className="break-all">
                    <span className="sr-only">Attachment. </span>
                    {attachment.fileName}
                  </span>
                </Hotspot>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}

function Hotspot({
  flagId,
  quiet = false,
  selectedIds,
  review,
  onToggle,
  className,
  children,
}: {
  flagId: string;
  quiet?: boolean;
  selectedIds: readonly string[];
  review: EmailAttemptReview | null;
  onToggle: (flagId: string) => void;
  className?: string;
  children: ReactNode;
}) {
  const outcome = review?.flags.find((flag) => flag.id === flagId)?.outcome ?? null;
  const pressed = selectedIds.includes(flagId);
  const status = outcome ? outcomeLabel(outcome) : null;

  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={review !== null}
      onClick={() => {
        onToggle(flagId);
      }}
      className={cn(
        "cursor-pointer rounded-lg border text-left outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-100",
        hotspotTone(pressed, outcome, quiet),
        className,
      )}
    >
      {children}
      {status ? (
        <span className={cn("shrink-0 text-xs font-semibold", statusTone(outcome))}>{status}</span>
      ) : null}
    </button>
  );
}

function hotspotTone(pressed: boolean, outcome: EmailFlagOutcome | null, quiet: boolean): string {
  if (outcome === "found") {
    return "border-solid border-primary bg-primary/10";
  }
  if (outcome === "missed") {
    return "border-solid border-destructive bg-destructive/10";
  }
  if (outcome === "false-alarm") {
    return "border-solid border-accent bg-secondary";
  }
  if (pressed) {
    return "border-solid border-primary bg-lasu-blue-50 ring-2 ring-primary";
  }
  if (quiet) {
    return "border-transparent bg-lasu-gold-100 underline decoration-lasu-gold-800 decoration-dotted decoration-2 underline-offset-4 hover:bg-lasu-gold-200";
  }

  return "border-dashed border-lasu-gold-700 bg-lasu-gold-50 hover:bg-lasu-gold-100";
}

function statusTone(outcome: EmailFlagOutcome | null): string {
  if (outcome === "missed") {
    return "text-destructive";
  }
  if (outcome === "found") {
    return "text-primary";
  }

  return "text-foreground";
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}
