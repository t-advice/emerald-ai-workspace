import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Field, SelectField, ToolPage } from "@/components/tool-page";
import { Textarea } from "@/components/ui/textarea";
import { useGenerate } from "@/hooks/use-generate";
import { APP_NAME } from "@/lib/brand";
import { demoMeeting } from "@/lib/demo";
import { MEETING_FORMATS, type MeetingFormat, meetingPrompt } from "@/lib/prompts";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/meeting-notes")({
  head: () => ({
    meta: [
      { title: "Meeting Notes Condenser — " + APP_NAME },
      { name: "description", content: "Paste raw meeting notes or a transcript and get a structured executive summary, action items or decisions." },
      { property: "og:title", content: "Meeting Notes Condenser — " + APP_NAME },
      { property: "og:description", content: "Paste raw meeting notes or a transcript and get a structured executive summary, action items or decisions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MeetingNotesPage,
});

function MeetingNotesPage() {
  const settings = useSettings();
  const gen = useGenerate();
  const [notes, setNotes] = useState("");
  const [format, setFormat] = useState<MeetingFormat>("Executive Summary");

  const submit = () => {
    if (notes.trim().length < 20) {
      gen.setError("Paste your meeting notes or transcript first (at least a sentence or two).");
      return;
    }
    const data = { notes, format, tone: settings.defaultTone, length: settings.outputLength };
    void gen.run(settings, meetingPrompt(data), () => demoMeeting(data));
  };

  return (
    <ToolPage
      eyebrow="Tool 03"
      title="Meeting Notes Condenser"
      description="Paste messy notes or a transcript, choose what you need, and get structured notes you can edit and share."
      gen={gen}
      onSubmit={submit}
      outputLabel="Condensed notes"
    >
      <Field id="notes" label="Raw meeting notes or transcript">
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={12}
          placeholder={"We reviewed the Q3 budget.\nTeam agreed to go with vendor B.\nSam will send the contract by Friday."}
        />
      </Field>
      <SelectField id="format" label="Output format" value={format} options={MEETING_FORMATS} onChange={setFormat} />
    </ToolPage>
  );
}
