"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ChromeIconButton } from "@/features/navigation/components/chrome-icon-button";
import { OPEN_SEARCH_EVENT } from "@/features/search/lib/open-search";
import { SearchPanel } from "@/features/search/components/search-panel";
import { cn } from "@/lib/utils";

function useIsMobile(breakpointPx = 767): boolean {
  const subscribe = React.useCallback(
    (onStoreChange: () => void) => {
      const media = window.matchMedia(`(max-width: ${breakpointPx}px)`);
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    [breakpointPx],
  );

  const getSnapshot = React.useCallback(() => {
    return window.matchMedia(`(max-width: ${breakpointPx}px)`).matches;
  }, [breakpointPx]);

  const getServerSnapshot = React.useCallback(() => false, []);

  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest("[contenteditable='true']"));
}

/**
 * Storefront search — header icon + Apple-style Spotlight.
 *
 * Open with `/`, ⌘K, or the Shop by Need control in the trust strip.
 */
export function StorefrontSearch() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const isMobile = useIsMobile();

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
        return;
      }

      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (isTypingTarget(event.target)) return;
      event.preventDefault();
      setOpen(true);
    }

    function onOpenSearch() {
      setOpen(true);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpenSearch);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpenSearch);
    };
  }, []);

  function handleCommitted(query: string) {
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  return (
    <>
      <ChromeIconButton
        label="Search products"
        icon={Search}
        active={open}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      />

      {isMobile ? (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="top"
            className="h-[100dvh] max-h-[100dvh] w-full max-w-none rounded-none border-0 p-4 pt-14"
            showCloseButton
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Search the store</SheetTitle>
              <SheetDescription>
                Shop by need, products, or recent searches. Press / to open.
              </SheetDescription>
            </SheetHeader>
            <SearchPanel
              autoFocus
              variant="spotlight"
              className="h-full"
              onClose={() => setOpen(false)}
              onSearchCommitted={handleCommitted}
            />
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent
            showCloseButton={false}
            className={cn(
              "top-[14%] translate-y-0 gap-0 overflow-hidden border border-border/60 bg-background/95 p-0 shadow-(--elev-drawer) backdrop-blur-xl sm:max-w-xl",
              "rounded-xl",
            )}
          >
            <DialogTitle className="sr-only">Search the store</DialogTitle>
            <DialogDescription className="sr-only">
              Shop by need or search products. Press / or ⌘K to open.
            </DialogDescription>
            <SearchPanel
              autoFocus
              variant="spotlight"
              onClose={() => setOpen(false)}
              onSearchCommitted={handleCommitted}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
