import { NextRequest } from "next/server";
import nodemailer from "nodemailer";

function escape_html(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: NextRequest) {
  try {
    const { email, name, subject, message } = await request.json();

    if (!email || !name) {
      return Response.json({ error: "Name and email required" }, { status: 400 });
    }

    const safe_name = escape_html(String(name));
    const safe_email = escape_html(String(email));
    const safe_subject = subject ? escape_html(String(subject)) : "Portfolio Inquiry";
    const safe_message = message
      ? escape_html(String(message)).replace(/\n/g, "<br/>")
      : "";

    // Validate environment variables
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = process.env.SMTP_PORT;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const notifyTo = process.env.NOTIFICATION_EMAIL || "mohitkumawat23564@gmail.com";

    if (!smtpHost || !smtpPort || !smtpUser || !smtpPass) {
      console.error("Missing SMTP configuration");
      return Response.json({ error: "Email service not configured" }, { status: 500 });
    }

    // Create transporter with environment variables
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(smtpPort),
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    // Send inquiry notification to portfolio owner
    await transporter.sendMail({
      from: `"Mohit Kumawat - Portfolio" <${smtpUser}>`,
      replyTo: String(email),
      to: notifyTo,
      subject: `[${safe_subject}] New inquiry from ${safe_name}`,
      html: `
        <h2>New Contact Inquiry</h2>
        <p><strong>Name:</strong> ${safe_name}</p>
        <p><strong>Email:</strong> ${safe_email}</p>
        <p><strong>Topic:</strong> ${safe_subject}</p>
        ${safe_message ? `<p><strong>Message:</strong><br/>${safe_message}</p>` : ""}
        <hr>
        <p style="color:#666;font-size:12px;">From mohitkumawat.in</p>
      `,
    });

    // Send confirmation email to the user
    await transporter.sendMail({
      from: `"Mohit Kumawat" <${smtpUser}>`,
      to: email,
      subject: "Thanks for reaching out!",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
          <h1 style="color:#000;">Hey ${safe_name}!</h1>
          <p>Thanks for getting in touch regarding <strong>${safe_subject}</strong>. I've received your message and will get back to you within 24 hours.</p>
          <p>In the meantime, feel free to connect with me on <a href="https://wa.me/919772777565" style="color:#25D366;">WhatsApp</a>.</p>
          <p>Best,<br><strong>Mohit Kumawat</strong></p>
          <hr style="border:none;border-top:1px solid #eee;margin:20px 0;">
          <p style="color:#666;font-size:12px;">Software Developer | <a href="https://mohitkumawat.in">mohitkumawat.in</a></p>
        </div>
      `,
    });

    return Response.json({ success: true });
  } catch (error: unknown) {
    const details = error instanceof Error ? error.message : "Unknown error";
    console.error("Email error:", error);
    return Response.json({ error: "Failed to send", details }, { status: 500 });
  }
}
