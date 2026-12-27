import { MobileNavDrawer } from "@/components/MobileNavDrawer";
import { Navbar } from "@/components/Navbar";

const NAV_ITEMS = [
  { label: "Events", href: "#events" },
  { label: "My Tickets", href: "#my-tickets" },
  { label: "Organizer", href: "#organizer" },
];

export function AppLayout({ children }) {
  return (
    <div
      id="top"
      className="flex min-h-screen flex-col bg-background text-foreground"
    >
      <Navbar items={NAV_ITEMS} />
      <MobileNavDrawer items={NAV_ITEMS} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-8 pb-20 sm:px-6 lg:px-8">
        {children}
      </main>

      <footer className="border-t border-border bg-card/50 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <span className="font-medium text-foreground">
            Seat<span className="text-primary">Craft</span>
          </span>
          <span>Live events, instant seat holds, effortless entry.</span>
        </div>
      </footer>
    </div>
  );
}
