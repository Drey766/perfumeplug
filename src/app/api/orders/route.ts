import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// ─── Supabase admin client (service-role key — bypasses RLS) ──────────────
// NEVER expose the service-role key on the client side.
// This route only runs on the server, so it is safe here.
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// ─── M-Pesa helpers ────────────────────────────────────────────────────────
async function getMpesaToken(): Promise<string> {
  const consumerKey = process.env.MPESA_CONSUMER_KEY!;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET!;
  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");

  const res = await fetch(
    "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
    { headers: { Authorization: `Basic ${auth}` } }
  );
  const data = await res.json();
  return data.access_token as string;
}

async function initiateStkPush({
  phone,
  amount,
  orderId,
}: {
  phone: string;
  amount: number;
  orderId: string;
}): Promise<{ CheckoutRequestID?: string; error?: string }> {
  try {
    const token = await getMpesaToken();
    const shortcode = process.env.MPESA_SHORTCODE!;
    const passkey = process.env.MPESA_PASSKEY!;
    const callbackUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/api/mpesa/callback`;

    const timestamp = new Date()
      .toISOString()
      .replace(/[^0-9]/g, "")
      .slice(0, 14);
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");

    // Normalise phone: 0712... → 254712...
    const normalised = phone.replace(/^0/, "254").replace(/\s/g, "");

    const body = {
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.round(amount),
      PartyA: normalised,
      PartyB: shortcode,
      PhoneNumber: normalised,
      CallBackURL: callbackUrl,
      AccountReference: orderId,
      TransactionDesc: `Perfume Plug Kenya Order ${orderId}`,
    };

    const res = await fetch(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );
    const data = await res.json();
    return { CheckoutRequestID: data.CheckoutRequestID };
  } catch (err) {
    console.error("M-Pesa STK Push error:", err);
    return { error: "M-Pesa request failed" };
  }
}

// ─── WhatsApp notification via WhatsApp Business API (optional) ─────────────
// Falls back to a simple console.log if env vars are not set.
async function sendWhatsAppNotification(orderSummary: string) {
  const token = process.env.WHATSAPP_API_TOKEN;
  const to = process.env.WHATSAPP_OWNER_NUMBER;   // Owner's number: 254712...
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !to || !phoneNumberId) {
    console.log("WhatsApp env vars not set — skipping notification");
    return;
  }

  try {
    await fetch(
      `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to,
          type: "text",
          text: { body: orderSummary },
        }),
      }
    );
  } catch (err) {
    console.error("WhatsApp notification error:", err);
  }
}

// ─── POST /api/orders ───────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customer_name,
      customer_email,
      customer_phone,
      county,
      town,
      address,
      items,
      subtotal,
      shipping_fee,
      total,
    } = body;

    // Basic validation
    if (!customer_name || !customer_phone || !county || !town || !address || !items?.length) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 1. Insert the order
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert({
        customer_name,
        customer_email: customer_email ?? null,
        customer_phone,
        county,
        town,
        address,
        items,                  // Stored as JSONB
        subtotal,
        shipping_fee,
        total,
        status: "pending",
        payment_status: "pending",
      })
      .select("id")
      .single();

    if (orderError) {
      console.error("Order insert error:", orderError);
      return NextResponse.json({ error: "Failed to save order" }, { status: 500 });
    }

    const orderId = (order as { id: string }).id;

    // 2. Trigger M-Pesa STK Push
    const mpesa = await initiateStkPush({
      phone: customer_phone,
      amount: total,
      orderId,
    });

    if (mpesa.CheckoutRequestID) {
      // Store the checkout request ID so the callback can match it
      await supabaseAdmin
        .from("orders")
        .update({ mpesa_checkout_id: mpesa.CheckoutRequestID })
        .eq("id", orderId);
    }

    // 3. Send WhatsApp notification to shop owner
    const itemsSummary = (items as Array<{ product: { name: string }; quantity: number }>)
      .map((i) => `• ${i.product.name} ×${i.quantity}`)
      .join("\n");

    await sendWhatsAppNotification(
      `🛍️ New Order — ${orderId}\n` +
        `Customer: ${customer_name} · ${customer_phone}\n` +
        `Delivery: ${town}, ${county}\n` +
        `Items:\n${itemsSummary}\n` +
        `Total: KSh ${total.toLocaleString()}\n` +
        `Status: Awaiting M-Pesa payment`
    );

    return NextResponse.json({ order_id: orderId, mpesa_checkout_id: mpesa.CheckoutRequestID });
  } catch (err) {
    console.error("Order API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ─── GET /api/orders — admin: list all orders ─────────────────────────────
export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ orders: data });
}
