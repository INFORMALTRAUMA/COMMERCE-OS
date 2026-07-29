"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { uploadBrandAssetAction } from "@/features/branding/api";

type BrandAssetFieldProps = {
  label: string;
  description?: string;
  value: string | null;
  onChange: (url: string | null) => void;
};

/**
 * Logo / favicon uploader — STORE media + URL persistence (no hardcoded assets).
 */
export function BrandAssetField({
  label,
  description,
  value,
  onChange,
}: BrandAssetFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [urlDraft, setUrlDraft] = useState(value ?? "");

  function upload(fileList: FileList | null) {
    if (!fileList?.length) return;
    const formData = new FormData();
    formData.set("file", fileList[0]!);
    formData.set("alt", label);

    startTransition(async () => {
      const result = await uploadBrandAssetAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setUrlDraft(result.data.url);
      onChange(result.data.url);
      toast.success(`${label} uploaded`);
    });
  }

  return (
    <Field label={label} description={description}>
      <div className="space-y-3">
        {value ? (
          <div className="relative h-16 w-40 overflow-hidden rounded-[var(--radius)] border border-border bg-surface-muted">
            <Image
              src={value}
              alt={label}
              fill
              className="object-contain p-2"
              unoptimized
            />
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            disabled={pending}
            onClick={() => inputRef.current?.click()}
          >
            {pending ? "Uploading…" : "Upload"}
          </Button>
          {value ? (
            <Button
              type="button"
              variant="ghost"
              className="min-h-11"
              onClick={() => {
                setUrlDraft("");
                onChange(null);
              }}
            >
              Remove
            </Button>
          ) : null}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            upload(event.target.files);
            event.target.value = "";
          }}
        />
        <Input
          value={urlDraft}
          onChange={(event) => setUrlDraft(event.target.value)}
          onBlur={() => onChange(urlDraft.trim() || null)}
          className="min-h-11"
          placeholder="https://… or upload above"
        />
      </div>
    </Field>
  );
}
