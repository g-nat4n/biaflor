import { createHmac, timingSafeEqual } from "crypto";

export function verifyMercadoPagoWebhook(request: Request, dataId: string) {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET?.trim();
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      return { ok: false as const, skipped: false as const };
    }
    return { ok: true as const, skipped: true as const };
  }

  const signature = request.headers.get("x-signature") ?? "";
  const requestId = request.headers.get("x-request-id") ?? "";
  const parts = Object.fromEntries(
    signature.split(",").map((part) => {
      const [key, ...rest] = part.trim().split("=");
      return [key, rest.join("=")];
    }),
  );
  const ts = parts.ts ?? "";
  const hash = parts.v1 ?? "";
  if (!ts || !hash || !requestId || !dataId) {
    return { ok: false as const, skipped: false as const };
  }

  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
  const expected = createHmac("sha256", secret).update(manifest).digest("hex");
  const left = Buffer.from(hash);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    return { ok: false as const, skipped: false as const };
  }

  const tsNumber = Number(ts);
  const tsMs = tsNumber > 1e12 ? tsNumber : tsNumber * 1000;
  const ageMs = Math.abs(Date.now() - tsMs);
  if (!Number.isFinite(ageMs) || ageMs > 10 * 60 * 1000) {
    return { ok: false as const, skipped: false as const };
  }

  return { ok: true as const, skipped: false as const };
}
