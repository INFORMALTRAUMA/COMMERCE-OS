"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { CategoryListItem } from "@/features/catalog/types";

type CategoryPickerProps = {
  options: CategoryListItem[];
  value: string[];
  onChange: (next: string[]) => void;
};

/**
 * Multi-select categories for a product.
 */
export function CategoryPicker({
  options,
  value,
  onChange,
}: CategoryPickerProps) {
  function toggle(id: string, checked: boolean) {
    if (checked) {
      onChange([...new Set([...value, id])]);
      return;
    }
    onChange(value.filter((item) => item !== id));
  }

  if (options.length === 0) {
    return (
      <p className="text-body text-text-secondary">
        No categories yet. Create categories first.
      </p>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {options.map((option) => {
        const checked = value.includes(option.id);
        return (
          <li
            key={option.id}
            className="flex min-h-11 items-center gap-3 rounded-xl border border-border px-3"
          >
            <Checkbox
              id={`category-${option.id}`}
              checked={checked}
              onCheckedChange={(next) => toggle(option.id, next === true)}
            />
            <Label
              htmlFor={`category-${option.id}`}
              className="cursor-pointer font-normal"
            >
              {option.name}
            </Label>
          </li>
        );
      })}
    </ul>
  );
}
