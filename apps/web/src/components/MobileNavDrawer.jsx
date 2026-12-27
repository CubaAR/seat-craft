import { BrandLogo } from "@/components/BrandLogo";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useUiStore } from "@/lib/stores/uiStore";

export function MobileNavDrawer({ items }) {
  const open = useUiStore((state) => state.mobileNavOpen);
  const setOpen = useUiStore((state) => state.setMobileNavOpen);
  const openModal = useUiStore((state) => state.openModal);

  const handleSignIn = () => {
    setOpen(false);
    openModal({
      title: "Sign in to SeatCraft",
      description: "Account sign-in is coming soon.",
      body: "You'll be able to sign in to manage your tickets, join group split-pay bookings, and save upcoming event alerts.",
    });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="left" className="w-72">
        <SheetHeader>
          <SheetTitle className="text-left">
            <BrandLogo />
          </SheetTitle>
          <SheetDescription className="text-left">
            Discover and book live events
          </SheetDescription>
        </SheetHeader>
        <Separator />
        <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
          {items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:bg-accent hover:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={handleSignIn}
            className="w-full cursor-pointer rounded-full bg-foreground px-5 py-2.5 text-xs font-bold tracking-[0.08em] text-background uppercase transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            Sign In
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
