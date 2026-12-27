import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SystemStatusPanel } from "@/features/system/components/SystemOverviewCard";
import { useUiStore } from "@/lib/stores/uiStore";

export function ModalHost() {
  const overlay = useUiStore((state) => state.overlay);
  const closeOverlay = useUiStore((state) => state.closeOverlay);

  const isModalOpen = overlay?.type === "modal";
  const isDrawerOpen = overlay?.type === "drawer";
  const isSystemStatus = overlay?.kind === "system-status";

  return (
    <>
      <Dialog
        open={isModalOpen}
        onOpenChange={(open) => {
          if (!open) closeOverlay();
        }}
      >
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">
              {overlay?.title ?? ""}
            </DialogTitle>
            {overlay?.description ? (
              <DialogDescription>{overlay.description}</DialogDescription>
            ) : null}
          </DialogHeader>
          {overlay?.body ? (
            <p className="text-sm leading-relaxed text-foreground/90">
              {overlay.body}
            </p>
          ) : null}
          <DialogFooter>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={closeOverlay}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet
        open={isDrawerOpen}
        onOpenChange={(open) => {
          if (!open) closeOverlay();
        }}
      >
        <SheetContent side="right" className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="font-display">
              {overlay?.title ?? ""}
            </SheetTitle>
            {overlay?.description ? (
              <SheetDescription>{overlay.description}</SheetDescription>
            ) : null}
          </SheetHeader>

          {isSystemStatus ? (
            <SystemStatusPanel />
          ) : overlay?.body ? (
            <p className="text-sm leading-relaxed text-foreground/90">
              {overlay.body}
            </p>
          ) : null}

          <div className="mt-auto pt-4">
            <Button
              variant="outline"
              className="w-full rounded-full"
              onClick={closeOverlay}
            >
              Close
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
