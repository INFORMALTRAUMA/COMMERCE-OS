"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { spotlightConfig } from "@/config/spotlight.config";
import {
  createSpotlightAction,
  deleteSpotlightAction,
  publishSpotlightAction,
  updateSpotlightAction,
  updateSpotlightSettingsAction,
} from "@/features/marketing/api/spotlight-actions";
import type {
  SpotlightAudience,
  SpotlightBoardDraftView,
  SpotlightItemView,
} from "@/features/marketing/types/spotlight";

type SpotlightManagerProps = {
  initialDraft: SpotlightBoardDraftView;
};

const emptyForm = {
  name: "",
  eyebrow: "",
  headline: "",
  description: "",
  ctaLabel: "",
  ctaHref: "",
  iconKey: "sparkles",
  backgroundTone: "muted",
  textTone: "ink",
  audience: "EVERYONE" as SpotlightAudience,
  priority: 10,
  enabled: true,
  showCountdown: false,
  startsAt: "",
  endsAt: "",
};

/**
 * Admin — configure Commerce Spotlight without code.
 */
export function SpotlightManager({ initialDraft }: SpotlightManagerProps) {
  const router = useRouter();
  const [draft, setDraft] = React.useState(initialDraft);
  const [pending, startTransition] = React.useTransition();
  const [editing, setEditing] = React.useState<SpotlightItemView | null>(null);
  const [creating, setCreating] = React.useState(false);
  const [form, setForm] = React.useState(emptyForm);
  const [rotationMs, setRotationMs] = React.useState(String(draft.rotationMs));

  React.useEffect(() => {
    setDraft(initialDraft);
    setRotationMs(String(initialDraft.rotationMs));
  }, [initialDraft]);

  function openCreate() {
    setCreating(true);
    setEditing(null);
    setForm(emptyForm);
  }

  function openEdit(item: SpotlightItemView) {
    setCreating(false);
    setEditing(item);
    setForm({
      name: item.name,
      eyebrow: item.eyebrow ?? "",
      headline: item.headline,
      description: item.description ?? "",
      ctaLabel: item.ctaLabel ?? "",
      ctaHref: item.ctaHref ?? "",
      iconKey: item.iconKey ?? "sparkles",
      backgroundTone: item.backgroundTone,
      textTone: item.textTone,
      audience: item.audience,
      priority: item.priority,
      enabled: item.enabled,
      showCountdown: item.showCountdown,
      startsAt: item.startsAt ? item.startsAt.slice(0, 16) : "",
      endsAt: item.endsAt ? item.endsAt.slice(0, 16) : "",
    });
  }

  function closeForm() {
    setCreating(false);
    setEditing(null);
  }

  function saveForm() {
    const payload = {
      name: form.name,
      eyebrow: form.eyebrow || null,
      headline: form.headline,
      description: form.description || null,
      ctaLabel: form.ctaLabel || null,
      ctaHref: form.ctaHref || null,
      iconKey: form.iconKey || null,
      backgroundTone: form.backgroundTone,
      textTone: form.textTone,
      audience: form.audience,
      priority: Number(form.priority) || 0,
      enabled: form.enabled,
      showCountdown: form.showCountdown,
      startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
      endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
    };

    startTransition(async () => {
      const result = editing
        ? await updateSpotlightAction({ id: editing.id, ...payload })
        : await createSpotlightAction(payload);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(editing ? "Spotlight updated" : "Spotlight added");
      closeForm();
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
        <div className="space-y-1">
          <p className="text-caption text-text-secondary">
            {draft.hasUnpublishedChanges
              ? "Unpublished changes"
              : draft.publishedAt
                ? `Published ${new Date(draft.publishedAt).toLocaleString()}`
                : "Not published yet"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            disabled={pending}
            onClick={openCreate}
          >
            <Plus className="size-4" />
            Add spotlight
          </Button>
          <Button
            type="button"
            className="min-h-11"
            disabled={pending}
            onClick={() => {
              startTransition(async () => {
                const settings = await updateSpotlightSettingsAction({
                  rotationMs: Number(rotationMs) || 7000,
                });
                if (!settings.success) {
                  toast.error(settings.error);
                  return;
                }
                const result = await publishSpotlightAction();
                if (!result.success) {
                  toast.error(result.error);
                  return;
                }
                toast.success("Spotlight published");
                router.refresh();
              });
            }}
          >
            Publish
          </Button>
        </div>
      </div>

      <Field label="Rotation interval (ms)" htmlFor="rotationMs">
        <Input
          id="rotationMs"
          type="number"
          min={spotlightConfig.minRotationMs}
          max={spotlightConfig.maxRotationMs}
          value={rotationMs}
          onChange={(event) => setRotationMs(event.target.value)}
          className="max-w-xs min-h-11"
        />
      </Field>

      <ul className="border-t border-rule">
        {draft.items.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-3 border-b border-rule py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-text-primary">{item.name}</p>
                <Badge variant={item.enabled ? "success" : "secondary"}>
                  {item.enabled ? "On" : "Off"}
                </Badge>
                <Badge variant="outline">{item.audience}</Badge>
                <Badge variant="outline">P{item.priority}</Badge>
              </div>
              <p className="truncate text-caption text-text-secondary">
                {item.eyebrow ? `${item.eyebrow} · ` : ""}
                {item.headline}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-11"
                onClick={() => openEdit(item)}
                disabled={pending}
              >
                <Pencil className="size-4" />
                Edit
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-11"
                disabled={pending}
                onClick={() => {
                  startTransition(async () => {
                    const result = await deleteSpotlightAction({ id: item.id });
                    if (!result.success) {
                      toast.error(result.error);
                      return;
                    }
                    toast.success("Deleted");
                    router.refresh();
                  });
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {creating || editing ? (
        <div className="space-y-4 border-t border-rule pt-6">
          <h2 className="text-card-title font-semibold text-text-primary">
            {editing ? "Edit spotlight" : "New spotlight"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Internal name" htmlFor="name" required>
              <Input
                id="name"
                className="min-h-11"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
              />
            </Field>
            <Field label="Eyebrow" htmlFor="eyebrow">
              <Input
                id="eyebrow"
                className="min-h-11"
                value={form.eyebrow}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    eyebrow: event.target.value,
                  }))
                }
              />
            </Field>
            <Field
              className="sm:col-span-2"
              label="Headline"
              htmlFor="headline"
              required
            >
              <Input
                id="headline"
                className="min-h-11"
                value={form.headline}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    headline: event.target.value,
                  }))
                }
              />
            </Field>
            <Field
              className="sm:col-span-2"
              label="Description"
              htmlFor="description"
            >
              <Textarea
                id="description"
                rows={2}
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
              />
            </Field>
            <Field label="CTA label" htmlFor="ctaLabel">
              <Input
                id="ctaLabel"
                className="min-h-11"
                value={form.ctaLabel}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    ctaLabel: event.target.value,
                  }))
                }
              />
            </Field>
            <Field label="CTA link" htmlFor="ctaHref">
              <Input
                id="ctaHref"
                className="min-h-11"
                value={form.ctaHref}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    ctaHref: event.target.value,
                  }))
                }
              />
            </Field>
            <div className="space-y-2">
              <Label htmlFor="audience">Audience</Label>
              <Select
                value={form.audience}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    audience: value as SpotlightAudience,
                  }))
                }
              >
                <SelectTrigger id="audience" className="min-h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {spotlightConfig.audiences.map((audience) => (
                    <SelectItem key={audience.id} value={audience.id}>
                      {audience.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Field label="Priority" htmlFor="priority">
              <Input
                id="priority"
                type="number"
                className="min-h-11"
                value={form.priority}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    priority: Number(event.target.value) || 0,
                  }))
                }
              />
            </Field>
            <div className="space-y-2">
              <Label htmlFor="backgroundTone">Background</Label>
              <Select
                value={form.backgroundTone}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    backgroundTone: value,
                  }))
                }
              >
                <SelectTrigger id="backgroundTone" className="min-h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(spotlightConfig.tones).map((tone) => (
                    <SelectItem key={tone} value={tone}>
                      {tone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="iconKey">Icon</Label>
              <Select
                value={form.iconKey}
                onValueChange={(value) =>
                  setForm((current) => ({ ...current, iconKey: value }))
                }
              >
                <SelectTrigger id="iconKey" className="min-h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {spotlightConfig.icons.map((icon) => (
                    <SelectItem key={icon} value={icon}>
                      {icon}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Field label="Starts at" htmlFor="startsAt">
              <Input
                id="startsAt"
                type="datetime-local"
                className="min-h-11"
                value={form.startsAt}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    startsAt: event.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Ends at" htmlFor="endsAt">
              <Input
                id="endsAt"
                type="datetime-local"
                className="min-h-11"
                value={form.endsAt}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    endsAt: event.target.value,
                  }))
                }
              />
            </Field>
            <label className="flex min-h-11 items-center gap-3 text-body">
              <Switch
                checked={form.enabled}
                onCheckedChange={(checked) =>
                  setForm((current) => ({ ...current, enabled: checked }))
                }
              />
              Enabled
            </label>
            <label className="flex min-h-11 items-center gap-3 text-body">
              <Switch
                checked={form.showCountdown}
                onCheckedChange={(checked) =>
                  setForm((current) => ({
                    ...current,
                    showCountdown: checked,
                  }))
                }
              />
              Show countdown to end
            </label>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              className="min-h-11"
              disabled={pending || !form.name || !form.headline}
              onClick={saveForm}
            >
              Save
            </Button>
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={closeForm}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
