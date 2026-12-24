import { useSyncExternalStore } from "react";

export const TONES = ["Professional", "Friendly", "Formal", "Concise", "Persuasive"] as const;
export type Tone = (typeof TONES)[number];

export const LENGTHS = ["short", "medium", "long"] as const;
export type OutputLength = (typeof LENGTHS)[number];
export const LENGTH_LABELS: Record<OutputLength, string> = {
  short: "Short",
  medium: "Medium",
  long: "Detailed",
};

export const PROVIDERS = ["gemini", "openai"] as const;
export type Provider = (typeof PROVIDERS)[number];
export const PROVIDER_LABELS: Record<Provider, string> = {
  gemini: "Google Gemini",
  openai: "OpenAI",
};
export const DEFAULT_MODELS: Record<Provider, string> = {
  gemini: "gemini-2.5-flash",
  openai: "gpt-4o-mini",
};

export interface Settings {
  defaultTone: Tone;
  outputLength: OutputLength;
  provider: Provider;
  /** Empty means "use the provider's default model". */
  model: string;
  apiKey: string;
  rememberKey: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  defaultTone: "Professional",
  outputLength: "medium",
  provider: "gemini",
  model: "",
  apiKey: "",
  rememberKey: false,
};

const STORAGE_KEY = "verdant-workspace-settings";
let state: Settings = DEFAULT_SETTINGS;
let loaded = false;
const listeners = new Set<() => void>();

function isOneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

function load() {
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw) as Partial<Record<keyof Settings, unknown>>;
    state = {
      defaultTone: isOneOf(TONES, saved.defaultTone) ? saved.defaultTone : state.defaultTone,
      outputLength: isOneOf(LENGTHS, saved.outputLength) ? saved.outputLength : state.outputLength,
      provider: isOneOf(PROVIDERS, saved.provider) ? saved.provider : state.provider,
      model: typeof saved.model === "string" ? saved.model : "",
      apiKey: typeof saved.apiKey === "string" ? saved.apiKey : "",
      rememberKey: saved.rememberKey === true,
    };
  } catch {
    // Unreadable storage: keep defaults.
  }
}

function persist() {
  try {
    // The key only reaches localStorage when the visitor opted in.
    const toSave: Settings = state.rememberKey ? state : { ...state, apiKey: "" };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // Storage unavailable: settings stay in memory for this visit.
  }
}

function getSnapshot(): Settings {
  if (!loaded) load();
  return state;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function updateSettings(patch: Partial<Settings>) {
  state = { ...getSnapshot(), ...patch };
  persist();
  listeners.forEach((l) => l());
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_SETTINGS);
}

export function effectiveModel(settings: Settings): string {
  return settings.model.trim() || DEFAULT_MODELS[settings.provider];
}

export function hasApiKey(settings: Settings): boolean {
  return settings.apiKey.trim().length > 0;
}
