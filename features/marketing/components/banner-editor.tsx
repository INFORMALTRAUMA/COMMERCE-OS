"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateBannerAction } from "@/features/marketing/api/banner-actions";
import { placementLabel } from "@/features/marketing/services/banner-defaults";
import type {
  BannerBoardDraftView,
  BannerPlacement,
  BannerView,
} from "@/features/marketing/types";

type BannerEditorProps = {
  banner: BannerView;
  onClose: () => void;
  onSaved: (draft: BannerBoardDraftView) => void;
};

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** datetime-local has no TZ — convert in the browser so the server doesn't assume UTC. */
function localInputToIso(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

const PLACEMENTS: BannerPlacement[] = [
  "HOMEPAGE_TOP",
  "HOMEPAGE_MID",
  "GLOBAL",
];

export function BannerEditor({ banner, onClose, onSaved }: BannerEditorProps) {
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(banner.name);
  const [headline, setHeadline] = useState(banner.headline ?? "");
  const [subheadline, setSubheadline] = useState(banner.subheadline ?? "");
  const [desktopImageUrl, setDesktopImageUrl] = useState(
    banner.desktopImageUrl,
  );
  const [mobileImageUrl, setMobileImageUrl] = useState(
    banner.mobileImageUrl ?? "",
  );
  const [alt, setAlt] = useState(banner.alt ?? "");
  const [ctaLabel, setCtaLabel] = useState(banner.ctaLabel ?? "");
  const [ctaHref, setCtaHref] = useState(banner.ctaHref ?? "");
  const [placement, setPlacement] = useState(banner.placement);
  const [enabled, setEnabled] = useState(banner.enabled);
  const [startsAt, setStartsAt] = useState(toLocalInput(banner.startsAt));
  const [endsAt, setEndsAt] = useState(toLocalInput(banner.endsAt));

  function save() {
    startTransition(async () => {
      const result = await updateBannerAction(banner.id, {
        name,
        headline: headline || null,
        subheadline: subheadline || null,
        desktopImageUrl,
        mobileImageUrl: mobileImageUrl || null,
        alt: alt || null,
        ctaLabel: ctaLabel || null,
        ctaHref: ctaHref || null,
        placement,
        enabled,
        startsAt: localInputToIso(startsAt),
        endsAt: localInputToIso(endsAt),
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Banner saved");
      onSaved(result.data);
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-lg">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-card-title font-semibold text-text-primary">
              Edit banner
            </h2>
            <p className="text-caption text-text-secondary">
              Draft until you publish. Schedule is optional.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={onClose}
          >
            Close
          </Button>
        </div>

        <label className="mb-4 flex min-h-11 items-center gap-3">
          <Checkbox
            checked={enabled}
            onCheckedChange={(checked) => setEnabled(checked === true)}
          />
          <span className="text-body text-text-primary">Enabled</span>
        </label>

        <div className="space-y-4">
          <Field label="Internal name">
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="min-h-11"
            />
          </Field>
          <Field label="Headline">
            <Input
              value={headline}
              onChange={(event) => setHeadline(event.target.value)}
              className="min-h-11"
            />
          </Field>
          <Field label="Subheadline">
            <Textarea
              value={subheadline}
              onChange={(event) => setSubheadline(event.target.value)}
              rows={2}
            />
          </Field>
          <Field label="Desktop image URL">
            <Input
              value={desktopImageUrl}
              onChange={(event) => setDesktopImageUrl(event.target.value)}
              className="min-h-11"
              placeholder="https://"
            />
          </Field>
          <Field label="Mobile image URL">
            <Input
              value={mobileImageUrl}
              onChange={(event) => setMobileImageUrl(event.target.value)}
              className="min-h-11"
              placeholder="Optional — falls back to desktop"
            />
          </Field>
          <Field label="Alt text">
            <Input
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              className="min-h-11"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="CTA label">
              <Input
                value={ctaLabel}
                onChange={(event) => setCtaLabel(event.target.value)}
                className="min-h-11"
                placeholder="Shop now"
              />
            </Field>
            <Field label="CTA link">
              <Input
                value={ctaHref}
                onChange={(event) => setCtaHref(event.target.value)}
                className="min-h-11"
                placeholder="/products"
              />
            </Field>
          </div>
          <Field label="Placement">
            <select
              className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-body text-text-primary"
              value={placement}
              onChange={(event) =>
                setPlacement(event.target.value as BannerPlacement)
              }
            >
              {PLACEMENTS.map((value) => (
                <option key={value} value={value}>
                  {placementLabel(value)}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Starts at">
              <Input
                type="datetime-local"
                value={startsAt}
                onChange={(event) => setStartsAt(event.target.value)}
                className="min-h-11"
              />
            </Field>
            <Field label="Ends at">
              <Input
                type="datetime-local"
                value={endsAt}
                onChange={(event) => setEndsAt(event.target.value)}
                className="min-h-11"
              />
            </Field>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={onClose}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="min-h-11"
            onClick={save}
            disabled={pending}
          >
            {pending ? "Saving…" : "Save banner"}
          </Button>
        </div>
      </div>
    </div>
  );
}
