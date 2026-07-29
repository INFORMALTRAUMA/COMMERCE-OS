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
  createNavItemAction,
  deleteNavItemAction,
  publishNavAction,
  reorderNavItemsAction,
} from "@/features/navigation/api";
import { NavItemEditor } from "@/features/navigation/components/nav-item-editor";
import { placementLabel } from "@/features/navigation/services/navigation-defaults";
import type {
  NavigationItemView,
  NavigationMenuDraftView,
  NavigationPlacement,
} from "@/features/navigation/types";

type NavigationManagerProps = {
  initialDrafts: NavigationMenuDraftView[];
};

function SortableRow({
  item,
  depth,
  onEdit,
  onDelete,
  pending,
}: {
  item: NavigationItemView;
  depth: number;
  onEdit: () => void;
  onDelete: () => void;
  pending: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        marginLeft: depth * 16,
      }}
      className={`border-border bg-surface rounded-2xl border p-3 shadow-sm ${
        isDragging ? "ring-primary/30 opacity-80 ring-2" : ""
      }`}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          className="border-border text-text-secondary mt-0.5 inline-flex size-11 items-center justify-center rounded-lg border"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-text-primary font-medium">{item.label}</p>
            <Badge variant={item.visible ? "success" : "secondary"}>
              {item.visible ? "Visible" : "Hidden"}
            </Badge>
            {item.children.length > 0 ? (
              <Badge variant="outline">{item.children.length} nested</Badge>
            ) : null}
          </div>
          <p className="text-caption text-text-secondary mt-1 truncate">
            {item.href}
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

function MenuPanel({
  draft,
  onChange,
}: {
  draft: NavigationMenuDraftView;
  onChange: (next: NavigationMenuDraftView) => void;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<NavigationItemView | null>(null);
  const [pending, startTransition] = useTransition();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function onDragEnd(event: DragEndEvent, parentId: string | null) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const siblings =
      parentId == null
        ? draft.items
        : (draft.items.find((item) => item.id === parentId)?.children ?? []);
    const oldIndex = siblings.findIndex((item) => item.id === active.id);
    const newIndex = siblings.findIndex((item) => item.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const nextSiblings = arrayMove(siblings, oldIndex, newIndex);
    // Optimistic local reorder for top-level only display; server is source of truth
    startTransition(async () => {
      const result = await reorderNavItemsAction({
        placement: draft.placement,
        parentId,
        orderedIds: nextSiblings.map((item) => item.id),
      });
      if (!result.success) {
        toast.error(result.error);
        router.refresh();
        return;
      }
      onChange(result.data);
    });
  }

  function addItem(parentId?: string | null) {
    startTransition(async () => {
      const result = await createNavItemAction({
        placement: draft.placement,
        label: parentId ? "Nested link" : "New link",
        href: "/",
        parentId: parentId ?? null,
        visible: true,
        iconKey: draft.placement === "MOBILE" ? "store" : null,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      onChange(result.data);
      toast.success("Link added");
    });
  }

  function removeItem(itemId: string) {
    startTransition(async () => {
      const result = await deleteNavItemAction(itemId);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      onChange(result.data);
      toast.success("Link deleted");
    });
  }

  function publish() {
    startTransition(async () => {
      const result = await publishNavAction({ placement: draft.placement });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      onChange(result.data);
      toast.success(`${placementLabel(draft.placement)} navigation published`);
    });
  }

  return (
    <div className="space-y-4">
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
          <span className="text-caption text-text-secondary">
            Never published — live site uses defaults
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          className="min-h-11"
          onClick={() => addItem(null)}
          disabled={pending}
        >
          Add link
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <Link
            href={`/admin/navigation/preview?placement=${draft.placement}`}
            target="_blank"
          >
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

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={(event) => onDragEnd(event, null)}
      >
        <SortableContext
          items={draft.items.map((item) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className="space-y-3">
            {draft.items.map((item) => (
              <div key={item.id} className="space-y-2">
                <SortableRow
                  item={item}
                  depth={0}
                  pending={pending}
                  onEdit={() => setEditing(item)}
                  onDelete={() => removeItem(item.id)}
                />
                {item.children.length > 0 ? (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={(event) => onDragEnd(event, item.id)}
                  >
                    <SortableContext
                      items={item.children.map((child) => child.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <ul className="space-y-2">
                        {item.children.map((child) => (
                          <SortableRow
                            key={child.id}
                            item={child}
                            depth={1}
                            pending={pending}
                            onEdit={() => setEditing(child)}
                            onDelete={() => removeItem(child.id)}
                          />
                        ))}
                      </ul>
                    </SortableContext>
                  </DndContext>
                ) : null}
                {draft.placement !== "MOBILE" && !item.parentId ? (
                  <div className="pl-4">
                    <Button
                      type="button"
                      variant="ghost"
                      className="min-h-11"
                      disabled={pending}
                      onClick={() => addItem(item.id)}
                    >
                      Add nested link under {item.label}
                    </Button>
                  </div>
                ) : null}
              </div>
            ))}
          </ul>
        </SortableContext>
      </DndContext>

      {editing ? (
        <NavItemEditor
          placement={draft.placement}
          item={editing}
          topLevelItems={draft.items}
          onClose={() => setEditing(null)}
          onSaved={(next) => {
            onChange(next);
            setEditing(null);
          }}
        />
      ) : null}
    </div>
  );
}

export function NavigationManager({ initialDrafts }: NavigationManagerProps) {
  const [drafts, setDrafts] = useState(initialDrafts);
  const [tab, setTab] = useState<NavigationPlacement>("HEADER");
  const active = drafts.find((draft) => draft.placement === tab) ?? drafts[0];

  function replaceDraft(next: NavigationMenuDraftView) {
    setDrafts((current) =>
      current.map((draft) =>
        draft.placement === next.placement ? next : draft,
      ),
    );
  }

  if (!active) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(["HEADER", "FOOTER", "MOBILE"] as NavigationPlacement[]).map(
          (placement) => (
            <Button
              key={placement}
              type="button"
              variant={tab === placement ? "default" : "outline"}
              className="min-h-11"
              onClick={() => setTab(placement)}
            >
              {placementLabel(placement)}
            </Button>
          ),
        )}
      </div>
      <MenuPanel draft={active} onChange={replaceDraft} />
    </div>
  );
}
