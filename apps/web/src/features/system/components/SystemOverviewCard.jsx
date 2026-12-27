import { Activity, Database, RefreshCw, Server } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useHealth,
  useReadiness,
} from "@/features/system/hooks/useSystemStatus";

function StatusRow({ label, icon, status, detail }) {
  const Icon = icon;
  const variant =
    status === "up"
      ? "success"
      : status === "down" || status === "error"
        ? "destructive"
        : "secondary";

  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border bg-background p-3.5">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium">{label}</p>
          <p className="mt-0.5 break-words text-xs text-muted-foreground">
            {detail}
          </p>
        </div>
      </div>
      <Badge variant={variant} className="shrink-0 uppercase">
        {status}
      </Badge>
    </div>
  );
}

export function SystemStatusPanel() {
  const health = useHealth();
  const ready = useReadiness();
  const isFetching = health.isFetching || ready.isFetching;

  const handleRefresh = async () => {
    const [healthRes, readyRes] = await Promise.all([
      health.refetch(),
      ready.refetch(),
    ]);

    if (healthRes.isError || readyRes.isError) {
      toast.error("Unable to reach one or more services");
      return;
    }

    toast.success("Service status refreshed");
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
          Live Checks
        </p>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={() => void handleRefresh()}
          disabled={isFetching}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      <StatusRow
        label="API Server"
        icon={Activity}
        status={health.isLoading ? "loading" : health.isError ? "error" : "up"}
        detail={
          health.data
            ? `Uptime: ${health.data.uptimeSeconds}s`
            : health.isError
              ? "Cannot reach API at configured endpoint"
              : "Checking liveness endpoint…"
        }
      />

      <StatusRow
        label="MongoDB (Replica Set)"
        icon={Database}
        status={
          ready.isLoading
            ? "loading"
            : ready.isError
              ? "error"
              : ready.data?.checks.mongodb.status === "up"
                ? "up"
                : "down"
        }
        detail={
          ready.data?.checks.mongodb.status === "up"
            ? `Connected (${ready.data.checks.mongodb.latencyMs ?? 0} ms ping)`
            : (ready.data?.checks.mongodb.error ??
              (ready.isError
                ? "Unavailable while API is offline"
                : "Checking MongoDB connectivity…"))
        }
      />

      <StatusRow
        label="Redis"
        icon={Server}
        status={
          ready.isLoading
            ? "loading"
            : ready.isError
              ? "error"
              : ready.data?.checks.redis.status === "up"
                ? "up"
                : "down"
        }
        detail={
          ready.data?.checks.redis.status === "up"
            ? `Connected (${ready.data.checks.redis.latencyMs ?? 0} ms ping)`
            : (ready.data?.checks.redis.error ??
              (ready.isError
                ? "Unavailable while API is offline"
                : "Checking Redis connectivity…"))
        }
      />
    </div>
  );
}

export function SystemOverviewCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>System Status</CardTitle>
        <CardDescription>
          Live checks against <code>/api/v1/health</code> and{" "}
          <code>/api/v1/ready</code>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SystemStatusPanel />
      </CardContent>
    </Card>
  );
}
