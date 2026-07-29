"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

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
import {
  createCategoryAction,
  updateCategoryAction,
} from "@/features/catalog/api/category-actions";
import type { Category, CategoryListItem } from "@/features/catalog/types";

const formSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: z.string().trim().optional(),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

type CategoryFormProps = {
  mode: "create" | "edit";
  category?: Category;
  parentOptions: CategoryListItem[];
  defaultParentId?: string | null;
};

export function CategoryForm({
  mode,
  category,
  parentOptions,
  defaultParentId = null,
}: CategoryFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [isActive, setIsActive] = useState(category?.isActive ?? true);
  const [parentId, setParentId] = useState<string | null>(
    category?.parentId ?? defaultParentId,
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      description: category?.description ?? "",
    },
  });

  const selectableParents = parentOptions.filter(
    (option) => option.id !== category?.id,
  );

  function onSubmit(values: FormValues) {
    startTransition(async () => {
      try {
        const payload = {
          name: values.name,
          slug: values.slug || undefined,
          description: values.description || null,
          parentId,
          isActive,
        };

        const result =
          mode === "create"
            ? await createCategoryAction(payload)
            : await updateCategoryAction(category!.id, payload);

        if (!result.success) {
          toast.error(result.error);
          return;
        }

        toast.success(
          mode === "create" ? "Category created" : "Category saved",
        );
        router.push(`/admin/categories/${result.data.id}`);
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Unable to save category",
        );
      }
    });
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <Field
        label="Name"
        htmlFor="name"
        required
        error={form.formState.errors.name?.message}
      >
        <Input
          id="name"
          {...form.register("name")}
          aria-invalid={!!form.formState.errors.name}
        />
      </Field>

      <Field
        label="Slug"
        htmlFor="slug"
        description="Leave blank to generate from the name."
        error={form.formState.errors.slug?.message}
      >
        <Input id="slug" {...form.register("slug")} />
      </Field>

      <Field label="Description" htmlFor="description">
        <Textarea
          id="description"
          rows={4}
          {...form.register("description")}
        />
      </Field>

      <div className="flex flex-col gap-2">
        <Label htmlFor="parent">Parent category</Label>
        <Select
          value={parentId ?? "root"}
          onValueChange={(value) =>
            setParentId(value === "root" ? null : value)
          }
        >
          <SelectTrigger id="parent" className="min-h-11 w-full">
            <SelectValue placeholder="No parent (top level)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="root">No parent (top level)</SelectItem>
            {selectableParents.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-xl border border-border px-4 py-3">
        <div>
          <p className="font-medium text-text-primary">Active</p>
          <p className="text-caption text-text-secondary">
            Inactive categories stay hidden from storefront later.
          </p>
        </div>
        <Switch
          checked={isActive}
          onCheckedChange={setIsActive}
          aria-label="Active status"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending
            ? "Saving…"
            : mode === "create"
              ? "Create category"
              : "Save changes"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => router.push("/admin/categories")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
