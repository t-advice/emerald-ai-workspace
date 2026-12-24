import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Field, ToolPage } from "@/components/tool-page";
import { Textarea } from "@/components/ui/textarea";
import { useGenerate } from "@/hooks/use-generate";
import { APP_NAME } from "@/lib/brand";
import { demoResearch } from "@/lib/demo";
import { researchPrompt } from "@/lib/prompts";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "Research Assistant — " + APP_NAME },
      { name: "description", content: "Enter a topic, ask a question or paste source text to get a summary with key insights, important points and practical recommendations." },
      { property: "og:title", content: "Research Assistant — " + APP_NAME },
      { property: "og:description", content: "Enter a topic, ask a question or paste source text to get a summary with key insights, important points and practical recommendations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResearchPage,
});

function ResearchPage() {
  const settings = useSettings();
  const gen = useGenerate();
  const [input, setInput] = useState("");

  const submit = () => {
    if (input.trim().length < 3) {
      gen.setError("Enter a topic, a question or some source text to analyse.");
      return;
    }
    const data = { input, tone: settings.defaultTone, length: settings.outputLength };
    void gen.run(settings, researchPrompt(data), () => demoResearch(data));
  };

  return (
    <ToolPage
      eyebrow="Tool 02"
      title="Research Assistant"
      description="Give it a topic, a question or a pasted source. It returns a summary, key insights, important points and practical recommendations."
      gen={gen}
      onSubmit={submit}
      outputLabel="Research summary"
    >
      <Field
        id="researchInput"
        label="Topic, question or source text"
        hint="Pasting the source itself gives the most reliable summary."
      >
        <Textarea
          id="researchInput"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={14}
          placeholder="e.g. What are the trade-offs of a four-day work week? Or paste an article, report or set of notes here."
        />
      </Field>
    </ToolPage>
  );
}
