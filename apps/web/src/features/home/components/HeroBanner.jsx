import { ArrowUpRight, ShieldCheck, Sparkles, Users } from "lucide-react";
import { useUiStore } from "@/lib/stores/uiStore";

const EQUALIZER_BARS = [36, 68, 48, 88, 62, 100, 74, 92, 54, 78, 42, 64];

const HIGHLIGHTS = [
  { icon: Sparkles, label: "Instant seat holds" },
  { icon: Users, label: "Group split-pay" },
  { icon: ShieldCheck, label: "Verified QR entry" },
];

export function HeroBanner() {
  const openModal = useUiStore((state) => state.openModal);

  const handleHowItWorks = () => {
    openModal({
      title: "How SeatCraft works",
      description: "Built for high-demand live events without the chaos.",
      body: "Pick your seats in real time, hold them while your group checks out together with split-pay, and receive verified QR tickets ready at the gate.",
    });
  };

  return (
    <section className="editorial-hero-surface relative overflow-hidden rounded-3xl border border-border shadow-[0_20px_50px_-28px_rgba(9,9,11,0.16)] dark:shadow-none">
      {/* Subtle equalizer motif */}
      <div
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-2/5 items-end justify-end gap-2 px-10 pb-0 opacity-15 lg:flex dark:opacity-25"
        aria-hidden="true"
      >
        {EQUALIZER_BARS.map((height, idx) => (
          <span
            key={idx}
            className="w-3 rounded-t-full bg-gradient-to-t from-primary via-primary/70 to-transparent"
            style={{ height: `${height}%` }}
          />
        ))}
      </div>

      <div className="relative flex flex-col gap-8 p-7 sm:p-10 lg:max-w-3xl lg:p-14">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.12em] text-foreground uppercase backdrop-blur-sm">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            Live Ticketing
          </span>
          <span className="inline-flex items-center rounded-full bg-primary px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] text-primary-foreground uppercase shadow-sm shadow-primary/25">
            Editorial Coral
          </span>
        </div>

        <div className="space-y-3">
          <h1 className="font-display text-4xl font-bold leading-[0.98] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Every seat, locked in{" "}
            <span className="text-primary">real time.</span>
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Concerts, stand-up nights, stadium fixtures, and tech summits —
            crafted for fast drops, instant holds, and effortless group
            checkout.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="#events"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-bold tracking-[0.06em] text-primary-foreground uppercase shadow-md shadow-primary/30 transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
          >
            Browse Events
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <button
            type="button"
            onClick={handleHowItWorks}
            className="inline-flex cursor-pointer items-center rounded-full border border-border bg-card/90 px-6 py-3.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
          >
            How It Works
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-5">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/85 px-3 py-1.5 text-xs font-medium text-muted-foreground"
              >
                <Icon className="h-3.5 w-3.5 text-primary" />
                {item.label}
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
