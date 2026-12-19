const STATUS_DETAIL: Record<string, string> = {
  accredited: "Pagamento aprovado.",
  pending_contingency: "O pagamento está em análise. Aguarde alguns minutos.",
  pending_review_manual: "O pagamento está em análise manual pelo Mercado Pago.",
  pending_waiting_payment: "Aguardando o pagamento ser concluído.",
  pending_waiting_transfer: "Aguardando a transferência Pix.",
  cc_rejected_bad_filled_card_number: "Número do cartão inválido. Confira os dígitos.",
  cc_rejected_bad_filled_date: "Validade do cartão inválida.",
  cc_rejected_bad_filled_other: "Algum dado do cartão está incorreto. Revise e tente de novo.",
  cc_rejected_bad_filled_security_code: "Código de segurança (CVV) inválido.",
  cc_rejected_blacklist: "O cartão foi recusado. Use outro cartão ou o Pix.",
  cc_rejected_call_for_authorize:
    "O banco pediu autorização. Ligue para o banco ou use outro cartão.",
  cc_rejected_card_disabled: "Cartão desabilitado. Fale com o banco ou use outro cartão.",
  cc_rejected_card_error: "Não foi possível processar o cartão. Tente novamente.",
  cc_rejected_duplicated_payment:
    "Já existe um pagamento igual. Aguarde ou use outro meio.",
  cc_rejected_high_risk: "Pagamento recusado por segurança. Tente outro cartão ou o Pix.",
  cc_rejected_insufficient_amount: "Saldo ou limite insuficiente no cartão.",
  cc_rejected_invalid_installments: "Número de parcelas não permitido para este cartão.",
  cc_rejected_max_attempts: "Limite de tentativas atingido. Use outro cartão ou o Pix.",
  cc_rejected_other_reason: "O banco recusou o pagamento. Tente outro cartão ou o Pix.",
  rejected_by_bank: "O banco recusou o pagamento. Tente outro cartão ou o Pix.",
  rejected_by_issuer: "O banco emissor recusou o cartão. Tente outro cartão ou o Pix.",
  rejected_by_regulations: "Pagamento recusado por regras do meio de pagamento.",
  rejected: "O pagamento foi recusado. Tente outro cartão ou o Pix.",
  failed: "O pagamento falhou. Confira os dados e tente novamente.",
  insufficient_amount: "Saldo insuficiente.",
  expired: "O pagamento expirou. Gere um novo Pix ou boleto.",
  by_collector: "O pagamento foi cancelado pela loja.",
  by_payer: "O pagamento foi cancelado.",
};

const API_HINTS: Array<{ test: RegExp; message: string }> = [
  {
    test: /live credentials|unauthorized use of live/i,
    message: "Credenciais de pagamento inválidas. Fale com a loja.",
  },
  {
    test: /MERCADOPAGO_ACCESS_TOKEN/i,
    message: "Pagamento ainda não configurado na loja.",
  },
  {
    test: /invalid.?users.?involved|payer.?email/i,
    message: "E-mail do pagador inválido para este pagamento.",
  },
  {
    test: /identification|cpf|invalid.?parameter/i,
    message: "CPF ou dados do pagador inválidos.",
  },
  {
    test: /invalid.?card|card.?token|expired.?token/i,
    message: "Cartão inválido ou expirado. Confira os dados.",
  },
  {
    test: /insufficient/i,
    message: "Saldo ou limite insuficiente.",
  },
  {
    test: /unprocessable/i,
    message: "Não foi possível processar o cartão. Tente outro ou o Pix.",
  },
  {
    test: /already.?refunded|order_already_refunded/i,
    message: "Este pagamento já foi estornado.",
  },
  {
    test: /does not allow its cancelation|cannot cancel/i,
    message: "Este pagamento não pode mais ser cancelado; será necessário estornar.",
  },
];

export function paymentStatusReason(detail?: string | null) {
  if (!detail) return null;
  const key = detail.trim();
  if (STATUS_DETAIL[key]) return STATUS_DETAIL[key];
  if (/^[a-z0-9_]+$/i.test(key)) {
    return "O pagamento não foi aprovado. Tente outro cartão ou o Pix.";
  }
  return key;
}

export function friendlyPaymentError(raw?: string | null) {
  const message = (raw ?? "").trim();
  if (!message) return "Não foi possível concluir a compra. Tente novamente.";

  const fromDetail = STATUS_DETAIL[message];
  if (fromDetail) return fromDetail;

  for (const hint of API_HINTS) {
    if (hint.test.test(message)) return hint.message;
  }

  if (/falha ao criar pagamento/i.test(message)) {
    return "Não foi possível processar o pagamento. Verifique os dados e tente novamente.";
  }

  if (message.length > 180 || /[{[]/.test(message)) {
    return "Não foi possível concluir a compra. Confira os dados e tente novamente.";
  }

  return message;
}

export function paymentMethodLabel(method?: string | null) {
  if (!method) return "—";
  const key = method.toLowerCase();
  if (key === "pix") return "Pix";
  if (key === "card" || key === "credit_card") return "Cartão";
  if (key === "boleto" || key === "bolbradesco" || key === "ticket") return "Boleto";
  return method;
}

export function customerVisibleNotes(notes?: string | null) {
  if (!notes?.trim()) return null;
  const cleaned = notes
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !/^MP status:/i.test(line))
    .join("\n")
    .trim();
  return cleaned || null;
}
