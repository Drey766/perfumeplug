import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// ─── Supabase admin client ─────────────────────────────────────────────────
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// ─── POST /api/mpesa/callback ──────────────────────────────────────────────
// Safaricom sends a POST to this URL after the user responds to the STK push.
// Payload structure:
// {
//   Body: {
//     stkCallback: {
//       MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc,
//       CallbackMetadata: { Item: [...] }
//     }
//   }
// }
export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const stkCallback = payload?.Body?.stkCallback;

    if (!stkCallback) {
      return NextResponse.json({ error: "Invalid callback payload" }, { status: 400 });
    }

    const { CheckoutRequestID, ResultCode, ResultDesc } = stkCallback;

    // ResultCode 0 = success; anything else = failure / cancellation
    const paid = ResultCode === 0;

    // Find the order with this CheckoutRequestID
    const { data: order, error: findError } = await supabaseAdmin
      .from("orders")
      .select("id, total, customer_name, customer_phone")
      .eq("mpesa_checkout_id", CheckoutRequestID)
      .single();

    if (findError || !order) {
      console.warn("Callback: no order found for CheckoutRequestID", CheckoutRequestID);
      // Safaricom expects a 200 response regardless — never return a non-200 to Safaricom
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    // Update the order's payment_status
    await supabaseAdmin
      .from("orders")
      .update({
        payment_status: paid ? "paid" : "failed",
        status: paid ? "confirmed" : "cancelled",
      })
      .eq("id", (order as { id: string }).id);

    if (paid) {
      // Extract M-Pesa transaction metadata if available
      const items: Array<{ Name: string; Value: unknown }> = stkCallback.CallbackMetadata?.Item ?? [];
      const getMeta = (name: string) => items.find((i) => i.Name === name)?.Value;
      const mpesaCode = getMeta("MpesaReceiptNumber");
      const amountPaid = getMeta("Amount");

      console.log(`✅ Payment confirmed: Order ${(order as { id: string }).id} · Code: ${mpesaCode} · KSh ${amountPaid}`);

      // You can send a WhatsApp confirmation to the customer here if you have the Business API set up.
      // Example: sendWhatsAppToCustomer(order.customer_phone, mpesaCode, amountPaid)
    } else {
      console.log(`❌ Payment failed: Order ${(order as { id: string }).id} · Reason: ${ResultDesc}`);
    }

    // Safaricom requires a 200 response with this body structure
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  } catch (err) {
    console.error("M-Pesa callback error:", err);
    // Still return 200 to Safaricom
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }
}
