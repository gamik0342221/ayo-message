globalThis.process ??= {}; globalThis.process.env ??= {};
import { o as updateUserSubscription } from '../../../chunks/db_sY694onh.mjs';
import crypto from 'crypto';
export { renderers } from '../../../renderers.mjs';

const CRYPTOBOT_TOKEN = "your_new_cryptobot_token_here";
const POST = async ({ request }) => {
  try {
    const signature = request.headers.get("crypto-pay-api-signature");
    const body = await request.text();
    const secret = crypto.createHash("sha256").update(CRYPTOBOT_TOKEN).digest();
    const checkString = JSON.stringify(JSON.parse(body));
    const hmac = crypto.createHmac("sha256", secret).update(checkString).digest("hex");
    if (signature !== hmac) {
      return new Response("Invalid signature", { status: 403 });
    }
    const data = JSON.parse(body);
    if (data.update_type === "invoice_paid") {
      const payload = JSON.parse(data.payload);
      const { userId, days, isPremium } = payload;
      updateUserSubscription(
        userId,
        isPremium ? "premium" : "basic",
        days
      );
      console.log(`Subscription activated for user ${userId}: ${days} days, premium: ${isPremium}`);
    }
    return new Response("OK", { status: 200 });
  } catch (error) {
    console.error("Webhook error:", error);
    return new Response("Error", { status: 500 });
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  POST
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
