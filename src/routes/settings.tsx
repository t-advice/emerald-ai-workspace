import { createFileRoute } from "@tanstack/react-router";
import { Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ModeBadge } from "@/components/mode-badge";
import { Field, SelectField } from "@/components/tool-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { APP_NAME } from "@/lib/brand";
import {
  DEFAULT_MODELS,
  LENGTH_LABELS,
  LENGTHS,
  PROVIDER_LABELS,
  PROVIDERS,
  TONES,
  updateSettings,
  useSettings,
} from "@/lib/settings";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — " + APP_NAME },
      { name: "description", content: "Choose your default tone and output length, and optionally add your own AI key. Preferences stay in your browser." },
      { property: "og:title", content: "Settings — " + APP_NAME },
      { property: "og:description", content: "Choose your default tone and output length, and optionally add your own AI key. Preferences stay in your browser." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const settings = useSettings();
  const [showKey, setShowKey] = useState(false);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-8">
        <p className="eyebrow text-primary">Preferences</p>
        <h1 className="mt-2 text-3xl font-semibold md:text-4xl">Settings</h1>
        <p className="mt-3 text-muted-foreground">Changes apply straight away to all three tools.</p>
      </header>

      <div className="space-y-6">
        <section className="space-y-5 rounded-xl border bg-card p-5 md:p-6" aria-labelledby="writing-heading">
          <h2 id="writing-heading" className="text-lg font-semibold">
            Writing defaults
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField
              id="defaultTone"
              label="Default tone"
              value={settings.defaultTone}
              options={TONES}
              onChange={(defaultTone) => updateSettings({ defaultTone })}
            />
            <SelectField
              id="outputLength"
              label="Output length"
              value={settings.outputLength}
              options={LENGTHS}
              labels={LENGTH_LABELS}
              onChange={(outputLength) => updateSettings({ outputLength })}
            />
          </div>
        </section>

        <section className="space-y-5 rounded-xl border bg-card p-5 md:p-6" aria-labelledby="ai-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="ai-heading" className="text-lg font-semibold">
              AI connection (optional)
            </h2>
            <ModeBadge />
          </div>
          <p className="text-sm text-muted-foreground">
            Without a key, the tools run in demo mode and assemble drafts from your own input. Add your own key to
            get full AI responses.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField
              id="provider"
              label="AI service"
              value={settings.provider}
              options={PROVIDERS}
              labels={PROVIDER_LABELS}
              onChange={(provider) => updateSettings({ provider, model: "" })}
            />
            <Field id="model" label="Model" hint={`Leave empty to use ${DEFAULT_MODELS[settings.provider]}.`}>
              <Input
                id="model"
                value={settings.model}
                onChange={(e) => updateSettings({ model: e.target.value })}
                placeholder={DEFAULT_MODELS[settings.provider]}
                autoComplete="off"
              />
            </Field>
          </div>
          <Field id="apiKey" label={`${PROVIDER_LABELS[settings.provider]} API key`}>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
              <Input
                id="apiKey"
                type={showKey ? "text" : "password"}
                value={settings.apiKey}
                onChange={(e) => updateSettings({ apiKey: e.target.value })}
                placeholder="Paste your key"
                autoComplete="off"
                spellCheck={false}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setShowKey((v) => !v)}
                aria-label={showKey ? "Hide API key" : "Show API key"}
              >
                {showKey ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
              </Button>
            </div>
          </Field>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-md border p-4">
            <div className="min-w-0">
              <Label htmlFor="rememberKey">Remember key on this device</Label>
              <p className="mt-1 text-xs text-muted-foreground">
                Off: the key is forgotten when you close or reload the page. On: it is kept in this browser's
                storage.
              </p>
            </div>
            <Switch
              id="rememberKey"
              checked={settings.rememberKey}
              onCheckedChange={(rememberKey) => updateSettings({ rememberKey })}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={!settings.apiKey}
            onClick={() => {
              updateSettings({ apiKey: "" });
              toast.success("API key removed");
            }}
          >
            Remove key
          </Button>
        </section>

        <section className="flex items-start gap-4 rounded-xl bg-surface p-5 text-surface-foreground md:p-6">
          <Lock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <div className="text-sm leading-relaxed">
            <h2 className="text-base font-semibold">No data is saved to a server</h2>
            <p className="mt-1">
              {APP_NAME} has no accounts and no database. Your preferences live only in this browser, and your
              drafts disappear when you leave the page. If you add an API key, the text you enter is sent directly
              from your browser to the AI service you chose, and nowhere else.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
