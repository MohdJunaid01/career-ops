import { NextResponse } from "next/server";
import { AgyConfigError, GeminiConfigError } from "./env";

export class GeminiUpstreamError extends Error {
  readonly code: string;
  readonly retryable: boolean;
  readonly status: number;

  constructor(
    message: string,
    options?: { code?: string; retryable?: boolean; status?: number }
  ) {
    super(message);
    this.name = "GeminiUpstreamError";
    this.code = options?.code ?? "GEMINI_UPSTREAM_ERROR";
    this.retryable = options?.retryable ?? true;
    this.status = options?.status ?? 502;
  }
}

export class AgyUpstreamError extends Error {
  readonly code: string;
  readonly retryable: boolean;
  readonly status: number;

  constructor(
    message: string,
    options?: { code?: string; retryable?: boolean; status?: number }
  ) {
    super(message);
    this.name = "AgyUpstreamError";
    this.code = options?.code ?? "AGY_UPSTREAM_ERROR";
    this.retryable = options?.retryable ?? true;
    this.status = options?.status ?? 502;
  }
}

export function toSafeErrorResponse(err: unknown): NextResponse {
  if (err instanceof AgyConfigError) {
    return NextResponse.json(
      {
        error: err.message,
        code: err.code,
        retryable: false,
      },
      { status: 503 }
    );
  }

  if (err instanceof AgyUpstreamError) {
    return NextResponse.json(
      {
        error: err.message,
        code: err.code,
        retryable: err.retryable,
      },
      { status: err.status }
    );
  }

  if (err instanceof GeminiConfigError) {
    return NextResponse.json(
      {
        error: err.message,
        code: err.code,
        retryable: false,
      },
      { status: 503 }
    );
  }

  if (err instanceof GeminiUpstreamError) {
    return NextResponse.json(
      {
        error: err.message,
        code: err.code,
        retryable: err.retryable,
      },
      { status: err.status }
    );
  }

  return NextResponse.json(
    {
      error: "Unexpected server error while processing Career Ops request.",
      code: "INTERNAL_ERROR",
      retryable: true,
    },
    { status: 500 }
  );
}
