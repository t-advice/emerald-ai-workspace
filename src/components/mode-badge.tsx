import { hasApiKey, useSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export function ModeBadge({ mode, className }: { mode?: "live" | "demo"; className?: string }) {
  const settings = useSettings();
  const live = (mode ?? (hasApiKey(settings) ? "live" : "demo")) === "live";
  return (
    <span
      className={cn(
        "eyebrow inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1",
        live ? "border-primary bg-primary text-primary-foreground" : "border-foreground text-foreground",
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", live ? "bg-primary-foreground" : "bg-primary")} />
      {live ? "Live AI" : "Demo mode"}
    </span>
  );
}
