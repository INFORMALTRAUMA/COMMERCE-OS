"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { updateNavItemAction } from "@/features/navigation/api";
import { DEFAULT_ICON_KEYS } from "@/features/navigation/services/navigation-defaults";
import type {
  NavigationItemView,
  NavigationMenuDraftView,
  NavigationPlacement,
} from "@/features/navigation/types";

type NavItemEditorProps = {
  placement: NavigationPlacement;
  item: NavigationItemView;
  topLevelItems: NavigationItemView[];
  onClose: () => void;
  onSaved: (draft: NavigationMenuDraftView) => void;
};

export function NavItemEditor({
  placement,
  item,
  topLevelItems,
  onClose,
  onSaved,
}: NavItemEditorProps) {
  const [pending, startTransition] = useTransition();
  const [label, setLabel] = useState(item.label);
  const [href, setHref] = useState(item.href);
  const [visible, setVisible] = useState(item.visible);
  const [openInNewTab, setOpenInNewTab] = useState(item.openInNewTab);
  const [iconKey, setIconKey] = useState(item.iconKey ?? "");
  const [parentId, setParentId] = useState(item.parentId ?? "");

  const parentOptions =
    item.children.length > 0
      ? []
      : topLevelItems.filter((entry) => entry.id !== item.id);

  function save() {
    startTransition(async () => {
      const result = await updateNavItemAction(item.id, {
        label,
        href,
        visible,
        openInNewTab,
        iconKey: iconKey || null,
        parentId: parentId || null,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Link saved");
      onSaved(result.data);
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div className="border-border bg-surface max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border p-5 shadow-lg">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-card-title text-text-primary font-semibold">
              Edit link
            </h2>
            <p className="text-caption text-text-secondary">
              Draft until you publish this menu.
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

        <div className="space-y-4">
          <Field label="Label">
            <Input
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              className="min-h-11"
            />
          </Field>
          <Field label="URL">
            <Input
              value={href}
              onChange={(event) => setHref(event.target.value)}
              className="min-h-11"
              placeholder="/products"
            />
          </Field>
          {item.children.length === 0 ? (
            <Field label="Nest under (optional)">
              <select
                className="border-border bg-surface min-h-11 w-full rounded-lg border px-3"
                value={parentId}
                onChange={(event) => setParentId(event.target.value)}
              >
                <option value="">Top level</option>
                {parentOptions.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.label}
                  </option>
                ))}
              </select>
            </Field>
          ) : null}
          {placement === "MOBILE" ? (
            <Field label="Icon">
              <select
                className="border-border bg-surface min-h-11 w-full rounded-lg border px-3"
                value={iconKey}
                onChange={(event) => setIconKey(event.target.value)}
              >
                <option value="">Default</option>
                {DEFAULT_ICON_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {key}
                  </option>
                ))}
              </select>
            </Field>
          ) : null}
          <label className="flex min-h-11 items-center gap-3">
            <Checkbox
              checked={visible}
              onCheckedChange={(checked) => setVisible(checked === true)}
            />
            <span className="text-body text-text-primary">Visible</span>
          </label>
          <label className="flex min-h-11 items-center gap-3">
            <Checkbox
              checked={openInNewTab}
              onCheckedChange={(checked) => setOpenInNewTab(checked === true)}
            />
            <span className="text-body text-text-primary">Open in new tab</span>
          </label>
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
            {pending ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
}
