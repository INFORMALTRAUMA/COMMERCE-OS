"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateSectionAction } from "@/features/marketing/api";
import { sectionTypeLabel } from "@/features/marketing/services/homepage-defaults";
import type {
  CategoriesContent,
  FeaturedProductsContent,
  HeroContent,
  HomepageDraftView,
  HomepageSectionView,
  PromoContent,
  TestimonialsContent,
} from "@/features/marketing/types";

type SectionEditorProps = {
  section: HomepageSectionView;
  onClose: () => void;
  onSaved: (draft: HomepageDraftView) => void;
};

export function SectionEditor({
  section,
  onClose,
  onSaved,
}: SectionEditorProps) {
  const [pending, startTransition] = useTransition();
  const [enabled, setEnabled] = useState(section.enabled);
  const [content, setContent] = useState(section.content);

  function save() {
    startTransition(async () => {
      const result = await updateSectionAction(section.id, {
        enabled,
        content,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Section saved");
      onSaved(result.data);
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-lg">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-card-title font-semibold text-text-primary">
              Edit {sectionTypeLabel(section.type)}
            </h2>
            <p className="text-caption text-text-secondary">
              Changes stay in draft until you publish.
            </p>
          </div>
          <Button type="button" variant="outline" className="min-h-11" onClick={onClose}>
            Close
          </Button>
        </div>

        <label className="mb-4 flex min-h-11 items-center gap-3">
          <Checkbox
            checked={enabled}
            onCheckedChange={(checked) => setEnabled(checked === true)}
          />
          <span className="text-body text-text-primary">Show on homepage</span>
        </label>

        <div className="space-y-4">
          {section.type === "HERO" ? (
            <HeroFields
              value={content as HeroContent}
              onChange={(next) => setContent(next)}
            />
          ) : null}
          {section.type === "FEATURED_PRODUCTS" ? (
            <FeaturedFields
              value={content as FeaturedProductsContent}
              onChange={(next) => setContent(next)}
            />
          ) : null}
          {section.type === "CATEGORIES" ? (
            <CategoriesFields
              value={content as CategoriesContent}
              onChange={(next) => setContent(next)}
            />
          ) : null}
          {section.type === "PROMO" ? (
            <PromoFields
              value={content as PromoContent}
              onChange={(next) => setContent(next)}
            />
          ) : null}
          {section.type === "TESTIMONIALS" ? (
            <TestimonialsFields
              value={content as TestimonialsContent}
              onChange={(next) => setContent(next)}
            />
          ) : null}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            type="button"
            className="min-h-11"
            disabled={pending}
            onClick={save}
          >
            {pending ? "Saving…" : "Save section"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={onClose}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}

function HeroFields({
  value,
  onChange,
}: {
  value: HeroContent;
  onChange: (value: HeroContent) => void;
}) {
  return (
    <>
      <Field label="Headline" htmlFor="headline" required>
        <Input
          id="headline"
          className="min-h-11"
          value={value.headline}
          onChange={(event) =>
            onChange({ ...value, headline: event.target.value })
          }
        />
      </Field>
      <Field label="Subheadline" htmlFor="subheadline">
        <Textarea
          id="subheadline"
          value={value.subheadline}
          onChange={(event) =>
            onChange({ ...value, subheadline: event.target.value })
          }
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Primary CTA label" htmlFor="ctaLabel">
          <Input
            id="ctaLabel"
            className="min-h-11"
            value={value.ctaLabel}
            onChange={(event) =>
              onChange({ ...value, ctaLabel: event.target.value })
            }
          />
        </Field>
        <Field label="Primary CTA link" htmlFor="ctaHref">
          <Input
            id="ctaHref"
            className="min-h-11"
            value={value.ctaHref}
            onChange={(event) =>
              onChange({ ...value, ctaHref: event.target.value })
            }
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Secondary CTA label" htmlFor="secondaryCtaLabel">
          <Input
            id="secondaryCtaLabel"
            className="min-h-11"
            value={value.secondaryCtaLabel ?? ""}
            onChange={(event) =>
              onChange({ ...value, secondaryCtaLabel: event.target.value })
            }
          />
        </Field>
        <Field label="Secondary CTA link" htmlFor="secondaryCtaHref">
          <Input
            id="secondaryCtaHref"
            className="min-h-11"
            value={value.secondaryCtaHref ?? ""}
            onChange={(event) =>
              onChange({ ...value, secondaryCtaHref: event.target.value })
            }
          />
        </Field>
      </div>
      <Field label="Hero image URL" htmlFor="imageUrl">
        <Input
          id="imageUrl"
          className="min-h-11"
          value={value.imageUrl ?? ""}
          onChange={(event) =>
            onChange({ ...value, imageUrl: event.target.value || null })
          }
          placeholder="https://"
        />
      </Field>
    </>
  );
}

function FeaturedFields({
  value,
  onChange,
}: {
  value: FeaturedProductsContent;
  onChange: (value: FeaturedProductsContent) => void;
}) {
  return (
    <>
      <Field label="Title" htmlFor="fp-title">
        <Input
          id="fp-title"
          className="min-h-11"
          value={value.title}
          onChange={(event) => onChange({ ...value, title: event.target.value })}
        />
      </Field>
      <Field label="Subtitle" htmlFor="fp-subtitle">
        <Input
          id="fp-subtitle"
          className="min-h-11"
          value={value.subtitle ?? ""}
          onChange={(event) =>
            onChange({ ...value, subtitle: event.target.value })
          }
        />
      </Field>
      <Field
        label="Product IDs (comma-separated, optional)"
        htmlFor="fp-ids"
        description="Leave empty to show newest products automatically."
      >
        <Textarea
          id="fp-ids"
          value={value.productIds.join(", ")}
          onChange={(event) =>
            onChange({
              ...value,
              productIds: event.target.value
                .split(",")
                .map((part) => part.trim())
                .filter(Boolean),
            })
          }
        />
      </Field>
      <Field label="Limit" htmlFor="fp-limit">
        <Input
          id="fp-limit"
          type="number"
          className="min-h-11"
          value={value.limit}
          onChange={(event) =>
            onChange({
              ...value,
              limit: Number.parseInt(event.target.value, 10) || 8,
            })
          }
        />
      </Field>
    </>
  );
}

function CategoriesFields({
  value,
  onChange,
}: {
  value: CategoriesContent;
  onChange: (value: CategoriesContent) => void;
}) {
  return (
    <>
      <Field label="Title" htmlFor="cat-title">
        <Input
          id="cat-title"
          className="min-h-11"
          value={value.title}
          onChange={(event) => onChange({ ...value, title: event.target.value })}
        />
      </Field>
      <Field label="Subtitle" htmlFor="cat-subtitle">
        <Input
          id="cat-subtitle"
          className="min-h-11"
          value={value.subtitle ?? ""}
          onChange={(event) =>
            onChange({
              ...value,
              subtitle: event.target.value || undefined,
            })
          }
        />
      </Field>
      <Field
        label="Category IDs (comma-separated, optional)"
        htmlFor="cat-ids"
        description="Leave empty to show the first active categories."
      >
        <Textarea
          id="cat-ids"
          value={value.categoryIds.join(", ")}
          onChange={(event) =>
            onChange({
              ...value,
              categoryIds: event.target.value
                .split(",")
                .map((part) => part.trim())
                .filter(Boolean),
            })
          }
        />
      </Field>
      <Field label="Limit" htmlFor="cat-limit">
        <Input
          id="cat-limit"
          type="number"
          className="min-h-11"
          value={value.limit}
          onChange={(event) =>
            onChange({
              ...value,
              limit: Number.parseInt(event.target.value, 10) || 12,
            })
          }
        />
      </Field>
    </>
  );
}

function PromoFields({
  value,
  onChange,
}: {
  value: PromoContent;
  onChange: (value: PromoContent) => void;
}) {
  return (
    <>
      <Field label="Title" htmlFor="promo-title">
        <Input
          id="promo-title"
          className="min-h-11"
          value={value.title}
          onChange={(event) => onChange({ ...value, title: event.target.value })}
        />
      </Field>
      <Field label="Body" htmlFor="promo-body">
        <Textarea
          id="promo-body"
          value={value.body}
          onChange={(event) => onChange({ ...value, body: event.target.value })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="CTA label" htmlFor="promo-cta">
          <Input
            id="promo-cta"
            className="min-h-11"
            value={value.ctaLabel ?? ""}
            onChange={(event) =>
              onChange({ ...value, ctaLabel: event.target.value })
            }
          />
        </Field>
        <Field label="CTA link" htmlFor="promo-href">
          <Input
            id="promo-href"
            className="min-h-11"
            value={value.ctaHref ?? ""}
            onChange={(event) =>
              onChange({ ...value, ctaHref: event.target.value })
            }
          />
        </Field>
      </div>
      <Field label="Tone (primary | muted | accent)" htmlFor="promo-tone">
        <Input
          id="promo-tone"
          className="min-h-11"
          value={value.tone}
          onChange={(event) =>
            onChange({
              ...value,
              tone: (event.target.value as PromoContent["tone"]) || "primary",
            })
          }
        />
      </Field>
      <Field
        label="Collection image URL"
        htmlFor="promo-image"
        description="Optional. When set, the promo renders as a featured collection band."
      >
        <Input
          id="promo-image"
          className="min-h-11"
          value={value.imageUrl ?? ""}
          onChange={(event) =>
            onChange({ ...value, imageUrl: event.target.value || null })
          }
          placeholder="https://"
        />
      </Field>
    </>
  );
}

function TestimonialsFields({
  value,
  onChange,
}: {
  value: TestimonialsContent;
  onChange: (value: TestimonialsContent) => void;
}) {
  const first = value.items[0] ?? { quote: "", author: "", role: "" };
  return (
    <>
      <Field label="Title" htmlFor="t-title">
        <Input
          id="t-title"
          className="min-h-11"
          value={value.title}
          onChange={(event) => onChange({ ...value, title: event.target.value })}
        />
      </Field>
      <Field label="Quote" htmlFor="t-quote">
        <Textarea
          id="t-quote"
          value={first.quote}
          onChange={(event) =>
            onChange({
              ...value,
              items: [{ ...first, quote: event.target.value }],
            })
          }
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Author" htmlFor="t-author">
          <Input
            id="t-author"
            className="min-h-11"
            value={first.author}
            onChange={(event) =>
              onChange({
                ...value,
                items: [{ ...first, author: event.target.value }],
              })
            }
          />
        </Field>
        <Field label="Role" htmlFor="t-role">
          <Input
            id="t-role"
            className="min-h-11"
            value={first.role ?? ""}
            onChange={(event) =>
              onChange({
                ...value,
                items: [{ ...first, role: event.target.value }],
              })
            }
          />
        </Field>
      </div>
    </>
  );
}
