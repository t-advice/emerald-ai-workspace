// Browser-only AI calls: the visitor's own key goes straight from their browser
// to the provider they chose. Nothing passes through a server of ours.
import type { Prompt } from "./prompts";
import { effectiveModel, hasApiKey, PROVIDER_LABELS, type Settings } from "./settings";

export type GenerationMode = "live" | "demo";

export interface GenerationResult {
  text: string;
  mode: GenerationMode;
}

export class AiError extends Error {}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  error?: { message?: string };
}
interface OpenAiResponse {
  choices?: { message?: { content?: string | null } }[];
  error?: { message?: string };
}

function explain(status: number, provider: string, model: string, detail: string | undefined): string {
  if (status === 401 || status === 403 || (status === 400 && /api key/i.test(detail ?? ""))) {
    return `${provider} rejected the API key. Check it in Settings and try again.`;
  }
  if (status === 404) return `${provider} doesn't recognise the model "${model}". Change it in Settings.`;
  if (status === 429) return `${provider} says the rate limit or quota for this key is used up. Wait a moment and try again.`;
  if (status >= 500) return `${provider} is having trouble right now. Please try again shortly.`;
  return detail ? `${provider} returned an error: ${detail}` : `${provider} returned an error (${status}).`;
}

async function callLive(settings: Settings, prompt: Prompt): Promise<string> {
  const provider = PROVIDER_LABELS[settings.provider];
  const model = effectiveModel(settings);
  const key = settings.apiKey.trim();
  let res: Response;
  try {
    res =
      settings.provider === "gemini"
        ? await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json", "x-goog-api-key": key },
              body: JSON.stringify({
                systemInstruction: { parts: [{ text: prompt.system }] },
                contents: [{ role: "user", parts: [{ text: prompt.user }] }],
              }),
            },
          )
        : await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
            body: JSON.stringify({
              model,
              messages: [
                { role: "system", content: prompt.system },
                { role: "user", content: prompt.user },
              ],
            }),
          });
  } catch {
    throw new AiError(`Couldn't reach ${provider}. Check your internet connection and try again.`);
  }

  const json = (await res.json().catch(() => ({}))) as GeminiResponse & OpenAiResponse;
  if (!res.ok) throw new AiError(explain(res.status, provider, model, json.error?.message));

  const text =
    settings.provider === "gemini"
      ? (json.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("")
      : (json.choices?.[0]?.message?.content ?? "");
  if (!text.trim()) throw new AiError(`${provider} returned an empty response. Try rewording your input.`);
  return text.trim();
}

export async function generate(
  settings: Settings,
  prompt: Prompt,
  demo: () => string,
): Promise<GenerationResult> {
  if (hasApiKey(settings)) return { text: await callLive(settings, prompt), mode: "live" };
  // Short pause so demo mode shows the same loading state as a live request.
  await new Promise((resolve) => setTimeout(resolve, 700));
  return { text: demo(), mode: "demo" };
}
