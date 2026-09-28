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
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature, name, email, amount } = await request.json();

    const key_secret = process.env.RAZORPAY_KEY_SECRET;
    if (!key_secret) {
      console.error("Missing RAZORPAY_KEY_SECRET");
      return Response.json({ error: "Payment verification service not configured" }, { status: 500 });
    }

    const expectedSignature = crypto
      .createHmac("sha256", key_secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return Response.json({ error: "Invalid signature" }, { status: 400 });
    }

    const transporter = getTransporter();
    const notificationEmail = process.env.NOTIFICATION_EMAIL || "mohitkumawat23564@gmail.com";
    const senderEmail = process.env.SMTP_USER || "mohitkumawat23564@gmail.com";

    // Send thank you email to supporter if email is provided and SMTP is configured
    if (transporter && email) {
      try {
        await transporter.sendMail({
          from: `"Mohit Kumawat" <${senderEmail}>`,
          to: email,
          subject: "Thank you for your support!",
          html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
              <h1 style="color:#000;">Thank you, ${name || "friend"}! 🙏</h1>
              <p>Your support of ₹${amount} means the world to me. It helps me keep building and creating.</p>
              <p>I truly appreciate your generosity and belief in my work.</p>
              <p>Best,<br><strong>Mohit Kumawat</strong></p>
              <hr style="border:none;border-top:1px solid #eee;margin:20px 0;">
              <p style="color:#666;font-size:12px;">Payment ID: ${razorpay_payment_id}</p>
            </div>
          `,
        });
      } catch (mailErr) {
        console.warn("Could not dispatch supporter email:", mailErr);
      }
    }

    // Notify repository owner
    if (transporter) {
      try {
        await transporter.sendMail({
          from: `"Portfolio Support" <${senderEmail}>`,
          to: notificationEmail,
          subject: `New support: ₹${amount} from ${name || "Anonymous"}`,
          html: `
            <h2>New Support Payment</h2>
            <p><strong>Amount:</strong> ₹${amount}</p>
            <p><strong>Name:</strong> ${name || "Anonymous"}</p>
            <p><strong>Email:</strong> ${email || "N/A"}</p>
            <p><strong>Payment ID:</strong> ${razorpay_payment_id}</p>
            <p><strong>Order ID:</strong> ${razorpay_order_id}</p>
          `,
        });
      } catch (notifyErr) {
        console.warn("Could not dispatch notification email:", notifyErr);
      }
    }

    return Response.json({ success: true });
  } catch (error: any) {
    console.error("Verify error:", error);
    return Response.json({ error: "Verification failed" }, { status: 500 });
  }
}
