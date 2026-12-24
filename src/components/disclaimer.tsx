import { ShieldCheck } from "lucide-react";
import { DISCLAIMER } from "@/lib/brand";
import { cn } from "@/lib/utils";

export function Disclaimer({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-start gap-2 text-xs leading-relaxed text-muted-foreground", className)}>
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
      <span>
        <span className="font-semibold text-foreground">Responsible AI: </span>
        {DISCLAIMER}
      </span>
    </p>
  );
}
