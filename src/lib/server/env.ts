export class GeminiConfigError extends Error {
  readonly code = "GEMINI_NOT_CONFIGURED";
  constructor(message = "Server GEMINI_API_KEY is not configured.") {
    super(message);
    this.name = "GeminiConfigError";
  }
}

export function getGeminiConfig(): { apiKey: string; model: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey) {
    throw new GeminiConfigError(
      "GEMINI_API_KEY is missing on the server. Add it to .env.local (local) or deployment environment variables to enable live Gemini recommendations."
    );
  }

  return { apiKey, model };
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export function getConfiguredModel(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
}

export function getAllowedOrigins(): string[] {
  const raw = process.env.ALLOWED_ORIGINS?.trim() ?? "";
  if (!raw) return [];
  return raw
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean);
}
