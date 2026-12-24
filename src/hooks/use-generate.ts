import { useCallback, useState } from "react";
import { AiError, generate, type GenerationMode } from "@/lib/ai";
import type { Prompt } from "@/lib/prompts";
import type { Settings } from "@/lib/settings";

export interface GenerateState {
  output: string;
  setOutput: (value: string) => void;
  loading: boolean;
  error: string | null;
  setError: (value: string | null) => void;
  mode: GenerationMode | null;
  run: (settings: Settings, prompt: Prompt, demo: () => string) => Promise<void>;
}

export function useGenerate(): GenerateState {
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<GenerationMode | null>(null);

  const run = useCallback(async (settings: Settings, prompt: Prompt, demo: () => string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await generate(settings, prompt, demo);
      setOutput(result.text);
      setMode(result.mode);
    } catch (err) {
      setError(
        err instanceof AiError ? err.message : "Something went wrong while generating. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  return { output, setOutput, loading, error, setError, mode, run };
}
