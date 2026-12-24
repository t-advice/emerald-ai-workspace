// Demo mode: builds each draft from the visitor's own input with simple text
// analysis, so the result changes with what they type. No network calls.
import type { EmailInput, MeetingInput, ResearchInput } from "./prompts";
import type { OutputLength, Tone } from "./settings";

const STOP = new Set(
  "a an and are as at be been but by can could did do does for from had has have he her his how i if in into is it its may more most not of on or our she should so than that the their them then there these they this to was we were what when which who will with would you your about also just over very".split(
    " ",
  ),
);

const LIMIT: Record<OutputLength, number> = { short: 3, medium: 5, long: 8 };

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.replace(/^[\s\-*•\d.)]+/, "").trim())
    .filter((s) => s.length > 0);
}

function keywords(text: string, count: number): string[] {
  const freq = new Map<string, number>();
  for (const word of text.toLowerCase().match(/[a-z][a-z'-]{3,}/g) ?? []) {
    if (!STOP.has(word)) freq.set(word, (freq.get(word) ?? 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([word]) => word);
}

/** Highest-scoring sentences by keyword density, returned in their original order. */
function topSentences(all: string[], keys: string[], count: number): string[] {
  const scored = all.map((text, index) => {
    const lower = text.toLowerCase();
    const score = keys.reduce((sum, k) => sum + (lower.includes(k) ? 1 : 0), 0);
    return { text, index, score };
  });
  return scored
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, count)
    .sort((a, b) => a.index - b.index)
    .map((s) => s.text);
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function bullets(items: string[]): string {
  return items.map((item) => `- ${item}`).join("\n");
}

const EMAIL_STYLE: Record<
  Tone,
  { greet: (r: string) => string; open: (p: string) => string; close: string; signOff: string }
> = {
  Professional: {
    greet: (r) => `Hi ${r},`,
    open: (p) => `I'm getting in touch regarding ${p}.`,
    close: "Please let me know if you have any questions or would like to discuss this further.",
    signOff: "Best regards,",
  },
  Friendly: {
    greet: (r) => `Hey ${r},`,
    open: (p) => `Hope you're doing well! I wanted to drop you a quick line about ${p}.`,
    close: "Let me know what you think - happy to chat whenever suits you.",
    signOff: "Cheers,",
  },
  Formal: {
    greet: (r) => `Dear ${r},`,
    open: (p) => `I am writing to you concerning ${p}.`,
    close: "I would be grateful for your response at your earliest convenience.",
    signOff: "Yours sincerely,",
  },
  Concise: {
    greet: (r) => `Hi ${r},`,
    open: (p) => `Quick note on ${p}.`,
    close: "Let me know if anything needs changing.",
    signOff: "Thanks,",
  },
  Persuasive: {
    greet: (r) => `Hi ${r},`,
    open: (p) => `I'd like to share why ${p} deserves your attention right now.`,
    close: "I'm confident this is worth a short conversation - could we find 15 minutes this week?",
    signOff: "Looking forward to your reply,",
  },
};

export function demoEmail(i: EmailInput): string {
  const style = EMAIL_STYLE[i.tone];
  const purpose = i.purpose.trim().replace(/[.!?]+$/, "");
  const points = sentences(i.keyPoints.replace(/;/g, "\n")).slice(0, LIMIT[i.length] + 1);
  const body: string[] = [style.greet(i.recipient.trim()), style.open(lowerFirst(purpose))];

  if (points.length === 1 && points[0]) {
    body.push(`${capitalise(points[0]).replace(/[.!?]*$/, "")}.`);
  } else if (points.length > 1) {
    body.push(`Here are the main points:\n${bullets(points.map(capitalise))}`);
  }
  body.push(style.close, `${style.signOff}\n[Your name]`);

  const subject = purpose.length > 70 ? `${purpose.slice(0, 67)}...` : purpose;
  return `Subject: ${capitalise(subject)}\n\n${body.join("\n\n")}`;
}

export function demoResearch(i: ResearchInput): string {
  const all = sentences(i.input);
  const n = LIMIT[i.length];
  const keys = keywords(i.input, 6);
  const focus = keys.slice(0, 3).join(", ") || "the topic";

  if (all.length < 3) {
    // Only a topic or question: demo mode has no knowledge to draw on, so give a research plan.
    const topic = i.input.trim().replace(/[.?!]+$/, "");
    return [
      "SUMMARY",
      `Demo mode can't look up facts about "${topic}". Add an API key in Settings for a real AI answer, or paste source text here and demo mode will condense it. Below is a starting plan for researching this yourself.`,
      "KEY INSIGHTS",
      bullets([
        `Define what you need to learn about ${focus} and why it matters to your decision.`,
        "Separate established facts from opinions and forecasts as you read.",
        "Look for at least two independent, recent sources before drawing conclusions.",
      ]),
      "IMPORTANT POINTS",
      bullets([
        `Core terms to search for: ${keys.join(", ") || topic}.`,
        "Note the date and author of every source you rely on.",
      ]),
      "PRACTICAL RECOMMENDATIONS",
      bullets([
        "Write down the one question you most need answered.",
        "Paste the best source you find into this tool to get a condensed summary.",
        "Share your findings with someone who knows the subject before acting on them.",
      ]),
    ].join("\n\n");
  }

  const summary = topSentences(all, keys, Math.min(3, n)).join(" ");
  const insights = topSentences(all, keys.slice(0, 3), n);
  const points = all.filter((s) => /\d|%|however|but |although|risk|must|only|unless/i.test(s)).slice(0, n);

  return [
    "SUMMARY",
    summary,
    "KEY INSIGHTS",
    bullets(insights),
    "IMPORTANT POINTS",
    bullets(
      points.length > 0
        ? points
        : [`Recurring themes in the source: ${keys.join(", ")}.`],
    ),
    "PRACTICAL RECOMMENDATIONS",
    bullets([
      `Verify the claims about ${focus} against a second, independent source.`,
      `Decide which of the points on ${keys[0] ?? "this topic"} apply directly to your situation.`,
      "Turn the most relevant insight into one concrete next step with an owner and a date.",
    ]),
  ].join("\n\n");
}

const ACTION_RE =
  /\b(will|todo|to-do|action|follow[- ]?up|needs? to|need to|should|must|assign(ed)?|owner|send|prepare|schedule|draft|review|by (mon|tue|wed|thu|fri|sat|sun|eod|eow|next|tomorrow|end of))/i;
const DECISION_RE =
  /\b(decided|agreed|approved|decision|go(ing)? with|confirmed|chose|chosen|signed off|rejected|postponed|settled on|we'll go)\b/i;
const OWNER_RE = /^([A-Z][a-z]+)(?=\s*(?::|will|to |needs? to|should|must))/;
const DUE_RE = /\bby ([A-Za-z0-9 ,]+?)(?=[.;,]|$)/i;

export function demoMeeting(i: MeetingInput): string {
  const lines = sentences(i.notes);
  const n = LIMIT[i.length];
  const keys = keywords(i.notes, 6);
  const actions = lines.filter((l) => ACTION_RE.test(l) && !DECISION_RE.test(l));
  const decisions = lines.filter((l) => DECISION_RE.test(l));

  if (i.format === "Action Items") {
    if (actions.length === 0) {
      return `ACTION ITEMS\n\nNo clear action items were found in these notes. Lines that mention an owner, a task or a deadline are picked up here.\n\nPOSSIBLE FOLLOW-UPS\n\n${bullets(topSentences(lines, keys, Math.min(3, lines.length)))}`;
    }
    const items = actions.map((line) => {
      const owner = OWNER_RE.exec(line)?.[1] ?? "Unassigned";
      const due = DUE_RE.exec(line)?.[1]?.trim() ?? "Not specified";
      return `- [ ] ${line.replace(/[.]$/, "")} - Owner: ${owner} - Due: ${due}`;
    });
    return `ACTION ITEMS (${items.length})\n\n${items.join("\n")}`;
  }

  if (i.format === "Decisions") {
    const pending = lines.filter((l) => /\?|tbd|undecided|revisit|open question/i.test(l));
    return [
      `DECISIONS MADE (${decisions.length})`,
      decisions.length > 0
        ? bullets(decisions)
        : "No explicit decisions were found. Lines with words such as decided, agreed or approved are picked up here.",
      "PENDING DECISIONS",
      pending.length > 0 ? bullets(pending) : "- None noted.",
    ].join("\n\n");
  }

  return [
    "OVERVIEW",
    topSentences(lines, keys, Math.min(3, n)).join(" "),
    "KEY DISCUSSION POINTS",
    bullets(topSentences(lines, keys, n)),
    "OUTCOMES",
    decisions.length > 0 ? bullets(decisions.slice(0, n)) : "- No explicit decisions recorded.",
    "NEXT STEPS",
    actions.length > 0 ? bullets(actions.slice(0, n)) : "- No explicit next steps recorded.",
  ].join("\n\n");
}
