import { Bell, CalendarClock, Ticket } from "lucide-react";
import { toast } from "sonner";

const CATEGORIES = ["All", "Concerts", "Stand-up", "Sports", "Tech"];

export function EventsEmptyState({ activeCategory, onSelectCategory }) {
  const handleNotify = () => {
    const scope =
      activeCategory === "All" ? "all upcoming events" : `${activeCategory}`;
    toast.success(`You're on the list for ${scope} drops`);
  };

  return (
    <section id="events" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
            On Sale Soon
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Upcoming Live Events
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter events by category"
          className="flex flex-wrap gap-2"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold tracking-[0.06em] uppercase transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30"
                    : "border border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center sm:py-20">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Ticket className="h-7 w-7 -rotate-12" />
        </span>

        <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          {activeCategory === "All"
            ? "No live events announced yet"
            : `No ${activeCategory.toLowerCase()} events announced yet`}
        </h3>

        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          The stage is ready. As soon as new drops go live, you&apos;ll be able
          to browse venues, pick seats on the live map, and book in seconds.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleNotify}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-bold tracking-[0.08em] text-primary-foreground uppercase shadow-sm shadow-primary/25 transition-colors hover:bg-primary-hover"
          >
            <Bell className="h-3.5 w-3.5" />
            Notify Me
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2.5 text-xs font-medium text-muted-foreground">
            <CalendarClock className="h-3.5 w-3.5 text-primary" />
            Drops open soon
          </span>
        </div>
      </div>
    </section>
  );
}
