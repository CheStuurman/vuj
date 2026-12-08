import { readFileSync } from "node:fs";
import path from "node:path";

import { formatZAR } from "../format";

interface BrevoRecipient {
  email: string;
  name?: string;
}

interface OrderItem {
  product_name?: string | null;
  size?: string | null;
  quantity?: number | null;
  price?: number | null;
}

interface OrderForEmail {
  id: number | string;
  customer_first_name?: string | null;
  customer_last_name?: string | null;
  customer_email: string;
  subtotal?: number | null;
  order_items?: OrderItem[] | null;
}

function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * A price inside the HTML body, with the "R" kept on the same line as the
 * figure so the amount never wraps away from its symbol.
 */
function formatZARHtml(amount: number) {
  return formatZAR(amount).replace(" ", "&nbsp;");
}

export async function sendOrderConfirmationEmail(
  order: OrderForEmail
) {
  const apiKey = process.env.BREVO_API_KEY;

  if (!apiKey) {
    throw new Error("BREVO_API_KEY is not configured.");
  }

  const firstName =
    order.customer_first_name?.trim() || "there";

  const customerName = [
    order.customer_first_name,
    order.customer_last_name,
  ]
    .filter(Boolean)
    .join(" ");

  const items = order.order_items ?? [];

  const itemRows = items
    .map((item) => {
      const productName = escapeHtml(item.product_name);
      const size = escapeHtml(item.size || "—");
      const quantity = Number(item.quantity ?? 0);
      const price = Number(item.price ?? 0);

      return `
        <div style="margin-bottom:24px;">
          <div style="font-size:14px;color:#111111;">${productName}</div>
          <div style="font-size:12px;color:#999999;margin-top:3px;">
            Size&nbsp;${size}&nbsp;&nbsp;&middot;&nbsp;&nbsp;Qty&nbsp;${quantity}
          </div>
          <div style="font-size:14px;color:#111111;margin-top:4px;">
            ${formatZARHtml(price)}
          </div>
        </div>
      `;
    })
    .join("");

  const subtotal = Number(order.subtotal ?? 0);

  const logoPath = path.join(
    process.cwd(),
    "public",
    "logo-email.png"
  );
  const logoBase64 = readFileSync(logoPath).toString("base64");

  // The inline-image CID must match the attachment
  // name exactly for Gmail/Outlook to resolve it.
  const logoCid = "vuj-logo.png";

  const htmlContent = `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light only" />
        <title>VÚJ — Order Confirmation</title>
        <style>
          /* Keep the email light even in dark-mode clients */
          :root {
            color-scheme: light;
          }

          /* Gmail dark-mode overrides */
          [data-ogsc] body,
          [data-ogsc] body *,
          [data-ogsb] body,
          [data-ogsb] body * {
            background-color: #ffffff !important;
            color: #111111 !important;
            border-color: #e5e5e5 !important;
          }
          [data-ogsc] img,
          [data-ogsb] img {
            filter: none !important;
          }

          @media (prefers-color-scheme: dark) {
            body,
            .email-body,
            .email-container,
            .email-header,
            .email-content,
            .email-footer {
              background-color: #ffffff !important;
              color: #111111 !important;
            }
            img {
              filter: none !important;
            }
          }
        </style>
      </head>
      <body
        style="
          margin:0;
          padding:0;
          background-color:#ffffff;
          color:#111111;
          font-family:Arial,Helvetica,sans-serif;
        "
      >
        <table
          role="presentation"
          width="100%"
          cellpadding="0"
          cellspacing="0"
          border="0"
          class="email-body"
          bgcolor="#ffffff"
          style="background-color:#ffffff;"
        >
          <tr>
            <td align="center" style="padding:0;">
              <table
                role="presentation"
                width="100%"
                cellpadding="0"
                cellspacing="0"
                border="0"
                class="email-container"
                bgcolor="#ffffff"
                style="max-width:620px;width:100%;background-color:#ffffff;"
              >

                <!-- ===================== -->
                <!-- HEADER — WHITE BAND -->
                <!-- ===================== -->
                <tr>
                  <td
                    align="center"
                    bgcolor="#ffffff"
                    class="email-header"
                    style="
                      background-color:#ffffff;
                      padding:56px 24px 40px;
                    "
                  >
                    <img
                      src="cid:${logoCid}"
                      alt="VÚJ"
                      width="200"
                      height="161"
                      style="
                        display:block;
                        width:200px;
                        height:161px;
                        border:0;
                        outline:none;
                        text-decoration:none;
                      "
                    />
                  </td>
                </tr>

                <!-- ===================== -->
                <!-- CONTENT                -->
                <!-- ===================== -->
                <tr>
                  <td
                    align="left"
                    bgcolor="#ffffff"
                    class="email-content"
                    style="
                      background-color:#ffffff;
                      padding:8px 48px 0;
                      font-size:15px;
                      line-height:1.7;
                      color:#111111;
                    "
                  >
                    <h1 style="font-size:28px;font-weight:400;margin:0 0 24px;color:#111111;">
                      Thank you for your order.
                    </h1>

                    <p style="margin:0 0 12px;">
                      Hi ${escapeHtml(firstName)},
                    </p>

                    <p style="margin:0 0 32px;">
                      We've received your order and your payment has been confirmed.
                    </p>

                    <div style="font-size:14px;margin-bottom:32px;">
                      <strong>Order #${escapeHtml(order.id)}</strong>
                    </div>
                  </td>
                </tr>

                <!-- ORDER ITEMS -->
                <tr>
                  <td
                    align="left"
                    bgcolor="#ffffff"
                    style="
                      background-color:#ffffff;
                      padding:0 48px;
                      font-size:14px;
                      color:#111111;
                    "
                  >
                    <table
                      role="presentation"
                      width="100%"
                      cellpadding="0"
                      cellspacing="0"
                      border="0"
                      style="width:100%;border-collapse:collapse;"
                    >
                      <thead>
                        <tr>
                          <th style="padding:0 0 12px;text-align:left;font-weight:400;color:#111111;">Item</th>
                          <th style="padding:0 0 12px;text-align:center;font-weight:400;color:#111111;">Size</th>
                          <th style="padding:0 0 12px;text-align:center;font-weight:400;color:#111111;">Qty</th>
                          <th style="padding:0 0 12px;text-align:right;font-weight:400;color:#111111;">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${itemRows}
                      </tbody>
                    </table>

                    <div style="text-align:right;margin-top:24px;font-size:16px;color:#111111;">
                      <strong>Total&nbsp;&nbsp; ${formatZARHtml(subtotal)}</strong>
                    </div>

                    <p style="font-size:14px;line-height:1.7;margin:40px 0 0;color:#111111;">
                      We'll be in touch with further order updates.
                    </p>
                  </td>
                </tr>

                <!-- ===================== -->
                <!-- FOOTER                -->
                <!-- ===================== -->
                <tr>
                  <td
                    align="left"
                    bgcolor="#ffffff"
                    class="email-footer"
                    style="
                      background-color:#ffffff;
                      padding:48px 48px 56px;
                      font-size:12px;
                      line-height:1.6;
                      color:#777777;
                    "
                  >
                    <div style="border-top:1px solid #e5e5e5;padding-top:24px;">
                      <strong style="color:#111111;">VÚJ</strong><br />
                      Exclusively made in Cape Town.
                    </div>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  const textContent = [
    "VÚJ",
    "",
    `Thank you for your order, ${customerName || firstName}.`,
    "Your payment has been confirmed.",
    "",
    `Order #${order.id}`,
    "",
    ...items.map((item) =>
      `${item.product_name ?? "Item"} — Size ${item.size ?? "—"} — Qty ${item.quantity ?? 0} — ${formatZAR(Number(item.price ?? 0))}`
    ),
    "",
    `Total: ${formatZAR(subtotal)}`,
    "",
    "We'll be in touch with further order updates.",
    "",
    "VÚJ",
    "Exclusively made in Cape Town.",
  ].join("\n");

  const response = await fetch(
    "https://api.brevo.com/v3/smtp/email",
    {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: "VÚJ",
          email: "info@vujlabel.com",
        },
        replyTo: {
          name: "VÚJ",
          email: "info@vujlabel.com",
        },
        to: [
          {
            email: order.customer_email,
            name: customerName || undefined,
          } satisfies BrevoRecipient,
        ],
        subject: `VÚJ — Order #${order.id} confirmed`,
        htmlContent,
        textContent,
        attachment: [
          {
            name: logoCid,
            content: logoBase64,
            cid: logoCid,
          },
        ],
        tags: ["order-confirmation"],
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Brevo email failed (${response.status}): ${errorText}`
    );
  }

  return response.json();
}
