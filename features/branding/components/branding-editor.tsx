"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  buttonStylePresets,
  fontFamilyPresets,
  radiusPresets,
} from "@/config/branding.defaults";
import { updateBrandThemeAction } from "@/features/branding/api";
import { BrandAssetField } from "@/features/branding/components/brand-asset-field";
import { brandThemeToCssVariables } from "@/features/branding/lib/css-vars";
import type { BrandThemeView } from "@/features/branding/types";

type BrandingEditorProps = {
  initial: BrandThemeView;
};

type DraftState = Omit<BrandThemeView, "id" | "storeId" | "storeName" | "updatedAt">;

function toDraft(theme: BrandThemeView): DraftState {
  return {
    displayName: theme.displayName,
    tagline: theme.tagline,
    primary: theme.primary,
    primaryHover: theme.primaryHover,
    background: theme.background,
    surface: theme.surface,
    surfaceMuted: theme.surfaceMuted,
    textPrimary: theme.textPrimary,
    textSecondary: theme.textSecondary,
    border: theme.border,
    primaryForeground: theme.primaryForeground,
    fontFamily: theme.fontFamily,
    radiusRem: theme.radiusRem,
    buttonRadiusRem: theme.buttonRadiusRem,
    buttonStyle: theme.buttonStyle,
    logoUrl: theme.logoUrl,
    faviconUrl: theme.faviconUrl,
    metaTitle: theme.metaTitle,
    metaDescription: theme.metaDescription,
  };
}

export function BrandingEditor({ initial }: BrandingEditorProps) {
  const [theme, setTheme] = useState(initial);
  const [draft, setDraft] = useState<DraftState>(() => toDraft(initial));
  const [pending, startTransition] = useTransition();

  const previewTheme: BrandThemeView = useMemo(
    () => ({
      ...theme,
      ...draft,
    }),
    [theme, draft],
  );

  const previewCss = useMemo(
    () => brandThemeToCssVariables(previewTheme),
    [previewTheme],
  );

  function patch<K extends keyof DraftState>(key: K, value: DraftState[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function save() {
    startTransition(async () => {
      const result = await updateBrandThemeAction(draft);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setTheme(result.data);
      setDraft(toDraft(result.data));
      toast.success("Theme saved");
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <style dangerouslySetInnerHTML={{ __html: previewCss.replace(":root", ".brand-preview") }} />

      <div className="space-y-6">
        <section className="space-y-4 rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-card-title font-semibold text-text-primary">
            Store identity
          </h2>
          <Field label="Display name">
            <Input
              value={draft.displayName ?? ""}
              onChange={(event) =>
                patch("displayName", event.target.value || null)
              }
              className="min-h-11"
              placeholder={theme.storeName}
            />
          </Field>
          <Field label="Tagline">
            <Input
              value={draft.tagline ?? ""}
              onChange={(event) => patch("tagline", event.target.value || null)}
              className="min-h-11"
            />
          </Field>
          <Field label="Meta title">
            <Input
              value={draft.metaTitle ?? ""}
              onChange={(event) =>
                patch("metaTitle", event.target.value || null)
              }
              className="min-h-11"
            />
          </Field>
          <Field label="Meta description">
            <Textarea
              value={draft.metaDescription ?? ""}
              onChange={(event) =>
                patch("metaDescription", event.target.value || null)
              }
              rows={3}
            />
          </Field>
          <BrandAssetField
            label="Logo"
            description="Shown in the storefront header"
            value={draft.logoUrl}
            onChange={(url) => patch("logoUrl", url)}
          />
          <BrandAssetField
            label="Favicon"
            description="Browser tab icon"
            value={draft.faviconUrl}
            onChange={(url) => patch("faviconUrl", url)}
          />
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-card-title font-semibold text-text-primary">
            Colour palette
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ["primary", "Primary"],
                ["primaryHover", "Primary hover"],
                ["primaryForeground", "On primary"],
                ["background", "Background"],
                ["surface", "Surface"],
                ["surfaceMuted", "Surface muted"],
                ["textPrimary", "Text primary"],
                ["textSecondary", "Text secondary"],
                ["border", "Border"],
              ] as const
            ).map(([key, label]) => (
              <Field key={key} label={label}>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={draft[key]}
                    onChange={(event) => patch(key, event.target.value)}
                    className="size-11 shrink-0 cursor-pointer rounded-[var(--radius)] border border-border bg-transparent p-1"
                    aria-label={label}
                  />
                  <Input
                    value={draft[key]}
                    onChange={(event) => patch(key, event.target.value)}
                    className="min-h-11 font-mono text-caption"
                  />
                </div>
              </Field>
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-card-title font-semibold text-text-primary">
            Typography & chrome
          </h2>
          <Field label="Font family">
            <select
              className="min-h-11 w-full rounded-[var(--radius)] border border-border bg-surface px-3"
              value={draft.fontFamily}
              onChange={(event) =>
                patch(
                  "fontFamily",
                  event.target.value as BrandThemeView["fontFamily"],
                )
              }
            >
              {Object.entries(fontFamilyPresets).map(([key, preset]) => (
                <option key={key} value={key}>
                  {preset.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Border radius">
            <div className="flex flex-wrap gap-2">
              {radiusPresets.map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  variant={
                    draft.radiusRem === preset.value ? "default" : "outline"
                  }
                  className="min-h-11"
                  onClick={() => {
                    patch("radiusRem", preset.value);
                    if (preset.value < 999) {
                      patch("buttonRadiusRem", preset.value);
                    }
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </Field>
          <Field label="Button style">
            <div className="flex flex-wrap gap-2">
              {Object.entries(buttonStylePresets).map(([key, preset]) => (
                <Button
                  key={key}
                  type="button"
                  variant={draft.buttonStyle === key ? "default" : "outline"}
                  className="min-h-11"
                  onClick={() =>
                    patch(
                      "buttonStyle",
                      key as BrandThemeView["buttonStyle"],
                    )
                  }
                >
                  {preset.label}
                </Button>
              ))}
            </div>
            <p className="text-caption text-text-secondary">
              {buttonStylePresets[draft.buttonStyle].description}
            </p>
          </Field>
        </section>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            className="min-h-11"
            onClick={save}
            disabled={pending}
          >
            {pending ? "Saving…" : "Save theme"}
          </Button>
          <Button asChild variant="outline" className="min-h-11">
            <Link href="/admin/settings/branding/preview" target="_blank">
              Full preview
            </Link>
          </Button>
        </div>
      </div>

      <aside className="brand-preview space-y-4 rounded-2xl border border-border bg-background p-4 lg:sticky lg:top-20">
        <div className="flex items-center justify-between gap-2">
          <p className="text-caption font-medium text-text-primary">
            Live preview
          </p>
          <Badge variant="secondary">Tokens</Badge>
        </div>
        <div className="rounded-[var(--radius)] border border-border bg-surface p-4 shadow-sm">
          {previewTheme.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewTheme.logoUrl}
              alt=""
              className="mb-3 h-8 w-auto object-contain"
            />
          ) : (
            <p className="mb-3 text-card-title font-semibold text-text-primary">
              {previewTheme.displayName || theme.storeName}
            </p>
          )}
          {previewTheme.tagline ? (
            <p className="mb-4 text-caption text-text-secondary">
              {previewTheme.tagline}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-[var(--btn-border,transparent)] bg-[var(--btn-bg)] px-4 text-sm font-medium text-[var(--btn-fg)]"
            >
              Primary CTA
            </button>
            <button
              type="button"
              className="inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-border bg-surface px-4 text-sm font-medium text-text-primary"
            >
              Secondary
            </button>
          </div>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {[
              draft.primary,
              draft.primaryHover,
              draft.surface,
              draft.background,
              draft.border,
            ].map((color) => (
              <span
                key={color}
                className="aspect-square rounded-[var(--radius)] border border-border"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        </div>
        <p className="text-caption text-text-secondary">
          Preview updates instantly. Save to persist for all visitors.
        </p>
      </aside>
    </div>
  );
}
