import "server-only";
import { getOrder, getPaidPaymentId } from "./cashfree-server";
import { dashboard, isTransient } from "./dashboard-api";

export type PaymentResult = "paid" | "pending" | "failed" | "refunded" | "needs_review";

/**
 * Asks Cashfree whether this booking's order is paid and, if so, reports it to the dashboard, which confirms the
 * booking only if the amount equals the booking total and the dates are still free (otherwise it refunds in full).
 * This is the ONLY way a booking becomes paid: the browser, the return page and the webhook all call it, so nothing the
 * browser says is ever trusted. Safe to call repeatedly. Throws when the dashboard is unreachable so a webhook is retried.
 */
export async function confirmPayment(code: string): Promise<PaymentResult> {
  const order = await getOrder(code).catch(() => null); // the Cashfree order id is the booking code
  if (!order) return "failed";
  if (order.order_status === "ACTIVE") return "pending";
  if (order.order_status !== "PAID") return "failed";

  const paymentId = (await getPaidPaymentId(code).catch(() => null)) ?? `order_${order.cf_order_id}`;
  const r = await dashboard<{ outcome: string }>("POST", `/api/public/bookings/${code}/payment`, {
    orderId: String(order.cf_order_id),
    paymentId,
    amount: Number(order.order_amount),
  });
  if (!r.ok) {
    if (isTransient(r)) throw new Error(`dashboard unavailable: ${r.error}`);
    console.error("dashboard refused the payment for", code, r.error);
    return "failed";
  }
  switch (r.data.outcome) {
    case "confirmed":
    case "already_confirmed":
      return "paid";
    case "refunded":
      return "refunded";
    default:
      return "needs_review";
  }
}
