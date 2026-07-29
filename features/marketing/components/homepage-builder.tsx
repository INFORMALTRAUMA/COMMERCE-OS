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
  createSectionAction,
  deleteSectionAction,
  publishHomepageAction,
  reorderSectionsAction,
} from "@/features/marketing/api";
import { SectionEditor } from "@/features/marketing/components/section-editor";
import { sectionTypeLabel } from "@/features/marketing/services/homepage-defaults";
import type {
  HomepageDraftView,
  HomepageSectionType,
  HomepageSectionView,
} from "@/features/marketing/types";

const SECTION_TYPES: HomepageSectionType[] = [
  "HERO",
  "FEATURED_PRODUCTS",
  "CATEGORIES",
  "PROMO",
  "TESTIMONIALS",
];

type HomepageBuilderProps = {
  initialDraft: HomepageDraftView;
};

function SortableSectionRow({
  section,
  onEdit,
  onDelete,
  pending,
}: {
  section: HomepageSectionView;
  onEdit: () => void;
  onDelete: () => void;
  pending: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: section.id });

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
            <p className="font-medium text-text-primary">
              {sectionTypeLabel(section.type)}
            </p>
            <Badge variant={section.enabled ? "success" : "secondary"}>
              {section.enabled ? "On" : "Off"}
            </Badge>
          </div>
          <p className="mt-1 truncate text-caption text-text-secondary">
            {"headline" in section.content
              ? section.content.headline
              : "title" in section.content
                ? section.content.title
                : section.type}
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
          </Button>
        </div>
      </div>
    </li>
  );
}

export function HomepageBuilder({ initialDraft }: HomepageBuilderProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(initialDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const editing = draft.sections.find((section) => section.id === editingId);

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    const oldIndex = draft.sections.findIndex(
      (section) => section.id === active.id,
    );
    const newIndex = draft.sections.findIndex(
      (section) => section.id === over.id,
    );
    if (oldIndex < 0 || newIndex < 0) {
      return;
    }
    const nextSections = arrayMove(draft.sections, oldIndex, newIndex).map(
      (section, index) => ({ ...section, sortOrder: index }),
    );
    setDraft({ ...draft, sections: nextSections, hasUnpublishedChanges: true });

    startTransition(async () => {
      const result = await reorderSectionsAction({
        orderedIds: nextSections.map((section) => section.id),
      });
      if (!result.success) {
        toast.error(result.error);
        router.refresh();
        return;
      }
      setDraft(result.data);
      toast.success("Sections reordered");
    });
  }

  function addSection(type: HomepageSectionType) {
    startTransition(async () => {
      const result = await createSectionAction({ type });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setDraft(result.data);
      toast.success(`${sectionTypeLabel(type)} added`);
    });
  }

  function removeSection(sectionId: string) {
    startTransition(async () => {
      const result = await deleteSectionAction(sectionId);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setDraft(result.data);
      if (editingId === sectionId) {
        setEditingId(null);
      }
      toast.success("Section removed");
    });
  }

  function publish() {
    startTransition(async () => {
      const result = await publishHomepageAction();
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setDraft(result.data);
      toast.success("Homepage published");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-body text-text-secondary">
            {draft.hasUnpublishedChanges
              ? "You have unpublished draft changes."
              : draft.publishedAt
                ? `Live since ${new Date(draft.publishedAt).toLocaleString()}`
                : "Not published yet — storefront uses a default layout."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" className="min-h-11">
            <Link href="/admin/marketing/preview" target="_blank">
              Preview
            </Link>
          </Button>
          <Button
            type="button"
            className="min-h-11"
            disabled={pending}
            onClick={publish}
          >
            {pending ? "Working…" : "Publish"}
          </Button>
        </div>
      </div>

      <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
        <h2 className="mb-3 text-card-title font-semibold text-text-primary">
          Add section
        </h2>
        <div className="flex flex-wrap gap-2">
          {SECTION_TYPES.map((type) => (
            <Button
              key={type}
              type="button"
              variant="outline"
              className="min-h-11"
              disabled={pending}
              onClick={() => addSection(type)}
            >
              {sectionTypeLabel(type)}
            </Button>
          ))}
        </div>
      </section>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={draft.sections.map((section) => section.id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className="space-y-3">
            {draft.sections.map((section) => (
              <SortableSectionRow
                key={section.id}
                section={section}
                pending={pending}
                onEdit={() => setEditingId(section.id)}
                onDelete={() => removeSection(section.id)}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>

      {editing ? (
        <SectionEditor
          section={editing}
          onClose={() => setEditingId(null)}
          onSaved={(next) => {
            setDraft(next);
            setEditingId(null);
          }}
        />
      ) : null}
    </div>
  );
}
