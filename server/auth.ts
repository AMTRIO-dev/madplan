/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SimpleReq {
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

export interface SimpleRes {
  status(code: number): SimpleRes;
  json(body: unknown): void;
  setHeader(name: string, value: string): void;
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function isPinRequired(): boolean {
  const configured = process.env.APP_PIN?.trim();
  return Boolean(configured && configured.length > 0);
}

export function verifyPin(req: SimpleReq): { ok: boolean; error?: string } {
  const configured = process.env.APP_PIN?.trim();
  if (!configured) {
    return { ok: true };
  }

  const rawHeader =
    req.headers?.["x-app-pin"] ??
    req.headers?.["X-App-Pin"];
  const provided = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

  if (!provided || provided.trim() !== configured) {
    return {
      ok: false,
      error: "Forkert eller manglende familie-kode. Indtast koden for at bruge AI-funktionerne.",
    };
  }

  return { ok: true };
}

export function checkRateLimit(
  req: SimpleReq,
  key: string,
  maxPerWindow = 25,
  windowMs = 15 * 60 * 1000
): { ok: boolean; retryAfterSec?: number } {
  const forwarded = req.headers?.["x-forwarded-for"];
  const ip =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0]?.trim()) ||
    req.socket?.remoteAddress ||
    "local";

  const bucketKey = `${key}:${ip}`;
  const now = Date.now();
  const existing = rateBuckets.get(bucketKey);

  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }

  if (existing.count >= maxPerWindow) {
    return {
      ok: false,
      retryAfterSec: Math.ceil((existing.resetAt - now) / 1000),
    };
  }

  existing.count += 1;
  return { ok: true };
}
