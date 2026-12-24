import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, FileText, Mail, Search, ShieldCheck } from "lucide-react";
import { ModeBadge } from "@/components/mode-badge";
import { Button } from "@/components/ui/button";
import { APP_NAME, DISCLAIMER } from "@/lib/brand";
import { hasApiKey, useSettings } from "@/lib/settings";

const title = `${APP_NAME} — AI tools for email, research and meeting notes`;
const description =
  "Draft polished emails, summarise research and condense meeting notes with three focused AI tools that run in your browser.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const tools = [
  {
    to: "/email",
    icon: Mail,
    name: "Email Generator",
    text: "Turn a recipient, a purpose and a few key points into a polished draft with a subject line.",
  },
  {
    to: "/research",
    icon: Search,
    name: "Research Assistant",
    text: "Paste a source or ask a question and get a summary, key insights and practical recommendations.",
  },
  {
    to: "/meeting-notes",
    icon: FileText,
    name: "Meeting Notes Condenser",
    text: "Convert raw notes or transcripts into an executive summary, action items or decisions.",
  },
] as const;

function Index() {
  const settings = useSettings();
  const live = hasApiKey(settings);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-12">
      <section className="max-w-3xl">
        <p className="eyebrow text-primary">Dashboard</p>
        <h1 className="mt-3 text-4xl font-bold leading-tight md:text-6xl">
          Less busywork. <span className="text-primary">Sharper words.</span>
        </h1>
        <p className="mt-5 text-lg text-muted-foreground">
          {APP_NAME} is a small set of AI tools for the writing that fills a working day: emails, research
          summaries and meeting notes. Everything runs in your browser, every draft stays editable, and nothing
          is saved to a server.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <ModeBadge />
          <p className="text-sm text-muted-foreground">
            {live
              ? "Your API key is active, so drafts come from a live AI model."
              : "No API key yet: drafts are assembled from your input without an AI model."}
          </p>
          {live ? null : (
            <Button asChild variant="outline" size="sm">
              <Link to="/settings">Add an API key</Link>
            </Button>
          )}
        </div>
      </section>

      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="eyebrow mb-4 text-muted-foreground">
          Quick launch
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {tools.map((tool, index) => (
            <Link
              key={tool.to}
              to={tool.to}
              className="group flex flex-col rounded-xl border bg-card p-6 transition-all hover:border-primary hover:shadow-glow focus-visible:border-primary focus-visible:outline-hidden focus-visible:shadow-glow"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <tool.icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="eyebrow text-muted-foreground">0{index + 1}</span>
              </div>
              <h3 className="mt-6 text-xl font-semibold">{tool.name}</h3>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{tool.text}</p>
              <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                Open tool
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-xl bg-surface p-6 text-surface-foreground md:p-8" aria-labelledby="rai-heading">
        <div className="flex items-start gap-4">
          <ShieldCheck className="mt-1 h-6 w-6 shrink-0" aria-hidden />
          <div>
            <h2 id="rai-heading" className="text-xl font-semibold">
              Responsible AI
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed">{DISCLAIMER}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
