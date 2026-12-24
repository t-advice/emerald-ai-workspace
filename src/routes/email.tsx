import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Field, SelectField, ToolPage } from "@/components/tool-page";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useGenerate } from "@/hooks/use-generate";
import { APP_NAME } from "@/lib/brand";
import { demoEmail } from "@/lib/demo";
import { emailPrompt } from "@/lib/prompts";
import { TONES, type Tone, useSettings } from "@/lib/settings";

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Email Generator — " + APP_NAME },
      { name: "description", content: "Turn a recipient, a purpose and a few key points into a polished, editable email draft with a subject line." },
      { property: "og:title", content: "Email Generator — " + APP_NAME },
      { property: "og:description", content: "Turn a recipient, a purpose and a few key points into a polished, editable email draft with a subject line." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EmailPage,
});

function EmailPage() {
  const settings = useSettings();
  const gen = useGenerate();
  const [recipient, setRecipient] = useState("");
  const [purpose, setPurpose] = useState("");
  const [keyPoints, setKeyPoints] = useState("");
  const [tone, setTone] = useState<Tone | null>(null);
  const activeTone = tone ?? settings.defaultTone;

  const submit = () => {
    if (!recipient.trim() || !purpose.trim()) {
      gen.setError("Add a recipient and a purpose so there is something to write about.");
      return;
    }
    const input = { recipient, purpose, keyPoints, tone: activeTone, length: settings.outputLength };
    void gen.run(settings, emailPrompt(input), () => demoEmail(input));
  };

  return (
    <ToolPage
      eyebrow="Tool 01"
      title="Email Generator"
      description="Tell it who you're writing to and what needs saying. You get a draft with a subject line that you can edit before sending."
      gen={gen}
      onSubmit={submit}
      outputLabel="Email draft"
    >
      <Field id="recipient" label="Recipient">
        <Input id="recipient" value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="e.g. Priya, the finance team" maxLength={120} />
      </Field>
      <Field id="purpose" label="Purpose / topic">
        <Input id="purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. moving the product launch date" maxLength={200} />
      </Field>
      <Field id="keyPoints" label="Key points" hint="One point per line works best.">
        <Textarea id="keyPoints" value={keyPoints} onChange={(e) => setKeyPoints(e.target.value)} rows={5} placeholder={"QA needs one more week\nNew date is 14 March\nMarketing plan stays the same"} />
      </Field>
      <SelectField id="tone" label="Tone" value={activeTone} options={TONES} onChange={setTone} />
    </ToolPage>
  );
}
