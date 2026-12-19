import nodemailer from "nodemailer";

export type SendMailInput = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

function getFromAddress() {
  return (
    process.env.EMAIL_FROM?.trim() ||
    `Bia Flor <${process.env.ADMIN_EMAIL ?? "contato@biaflor.com.br"}>`
  );
}

function isSmtpConfigured() {
  return Boolean(
    process.env.EMAIL_SMTP_HOST?.trim() &&
      process.env.EMAIL_SMTP_USER?.trim() &&
      process.env.EMAIL_SMTP_PASS?.trim(),
  );
}

async function sendViaResend(input: SendMailInput) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: getFromAddress(),
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend HTTP ${response.status}: ${body}`);
  }

  return true;
}

async function sendViaSmtp(input: SendMailInput) {
  const host = process.env.EMAIL_SMTP_HOST!.trim();
  const port = Number(process.env.EMAIL_SMTP_PORT || 587);
  const user = process.env.EMAIL_SMTP_USER!.trim();
  const pass = process.env.EMAIL_SMTP_PASS!.trim();

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: getFromAddress(),
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
  });

  return true;
}

/** Envia e-mail. Sem SMTP/Resend em local, só registra no console. */
export async function sendMail(input: SendMailInput) {
  const to = input.to.trim().toLowerCase();
  if (!to || !to.includes("@")) {
    throw new Error("Destinatário de e-mail inválido.");
  }

  if (process.env.RESEND_API_KEY?.trim()) {
    await sendViaResend(input);
    return { ok: true as const, provider: "resend" as const };
  }

  if (isSmtpConfigured()) {
    await sendViaSmtp(input);
    return { ok: true as const, provider: "smtp" as const };
  }

  console.info("[mail:dev-fallback]", {
    to,
    subject: input.subject,
    preview: input.text?.slice(0, 280) || input.html.slice(0, 280),
  });

  return { ok: true as const, provider: "console" as const };
}
