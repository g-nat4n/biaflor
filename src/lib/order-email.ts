import { APP_NAME, EMAIL, WHATSAPP_URL } from "@/lib/constants";
import type { AdminOrder, StoreOrderItem } from "@/lib/cms";
import { formatPrice } from "@/lib/format";
import { sendMail } from "@/lib/mail";

const STATUS_LABEL: Record<string, string> = {
  pending: "Aguardando pagamento",
  paid: "Pago",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

const METHOD_LABEL: Record<string, string> = {
  pix: "Pix",
  card: "Cartão",
  boleto: "Boleto",
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function orderItems(order: AdminOrder): StoreOrderItem[] {
  return Array.isArray(order.items) ? (order.items as StoreOrderItem[]) : [];
}

function buildOrderHtml(order: AdminOrder, title: string, intro: string) {
  const items = orderItems(order);
  const rows = items
    .map((item) => {
      const detail = [item.color, item.size].filter(Boolean).join(" · ") || "—";
      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #eee;font-size:14px;color:#3f1827;">
            <strong>${escapeHtml(item.name)}</strong><br/>
            <span style="color:#7a5a66;font-size:12px;">
              ${item.quantity}× · ${escapeHtml(detail)}
            </span>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #eee;font-size:14px;color:#3f1827;text-align:right;white-space:nowrap;">
            ${formatPrice(item.priceCents * item.quantity)}
          </td>
        </tr>`;
    })
    .join("");

  const status = STATUS_LABEL[order.status] ?? order.status;
  const method = order.paymentMethod
    ? METHOD_LABEL[order.paymentMethod] ?? order.paymentMethod
    : "—";

  return `
  <div style="background:#f7f1ec;padding:24px 12px;font-family:Arial,sans-serif;">
    <div style="max-width:560px;margin:0 auto;background:#fffaf6;border-radius:18px;padding:28px;border:1px solid #eadfd6;">
      <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:#b07684;">
        ${escapeHtml(APP_NAME)}
      </p>
      <h1 style="margin:0 0 12px;font-size:24px;color:#3f1827;">${escapeHtml(title)}</h1>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#5c3d48;">
        Olá, ${escapeHtml(order.customerName || "cliente")}! ${escapeHtml(intro)}
      </p>

      <div style="background:#f3e8e1;border-radius:14px;padding:14px 16px;margin-bottom:18px;">
        <p style="margin:0;font-size:13px;color:#5c3d48;">
          <strong>Pedido:</strong> #${escapeHtml(order.id)}<br/>
          <strong>Status:</strong> ${escapeHtml(status)}<br/>
          <strong>Pagamento:</strong> ${escapeHtml(method)}
        </p>
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">
        ${rows || `<tr><td style="padding:8px 0;color:#7a5a66;font-size:14px;">Sem itens.</td></tr>`}
      </table>

      <table style="width:100%;border-collapse:collapse;margin-top:8px;">
        <tr>
          <td style="padding:4px 0;font-size:13px;color:#7a5a66;">Subtotal</td>
          <td style="padding:4px 0;font-size:13px;color:#3f1827;text-align:right;">${formatPrice(order.subtotalCents)}</td>
        </tr>
        ${
          order.discountCents > 0
            ? `<tr>
          <td style="padding:4px 0;font-size:13px;color:#7a5a66;">Desconto${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ""}</td>
          <td style="padding:4px 0;font-size:13px;color:#147a43;text-align:right;">−${formatPrice(order.discountCents)}</td>
        </tr>`
            : ""
        }
        <tr>
          <td style="padding:4px 0;font-size:13px;color:#7a5a66;">Frete</td>
          <td style="padding:4px 0;font-size:13px;color:#3f1827;text-align:right;">
            ${order.shippingCents > 0 ? formatPrice(order.shippingCents) : "Grátis"}
          </td>
        </tr>
        ${
          order.trackingCode
            ? `<tr>
          <td style="padding:4px 0;font-size:13px;color:#7a5a66;">Rastreio</td>
          <td style="padding:4px 0;font-size:13px;color:#3f1827;text-align:right;">${escapeHtml(order.trackingCode)}</td>
        </tr>`
            : ""
        }
        <tr>
          <td style="padding:10px 0 0;font-size:15px;font-weight:700;color:#3f1827;">Total</td>
          <td style="padding:10px 0 0;font-size:15px;font-weight:700;color:#3f1827;text-align:right;">
            ${formatPrice(order.totalCents)}
          </td>
        </tr>
      </table>

      <p style="margin:22px 0 0;font-size:12px;line-height:1.5;color:#7a5a66;">
        Dúvidas? Fale conosco em
        <a href="mailto:${EMAIL}" style="color:#3f1827;">${EMAIL}</a>
        ou no
        <a href="${WHATSAPP_URL}" style="color:#3f1827;">WhatsApp</a>.
      </p>
    </div>
  </div>`;
}

function buildOrderText(order: AdminOrder, title: string, intro: string) {
  const items = orderItems(order)
    .map((item) => {
      const detail = [item.color, item.size].filter(Boolean).join(" · ") || "—";
      return `- ${item.quantity}x ${item.name} (${detail}) · ${formatPrice(item.priceCents * item.quantity)}`;
    })
    .join("\n");

  return [
    `${APP_NAME} — ${title}`,
    "",
    `Olá, ${order.customerName || "cliente"}! ${intro}`,
    "",
    `Pedido: #${order.id}`,
    `Status: ${STATUS_LABEL[order.status] ?? order.status}`,
    `Pagamento: ${order.paymentMethod ? METHOD_LABEL[order.paymentMethod] ?? order.paymentMethod : "—"}`,
    "",
    "Itens:",
    items || "(sem itens)",
    "",
    `Subtotal: ${formatPrice(order.subtotalCents)}`,
    order.discountCents > 0
      ? `Desconto${order.couponCode ? ` (${order.couponCode})` : ""}: −${formatPrice(order.discountCents)}`
      : null,
    `Frete: ${order.shippingCents > 0 ? formatPrice(order.shippingCents) : "Grátis"}`,
    order.trackingCode ? `Rastreio: ${order.trackingCode}` : null,
    `Total: ${formatPrice(order.totalCents)}`,
    "",
    `Contato: ${EMAIL}`,
  ]
    .filter((line): line is string => line != null)
    .join("\n");
}

/** E-mail quando o pedido é marcado como enviado. */
export async function sendOrderShippedEmail(order: AdminOrder) {
  if (!order.customerEmail) return;

  const title = "Pedido enviado";
  const intro = order.trackingCode
    ? `Seu pedido saiu para entrega. Código de rastreio: ${order.trackingCode}.`
    : "Seu pedido saiu para entrega. Em breve você recebe mais detalhes do envio.";

  try {
    const result = await sendMail({
      to: order.customerEmail,
      subject: `${APP_NAME} · ${title} #${order.id}`,
      html: buildOrderHtml(order, title, intro),
      text: buildOrderText(order, title, intro),
    });
    console.info("[order-email] shipped", order.id, result.provider);
  } catch (error) {
    console.error("[order-email] shipped failed", order.id, error);
  }
}

/** E-mail ao criar o pedido (pago ou aguardando Pix/boleto). */
export async function sendOrderReceivedEmail(order: AdminOrder) {
  if (!order.customerEmail) return;

  const paid =
    order.status === "paid" ||
    order.status === "shipped" ||
    order.status === "delivered";
  const title = paid ? "Pedido confirmado" : "Recebemos o seu pedido";
  const intro = paid
    ? "Seu pagamento foi confirmado. Seguem os detalhes da compra."
    : "Recebemos o seu pedido. Assim que o pagamento for confirmado, avisamos por aqui.";

  try {
    const result = await sendMail({
      to: order.customerEmail,
      subject: `${APP_NAME} · ${title} #${order.id}`,
      html: buildOrderHtml(order, title, intro),
      text: buildOrderText(order, title, intro),
    });
    console.info("[order-email] received", order.id, result.provider);
  } catch (error) {
    console.error("[order-email] received failed", order.id, error);
  }
}

/** E-mail quando o pagamento muda para pago (ex.: Pix depois). */
export async function sendOrderPaidEmail(order: AdminOrder) {
  if (!order.customerEmail) return;

  const title = "Pagamento confirmado";
  const intro =
    "Confirmamos o pagamento do seu pedido. Já estamos preparando tudo com carinho.";

  try {
    const result = await sendMail({
      to: order.customerEmail,
      subject: `${APP_NAME} · ${title} #${order.id}`,
      html: buildOrderHtml(order, title, intro),
      text: buildOrderText(order, title, intro),
    });
    console.info("[order-email] paid", order.id, result.provider);
  } catch (error) {
    console.error("[order-email] paid failed", order.id, error);
  }
}

/** E-mail quando o pedido é cancelado (com ou sem estorno). */
export async function sendOrderCancelledEmail(order: AdminOrder, refunded: boolean) {
  if (!order.customerEmail) return;

  const title = "Pedido cancelado";
  const intro = refunded
    ? "Seu pedido foi cancelado e o valor será estornado no mesmo meio de pagamento. No cartão, o crédito pode aparecer na fatura em alguns dias; no Pix, volta para a conta."
    : "Seu pedido foi cancelado. Como o pagamento ainda não tinha sido confirmado, não há valor a devolver.";

  try {
    const result = await sendMail({
      to: order.customerEmail,
      subject: `${APP_NAME} · ${title} #${order.id}`,
      html: buildOrderHtml(order, title, intro),
      text: buildOrderText(order, title, intro),
    });
    console.info("[order-email] cancelled", order.id, result.provider);
  } catch (error) {
    console.error("[order-email] cancelled failed", order.id, error);
  }
}
