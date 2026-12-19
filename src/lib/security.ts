import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

function sweep(now: number) {
  if (buckets.size < 5000) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

function trustProxyHeaders() {
  return process.env.TRUST_PROXY === "1" || process.env.VERCEL === "1";
}

export function clientIp(request: Request) {
  if (trustProxyHeaders()) {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) {
      return forwarded.split(",")[0]!.trim().slice(0, 64) || "local";
    }
    const realIp = request.headers.get("x-real-ip")?.trim().slice(0, 64);
    if (realIp) return realIp;
  }
  return "local";
}

export function rejectCrossOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return null;

  const host = request.headers.get("host");
  try {
    if (host && new URL(origin).host === host) return null;
  } catch {
    // origem inválida
  }

  return NextResponse.json({ error: "Origem não permitida." }, { status: 403 });
}

export function safeInternalPath(value: string | null | undefined, fallback = "/") {
  const href = (value ?? "").trim();
  if (!href.startsWith("/") || href.startsWith("//") || href.includes("\\")) {
    return fallback;
  }
  return href;
}

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  sweep(now);
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true as const, retryAfter: 0 };
  }
  if (current.count >= limit) {
    return {
      ok: false as const,
      retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }
  current.count += 1;
  return { ok: true as const, retryAfter: 0 };
}

export function tooManyRequests(retryAfter: number) {
  return NextResponse.json(
    { error: "Muitas tentativas. Aguarde um pouco e tente de novo." },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfter) },
    },
  );
}

export function enforceRateLimit(
  request: Request,
  scope: string,
  limit: number,
  windowMs: number,
  extra = "",
) {
  const key = `${scope}:${clientIp(request)}${extra ? `:${extra}` : ""}`;
  const result = rateLimit(key, limit, windowMs);
  if (!result.ok) return tooManyRequests(result.retryAfter);
  return null;
}

export function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) {
    timingSafeEqual(a, a);
    return false;
  }
  return timingSafeEqual(a, b);
}

export function isMercadoPagoOrderId(id: string) {
  return /^ORD[A-Z0-9]{8,64}$/i.test(id);
}

export function isLegacyPaymentId(id: string) {
  return /^\d{6,20}$/.test(id);
}

export function isSafePaymentLookupId(id: string) {
  return isMercadoPagoOrderId(id) || isLegacyPaymentId(id);
}

export function clampText(value: string, max: number) {
  return value.trim().slice(0, max);
}
