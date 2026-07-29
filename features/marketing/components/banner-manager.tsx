"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  type DragEndEvent,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  createBannerAction,
  deleteBannerAction,
  publishBannersAction,
  reorderBannersAction,
} from "@/features/marketing/api/banner-actions";
import { BannerEditor } from "@/features/marketing/components/banner-editor";
import {
  defaultBannerCreateInput,
  placementLabel,
} from "@/features/marketing/services/banner-defaults";
import type {
  BannerBoardDraftView,
  BannerView,
} from "@/features/marketing/types";

type BannerManagerProps = {
  initialDraft: BannerBoardDraftView;
};

function scheduleBadge(banner: BannerView): string | null {
  if (banner.startsAt || banner.endsAt) {
    return "Scheduled";
  }
  return null;
}

function SortableBannerRow({
  banner,
  onEdit,
  onDelete,
  pending,
}: {
  banner: BannerView;
  onEdit: () => void;
  onDelete: () => void;
  pending: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: banner.id });

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`rounded-2xl border border-border bg-surface p-4 shadow-sm ${
        isDragging ? "opacity-80 ring-2 ring-primary/30" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          className="mt-1 inline-flex size-11 items-center justify-center rounded-lg border border-border text-text-secondary"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-text-primary">{banner.name}</p>
            <Badge variant={banner.enabled ? "success" : "secondary"}>
              {banner.enabled ? "On" : "Off"}
            </Badge>
            {scheduleBadge(banner) ? (
              <Badge variant="secondary">{scheduleBadge(banner)}</Badge>
            ) : null}
            <Badge variant="outline">{placementLabel(banner.placement)}</Badge>
          </div>
          <p className="mt-1 truncate text-caption text-text-secondary">
            {banner.headline ?? banner.desktopImageUrl}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11"
            onClick={onEdit}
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
            onClick={onDelete}
            disabled={pending}
          >
            <Trash2 className="size-4" />
            Delete
          </Button>
        </div>
      </div>
    </li>
  );
}

export function BannerManager({ initialDraft }: BannerManagerProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(initialDraft);
  const [editing, setEditing] = useState<BannerView | null>(null);
  const [pending, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = draft.banners.findIndex(
      (banner) => banner.id === active.id,
    );
    const newIndex = draft.banners.findIndex((banner) => banner.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const nextBanners = arrayMove(draft.banners, oldIndex, newIndex);
    setDraft({ ...draft, banners: nextBanners, hasUnpublishedChanges: true });

    startTransition(async () => {
      const result = await reorderBannersAction({
        orderedIds: nextBanners.map((banner) => banner.id),
      });
      if (!result.success) {
        toast.error(result.error);
        router.refresh();
        return;
      }
      setDraft(result.data);
    });
  }

  function createBanner() {
    startTransition(async () => {
      const result = await createBannerAction(defaultBannerCreateInput());
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setDraft(result.data);
      const created = result.data.banners[result.data.banners.length - 1];
      if (created) setEditing(created);
      toast.success("Banner created");
    });
  }

  function removeBanner(bannerId: string) {
    startTransition(async () => {
      const result = await deleteBannerAction(bannerId);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setDraft(result.data);
      toast.success("Banner deleted");
    });
  }

  function publish() {
    startTransition(async () => {
      const result = await publishBannersAction();
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setDraft(result.data);
      toast.success("Banners published");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {draft.hasUnpublishedChanges ? (
          <Badge variant="warning">Unpublished changes</Badge>
        ) : (
          <Badge variant="success">Published</Badge>
        )}
        {draft.publishedAt ? (
          <span className="text-caption text-text-secondary">
            Last published {new Date(draft.publishedAt).toLocaleString()}
          </span>
        ) : (
          <span className="text-caption text-text-secondary">Never published</span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          className="min-h-11"
          onClick={createBanner}
          disabled={pending}
        >
          Create banner
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/admin/marketing/banners/preview" target="_blank">
            Preview
          </Link>
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="min-h-11"
          onClick={publish}
          disabled={pending || !draft.hasUnpublishedChanges}
        >
          Publish
        </Button>
      </div>

      {draft.banners.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-body text-text-secondary">
          No banners yet. Create one to schedule promos with CTAs.
        </p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={onDragEnd}
        >
          <SortableContext
            items={draft.banners.map((banner) => banner.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="space-y-3">
              {draft.banners.map((banner) => (
                <SortableBannerRow
                  key={banner.id}
                  banner={banner}
                  pending={pending}
                  onEdit={() => setEditing(banner)}
                  onDelete={() => removeBanner(banner.id)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      {editing ? (
        <BannerEditor
          banner={editing}
          onClose={() => setEditing(null)}
          onSaved={(next) => {
            setDraft(next);
            setEditing(null);
          }}
        />
      ) : null}
    </div>
  );
}
