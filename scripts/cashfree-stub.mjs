// A stand-in for Cashfree used by the integration test: orders, payments and refunds, held in memory.
// Control endpoints (test only): POST /__pay/{order_id} marks an order paid; GET /__state shows orders and refunds.
import http from "node:http";

export function startCashfreeStub(port) {
  const orders = new Map();
  const refunds = [];
  let nextCfOrder = 5000;
  let refundStatus = "SUCCESS";

  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      const send = (status, json) => {
        res.statusCode = status;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(json));
      };
      const url = new URL(req.url, "http://stub");
      const parts = url.pathname.split("/").filter(Boolean);

      if (parts[0] === "__state") return send(200, { orders: [...orders.values()], refunds });
      if (parts[0] === "__refund_status") { refundStatus = parts[1]; return send(200, { refundStatus }); }
      if (parts[0] === "__pay") {
        const o = orders.get(parts[1]);
        if (!o) return send(404, {});
        o.order_status = "PAID";
        return send(200, o);
      }

      // everything below behaves like Cashfree and needs the credentials
      if (!req.headers["x-client-id"] || !req.headers["x-client-secret"] || !req.headers["x-api-version"]) return send(401, { message: "missing credentials" });

      if (parts[0] === "orders" && parts.length === 1 && req.method === "POST") {
        const b = JSON.parse(raw);
        if (orders.has(b.order_id)) return send(409, { message: "order already exists" });
        const o = {
          cf_order_id: ++nextCfOrder, order_id: b.order_id, order_amount: b.order_amount, order_currency: b.order_currency, order_status: "ACTIVE",
          payment_session_id: "session_" + b.order_id, customer_details: b.customer_details, order_expiry_time: b.order_expiry_time,
        };
        orders.set(b.order_id, o);
        return send(200, o);
      }
      if (parts[0] === "orders" && parts.length === 2 && req.method === "GET") {
        const o = orders.get(parts[1]);
        return o ? send(200, o) : send(404, { message: "order not found" });
      }
      if (parts[0] === "orders" && parts[2] === "payments") {
        const o = orders.get(parts[1]);
        if (!o) return send(404, {});
        return send(200, o.order_status === "PAID" ? [{ cf_payment_id: 9000 + o.cf_order_id, payment_status: "SUCCESS" }] : []);
      }
      if (parts[0] === "orders" && parts[2] === "refunds") {
        const o = orders.get(parts[1]);
        if (!o) return send(404, {});
        if (req.method === "POST") {
          const b = JSON.parse(raw);
          if (refunds.some((r) => r.refund_id === b.refund_id)) return send(409, { message: "refund_id already exists" });
          const r = { order_id: parts[1], refund_id: b.refund_id, refund_amount: b.refund_amount, refund_status: refundStatus, cf_refund_id: 7000 + refunds.length + 1 };
          refunds.push(r);
          return send(200, r);
        }
        const r = refunds.find((x) => x.order_id === parts[1] && x.refund_id === parts[3]);
        return r ? send(200, r) : send(404, { message: "refund not found" });
      }
      return send(404, { message: "unknown stub route " + url.pathname });
    });
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve({ server, orders, refunds })));
}
