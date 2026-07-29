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
import { Textarea } from "@/components/ui/textarea";
import {
  createProductAction,
  updateProductAction,
} from "@/features/catalog/api";
import { CategoryPicker } from "@/features/catalog/components/category-picker";
import type {
  CategoryListItem,
  Product,
  ProductStatus,
} from "@/features/catalog/types";

const formSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: z.string().trim().optional(),
  description: z.string().optional(),
  price: z.string().trim().min(1, "Price is required"),
  compareAt: z.string().optional(),
  sku: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

function majorToMinor(value: string): number {
  const normalized = value.replace(/,/g, "").trim();
  const amount = Number.parseFloat(normalized);
  if (Number.isNaN(amount) || amount < 0) {
    throw new Error("Enter a valid price");
  }
  return Math.round(amount * 100);
}

function minorToMajor(amount: number): string {
  return (amount / 100).toFixed(2);
}

type ProductFormProps = {
  mode: "create" | "edit";
  product?: Product;
  categoryOptions?: CategoryListItem[];
};

export function ProductForm({
  mode,
  product,
  categoryOptions = [],
}: ProductFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const defaultVariant =
    product?.variants.find((variant) => variant.isDefault) ??
    product?.variants[0];

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: product?.name ?? "",
      slug: product?.slug ?? "",
      description: product?.description ?? "",
      price: defaultVariant ? minorToMajor(defaultVariant.priceAmount) : "",
      compareAt: defaultVariant?.compareAtAmount
        ? minorToMajor(defaultVariant.compareAtAmount)
        : "",
      sku: defaultVariant?.sku ?? "",
    },
  });

  const [status, setStatus] = useState<ProductStatus>(
    product?.status ?? "DRAFT",
  );
  const [categoryIds, setCategoryIds] = useState<string[]>(
    product?.categoryIds ?? [],
  );

  function onSubmit(values: FormValues) {
    startTransition(async () => {
      try {
        const payload = {
          name: values.name,
          slug: values.slug || undefined,
          description: values.description || null,
          status,
          priceAmount: majorToMinor(values.price),
          compareAtAmount: values.compareAt
            ? majorToMinor(values.compareAt)
            : null,
          sku: values.sku || null,
          categoryIds,
        };

        const result =
          mode === "create"
            ? await createProductAction(payload)
            : await updateProductAction(product!.id, payload);

        if (!result.success) {
          toast.error(result.error);
          return;
        }

        toast.success(mode === "create" ? "Product created" : "Product saved");
        router.push(`/admin/products/${result.data.id}`);
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Unable to save product",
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
        <Input id="name" {...form.register("name")} aria-invalid={!!form.formState.errors.name} />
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
        <Textarea id="description" rows={5} {...form.register("description")} />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          label="Price"
          htmlFor="price"
          required
          description="Major currency units (e.g. 499.00)."
          error={form.formState.errors.price?.message}
        >
          <Input
            id="price"
            inputMode="decimal"
            {...form.register("price")}
            aria-invalid={!!form.formState.errors.price}
          />
        </Field>

        <Field label="Compare-at price" htmlFor="compareAt">
          <Input id="compareAt" inputMode="decimal" {...form.register("compareAt")} />
        </Field>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="SKU" htmlFor="sku">
          <Input id="sku" {...form.register("sku")} />
        </Field>

        <div className="flex flex-col gap-2">
          <Label htmlFor="status">Status</Label>
          <Select
            value={status}
            onValueChange={(value) => {
              if (
                value === "DRAFT" ||
                value === "ACTIVE" ||
                value === "ARCHIVED"
              ) {
                setStatus(value);
              }
            }}
          >
            <SelectTrigger id="status" className="min-h-11 w-full">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DRAFT">Draft</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="ARCHIVED">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-3">
        <Label>Categories</Label>
        <CategoryPicker
          options={categoryOptions}
          value={categoryIds}
          onChange={setCategoryIds}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : mode === "create" ? "Create product" : "Save changes"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
