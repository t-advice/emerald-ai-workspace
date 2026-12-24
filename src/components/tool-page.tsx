import type { FormEvent, ReactNode } from "react";
import { AlertTriangle, Check, Copy, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Disclaimer } from "@/components/disclaimer";
import { ModeBadge } from "@/components/mode-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { GenerateState } from "@/hooks/use-generate";

export function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function SelectField<T extends string>({
  id,
  label,
  value,
  options,
  labels,
  onChange,
}: {
  id: string;
  label: string;
  value: T;
  options: readonly T[];
  labels?: Record<T, string>;
  onChange: (value: T) => void;
}) {
  return (
    <Field id={id} label={label}>
      <Select value={value} onValueChange={(v) => onChange(v as T)}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {labels ? labels[option] : option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

export function ToolPage({
  eyebrow,
  title,
  description,
  gen,
  onSubmit,
  outputLabel,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  gen: GenerateState;
  onSubmit: () => void;
  outputLabel: string;
  children: ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!gen.loading) onSubmit();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(gen.output);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy automatically. Select the text and copy it manually.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="mb-8 max-w-2xl">
        <p className="eyebrow text-primary">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold md:text-4xl">{title}</h1>
        <p className="mt-3 text-muted-foreground">{description}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={submit} className="space-y-5 rounded-xl border bg-card p-5 md:p-6" noValidate>
          {children}
          {gen.error ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-surface bg-surface p-3 text-sm text-surface-foreground"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>{gen.error}</span>
            </div>
          ) : null}
          <Button type="submit" size="lg" disabled={gen.loading} className="w-full font-semibold">
            {gen.loading ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
            {gen.loading ? "Generating…" : "Generate"}
          </Button>
        </form>

        <section className="flex flex-col rounded-xl border bg-card p-5 md:p-6" aria-label={outputLabel}>
          <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-semibold">{outputLabel}</h2>
              {gen.mode ? <ModeBadge mode={gen.mode} /> : null}
            </div>
            <Button type="button" variant="outline" size="sm" onClick={copy} disabled={!gen.output || gen.loading}>
              {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>

          {gen.loading ? (
            <div className="min-h-[360px] space-y-3 rounded-md border p-4" aria-live="polite" aria-busy="true">
              <span className="sr-only">Generating your draft</span>
              {["w-2/3", "w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-1/2"].map((w, i) => (
                <Skeleton key={i} className={`h-4 ${w}`} />
              ))}
            </div>
          ) : gen.output ? (
            <Textarea
              aria-label={`${outputLabel} (editable)`}
              value={gen.output}
              onChange={(e) => gen.setOutput(e.target.value)}
              className="min-h-[360px] flex-1 resize-y border-surface bg-surface font-mono text-sm leading-relaxed text-surface-foreground"
            />
          ) : (
            <div className="flex min-h-[360px] flex-1 flex-col items-center justify-center rounded-md border border-dashed p-6 text-center">
              <Sparkles className="h-6 w-6 text-primary" aria-hidden />
              <p className="mt-3 text-sm text-muted-foreground">
                Your draft will appear here. You can edit it freely before copying.
              </p>
            </div>
          )}

          {gen.mode === "demo" && !gen.loading ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Demo mode builds this draft from your own input without an AI model. Add an API key in Settings for
              full AI responses.
            </p>
          ) : null}
          <Disclaimer className="mt-4 border-t pt-4" />
        </section>
      </div>
    </div>
  );
}
