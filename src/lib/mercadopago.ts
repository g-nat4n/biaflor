import { MercadoPagoConfig, Payment } from "mercadopago";

export function getMercadoPagoAccessToken() {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) {
    throw new Error(
      "MERCADOPAGO_ACCESS_TOKEN não configurado. Veja o arquivo .env.example.",
    );
  }
  return token;
}

export function getMercadoPagoClient() {
  return new MercadoPagoConfig({
    accessToken: getMercadoPagoAccessToken(),
    options: { timeout: 10000 },
  });
}

export function getPaymentClient() {
  return new Payment(getMercadoPagoClient());
}

export function centsToAmount(cents: number) {
  return Number((cents / 100).toFixed(2));
}

export function splitFullName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "Cliente", lastName: "BiaFlor" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "BiaFlor" };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
}

export function onlyDigits(value: string) {
  return value.replace(/\D/g, "");
}
