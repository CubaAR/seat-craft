import { Ticket } from "lucide-react";
import { webEnv } from "@/lib/env";

export function BrandLogo() {
  const appName = webEnv.VITE_APP_NAME;
  const isSeatCraft = appName === "SeatCraft";

  return (
    <span className="group inline-flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm shadow-primary/30 transition-transform group-hover:scale-105 dark:shadow-[0_0_20px_rgba(255,59,92,0.4)]">
        <Ticket className="h-4 w-4 -rotate-12" />
      </span>
      <span className="font-display text-lg font-bold tracking-tight uppercase">
        {isSeatCraft ? (
          <>
            Seat<span className="text-primary">Craft</span>
          </>
        ) : (
          appName
        )}
      </span>
    </span>
  );
}
