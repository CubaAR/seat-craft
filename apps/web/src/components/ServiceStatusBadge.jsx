import { useReadiness } from "@/features/system/hooks/useSystemStatus";
import { useUiStore } from "@/lib/stores/uiStore";

const STATUS_CONFIG = {
  loading: {
    label: "Checking system status",
    dotClass: "bg-zinc-400 animate-pulse",
    pingClass: null,
  },
  ready: {
    label: "System online",
    dotClass: "bg-emerald-500",
    pingClass: "bg-emerald-400",
  },
  degraded: {
    label: "System degraded",
    dotClass: "bg-amber-500",
    pingClass: "bg-amber-400",
  },
  offline: {
    label: "API offline",
    dotClass: "bg-destructive",
    pingClass: null,
  },
};

export function ServiceStatusBadge() {
  const { data, isLoading, isError } = useReadiness();
  const openDrawer = useUiStore((state) => state.openDrawer);

  const stateKey = isLoading
    ? "loading"
    : isError
      ? "offline"
      : data?.status === "ready"
        ? "ready"
        : "degraded";

  const status = STATUS_CONFIG[stateKey];

  const handleOpenStatus = () => {
    openDrawer({
      kind: "system-status",
      title: "System Status",
      description: "Live connectivity checks for API, MongoDB, and Redis.",
    });
  };

  return (
    <button
      type="button"
      onClick={handleOpenStatus}
      aria-label={`${status.label}. View details`}
      title={`${status.label} — click for details`}
      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="relative flex h-2.5 w-2.5">
        {status.pingClass ? (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${status.pingClass}`}
          />
        ) : null}
        <span
          className={`relative inline-flex h-2.5 w-2.5 rounded-full ${status.dotClass}`}
        />
      </span>
    </button>
  );
}
