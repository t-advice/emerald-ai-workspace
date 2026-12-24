import type { OutputLength, Tone } from "./settings";

export interface Prompt {
  system: string;
  user: string;
}

export const MEETING_FORMATS = ["Executive Summary", "Action Items", "Decisions"] as const;
export type MeetingFormat = (typeof MEETING_FORMATS)[number];

const LENGTH_GUIDE: Record<OutputLength, string> = {
  short: "Keep it brief: roughly 80-120 words.",
  medium: "Aim for a balanced length: roughly 150-250 words.",
  long: "Be thorough: roughly 300-450 words.",
};

const BASE =
  "Write in plain text without Markdown symbols such as ** or #. Use simple dashes for bullet lists. Never invent facts, names, dates or figures that the user did not provide; if something is missing, use a bracketed placeholder like [date].";

export interface EmailInput {
  recipient: string;
  purpose: string;
  keyPoints: string;
  tone: Tone;
  length: OutputLength;
}

export function emailPrompt(i: EmailInput): Prompt {
  return {
    system: `You are an expert business communicator who drafts clear, polished emails. ${BASE}`,
    user: [
      "Draft an email using the details below.",
      `Recipient: ${i.recipient}`,
      `Purpose / topic: ${i.purpose}`,
      `Key points to cover:\n${i.keyPoints || "(none given - keep the email focused on the purpose)"}`,
      `Tone: ${i.tone}`,
      LENGTH_GUIDE[i.length],
      'Format: the first line must be "Subject: <subject line>", then a blank line, then the email body with a greeting, well-organised paragraphs, a clear call to action and a sign-off ending in "[Your name]".',
    ].join("\n\n"),
  };
}

export interface ResearchInput {
  input: string;
  tone: Tone;
  length: OutputLength;
}

export function researchPrompt(i: ResearchInput): Prompt {
  return {
    system: `You are a careful research assistant. When source text is supplied, base your answer on it and say so; when only a topic or question is supplied, answer from general knowledge and flag anything uncertain or likely to be out of date. ${BASE}`,
    user: [
      "Analyse the topic, question or source text below.",
      `---\n${i.input}\n---`,
      `Tone: ${i.tone}`,
      LENGTH_GUIDE[i.length],
      "Format with exactly these headings, each on its own line in capitals: SUMMARY (one short paragraph), KEY INSIGHTS (3-5 bullets), IMPORTANT POINTS (3-5 bullets of facts, caveats or open questions), PRACTICAL RECOMMENDATIONS (3-5 actionable bullets).",
    ].join("\n\n"),
  };
}

export interface MeetingInput {
  notes: string;
  format: MeetingFormat;
  tone: Tone;
  length: OutputLength;
}

const MEETING_FORMAT_GUIDE: Record<MeetingFormat, string> = {
  "Executive Summary":
    "Write an executive summary with these headings in capitals: OVERVIEW (2-4 sentences), KEY DISCUSSION POINTS (bullets), OUTCOMES (bullets), NEXT STEPS (bullets).",
  "Action Items":
    'List every action item under the heading ACTION ITEMS. One per line in the form "- [ ] Task - Owner: <name or Unassigned> - Due: <date or Not specified>". Finish with OPEN QUESTIONS if any remain.',
  Decisions:
    "List every decision under the heading DECISIONS MADE, each as a bullet with a one-line rationale where the notes give one. Then add PENDING DECISIONS for anything raised but not settled.",
};

export function meetingPrompt(i: MeetingInput): Prompt {
  return {
    system: `You condense raw meeting notes and transcripts into accurate, structured notes. Only report what the notes actually say. ${BASE}`,
    user: [
      `Condense the meeting notes below. Requested output: ${i.format}.`,
      `---\n${i.notes}\n---`,
      MEETING_FORMAT_GUIDE[i.format],
      `Tone: ${i.tone}`,
      LENGTH_GUIDE[i.length],
    ].join("\n\n"),
  };
}
