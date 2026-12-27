import { Menu } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ServiceStatusBadge } from "@/components/ServiceStatusBadge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useUiStore } from "@/lib/stores/uiStore";

export function Navbar({ items }) {
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);
  const openModal = useUiStore((state) => state.openModal);

  const handleSignIn = () => {
    openModal({
      title: "Sign in to SeatCraft",
      description: "Account sign-in is coming soon.",
      body: "You'll be able to sign in to manage your tickets, join group split-pay bookings, and save upcoming event alerts.",
    });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6 lg:gap-8">
          <button
            type="button"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-accent md:hidden"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <a href="#top" aria-label="SeatCraft home">
            <BrandLogo />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {items.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                className={`text-xs font-semibold tracking-[0.12em] uppercase transition-colors hover:text-primary ${
                  idx === 0 ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <ServiceStatusBadge />
          <ThemeToggle />
          <button
            type="button"
            onClick={handleSignIn}
            className="hidden cursor-pointer rounded-full bg-foreground px-5 py-2 text-xs font-bold tracking-[0.08em] text-background uppercase transition-colors hover:bg-primary hover:text-primary-foreground sm:inline-flex"
          >
            Sign In
          </button>
        </div>
      </div>
    </header>
  );
}
