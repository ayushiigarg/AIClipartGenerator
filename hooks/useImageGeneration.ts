import { useState, useCallback } from "react";
import { generateAllStyles } from "@/services/stabilityApi";
import { GeneratedImage, GenerationStatus, StylePreset } from "@/types";

export function useImageGeneration() {
  const [results, setResultsInternal] = useState<GeneratedImage[]>([]);
  const [status, setStatus] = useState<GenerationStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const setResults = useCallback((newResults: GeneratedImage[]) => {
    setResultsInternal(newResults);
    setStatus("success");
  }, []);

  const generate = useCallback(async (imageUri: string, styles: StylePreset[]) => {
    setStatus("uploading");
    setError(null);

    setResultsInternal(
      styles.map((s) => ({
        styleId: s.id,
        styleName: s.name,
        base64: "",
        seed: 0,
        status: "processing" as const,
      }))
    );

    setTimeout(() => setStatus("processing"), 500);

    try {
      const completed = await generateAllStyles(imageUri, styles);

      setResultsInternal(completed);

      const errorCount = completed.filter((r) => r.status === "error").length;
      if (errorCount === completed.length) {
        setStatus("error");
        setError("All generations failed. Please try again.");
      } else if (errorCount > 0) {
        setStatus("success");
        setError(`${errorCount} style(s) failed to generate`);
      } else {
        setStatus("success");
      }
    } catch (err: any) {
      setStatus("error");
      setError(err?.message || "Generation failed");
    }
  }, []);

  const retry = useCallback(
    async (imageUri: string, styles: StylePreset[]) => {
      await generate(imageUri, styles);
    },
    [generate]
  );

  const reset = useCallback(() => {
    setResultsInternal([]);
    setStatus("idle");
    setError(null);
  }, []);

  return { results, status, error, generate, retry, reset, setResults };
}
