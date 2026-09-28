import { NextRequest } from "next/server";
import crypto from "crypto";
import nodemailer from "nodemailer";

// Helper to create mail transporter if SMTP environment variables are configured
function getTransporter() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }
  return null;
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("Missing RAZORPAY_WEBHOOK_SECRET");
    return Response.json({ error: "Webhook service not configured" }, { status: 500 });
  }

  const body = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!signature) {
    return Response.json({ error: "Missing signature" }, { status: 400 });
  }

  const expectedSignature = crypto
    .createHmac("sha256", webhookSecret)
    .update(body)
    .digest("hex");

  if (expectedSignature !== signature) {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(body);
  console.log("Portfolio webhook event:", event.event);

  if (event.event === "payment.captured") {
    const payment = event.payload.payment.entity;
    const email = payment.email || payment.notes?.email;
    const name = payment.notes?.name || "Supporter";
    const amount = payment.amount / 100;

    const transporter = getTransporter();
    const notificationEmail = process.env.NOTIFICATION_EMAIL || "mohitkumawat23564@gmail.com";
    const senderEmail = process.env.SMTP_USER || "mohitkumawat23564@gmail.com";

    if (transporter && email) {
      try {
        await transporter.sendMail({
          from: `"Mohit Kumawat" <${senderEmail}>`,
          to: email,
          subject: "Thank you for your support! 🙏",
          html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
              <h1 style="color:#000;">Thank you, ${name}! 🎉</h1>
              <p>Your support of ₹${amount} has been received successfully.</p>
              <p>It means a lot and helps me keep building and creating amazing things.</p>
              <p>Best,<br><strong>Mohit Kumawat</strong></p>
              <hr style="border:none;border-top:1px solid #eee;margin:20px 0;">
              <p style="color:#666;font-size:12px;">Payment ID: ${payment.id}</p>
            </div>
          `,
        });
      } catch (mailErr) {
        console.warn("Could not dispatch webhook supporter email:", mailErr);
      }
    }

    if (transporter) {
      try {
        await transporter.sendMail({
          from: `"Portfolio Webhook" <${senderEmail}>`,
          to: notificationEmail,
          subject: `💰 New support: ₹${amount} from ${name}`,
          html: `
            <h2>Payment Captured</h2>
            <p><strong>Amount:</strong> ₹${amount}</p>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email || "N/A"}</p>
            <p><strong>Payment ID:</strong> ${payment.id}</p>
            <p><strong>Method:</strong> ${payment.method}</p>
          `,
        });
      } catch (notifyErr) {
        console.warn("Could not dispatch webhook notification email:", notifyErr);
      }
    }
  }

  return Response.json({ received: true });
}
