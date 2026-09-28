import { NextRequest } from "next/server";
import Razorpay from "razorpay";

// Create order for support donation using environment credentials
export async function POST(request: NextRequest) {
  try {
    const key_id = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_KEY_SECRET;

    if (!key_id || !key_secret) {
      console.error("Missing Razorpay credentials");
      return Response.json({ error: "Payment service not configured" }, { status: 500 });
    }

    const razorpay = new Razorpay({
      key_id,
      key_secret,
    });

    const { amount, name, email } = await request.json();

    // Enforce minimum support amount of 10 INR
    if (!amount || amount < 10) {
      return Response.json({ error: "Minimum support amount is 10." }, { status: 400 });
    }

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `sup_${Date.now()}`,
      notes: { name: name || "Anonymous", email: email || "", type: "support" },
    });

    return Response.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: key_id,
    });
  } catch (err: any) {
    console.error("Razorpay error:", err);
    return Response.json({ error: "Failed to create order" }, { status: 500 });
  }
}
