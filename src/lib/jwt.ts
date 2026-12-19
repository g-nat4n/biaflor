export const ADMIN_TOKEN_TTL = "12h";
export const CUSTOMER_TOKEN_TTL = "7d";
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 12;
export const CUSTOMER_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export function getJwtSecretBytes() {
  const secret = process.env.JWT_SECRET?.trim() ?? "";
  if (secret.length < 32) {
    throw new Error("JWT_SECRET precisa ter pelo menos 32 caracteres.");
  }
  return new TextEncoder().encode(secret);
}

export const jwtVerifyOptions = {
  algorithms: ["HS256"] as ["HS256"],
  clockTolerance: 5,
};
