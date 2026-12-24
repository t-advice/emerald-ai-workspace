import { describe, expect, it } from "vitest";
import { demoEmail, demoMeeting } from "@/lib/demo";
import { emailPrompt, meetingPrompt } from "@/lib/prompts";

describe("email generator", () => {
  it("drafts an email with a subject line addressed to the recipient", () => {
    const out = demoEmail({
      recipient: "Priya",
      purpose: "moving the launch date",
      keyPoints: "QA needs one more week\nNew date is 14 March",
      tone: "Formal",
      length: "medium",
    });
    expect(out.startsWith("Subject: Moving the launch date")).toBe(true);
    expect(out).toContain("Dear Priya,");
    expect(out).toContain("New date is 14 March");
  });

  it("puts recipient, tone and key points into the AI prompt", () => {
    const p = emailPrompt({ recipient: "Priya", purpose: "launch", keyPoints: "QA delay", tone: "Friendly", length: "short" });
    expect(p.user).toContain("Recipient: Priya");
    expect(p.user).toContain("Tone: Friendly");
    expect(p.user).toContain("QA delay");
  });
});

describe("meeting notes condenser", () => {
  const notes = "We reviewed the Q3 budget.\nTeam agreed to go with vendor B.\nSam will send the contract by Friday.";

  it("lists only action lines under Action Items, with owner and due date", () => {
    const out = demoMeeting({ notes, format: "Action Items", tone: "Professional", length: "medium" });
    expect(out).toContain("Sam will send the contract by Friday - Owner: Sam - Due: Friday");
    expect(out).not.toContain("vendor B");
  });

  it("lists only decisions under Decisions", () => {
    const out = demoMeeting({ notes, format: "Decisions", tone: "Professional", length: "medium" });
    expect(out).toContain("Team agreed to go with vendor B.");
    expect(out).not.toContain("Sam will send");
  });

  it("asks the AI for the selected output format", () => {
    expect(meetingPrompt({ notes, format: "Decisions", tone: "Professional", length: "short" }).user).toContain("DECISIONS MADE");
  });
});
