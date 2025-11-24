globalThis.process ??= {}; globalThis.process.env ??= {};
import { k as getUserTelegramAccounts, b as getUserById, m as addTelegramAccount } from '../../chunks/db_sY694onh.mjs';
import { v as verifyToken, h as hasActiveSubscription, g as getSubscriptionLimits } from '../../chunks/auth_1X8ElgLZ.mjs';
export { renderers } from '../../renderers.mjs';

const GET = async ({ request }) => {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }
    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    if (!payload) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }
    const accounts = getUserTelegramAccounts(payload.userId);
    return new Response(JSON.stringify({ accounts }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Get accounts error:", error);
    return new Response(JSON.stringify({ error: "Failed to get accounts" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};
const POST = async ({ request }) => {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }
    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    if (!payload) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }
    const user = getUserById(payload.userId);
    if (!user) {
      return new Response(JSON.stringify({ error: "User not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      });
    }
    const isActive = hasActiveSubscription(user);
    const isPremium = user.subscriptionType === "premium" && isActive;
    const limits = getSubscriptionLimits(user.subscriptionType, isPremium);
    const currentAccounts = getUserTelegramAccounts(payload.userId);
    if (limits.maxAccounts !== -1 && currentAccounts.length >= limits.maxAccounts) {
      return new Response(JSON.stringify({
        error: `You have reached the maximum number of accounts (${limits.maxAccounts}). Upgrade to add more.`
      }), {
        status: 403,
        headers: { "Content-Type": "application/json" }
      });
    }
    const { phone, apiId, apiHash, sessionString, name } = await request.json();
    if (!phone || !apiId || !apiHash || !name) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    const account = addTelegramAccount(
      payload.userId,
      phone,
      apiId,
      apiHash,
      sessionString || "",
      name
    );
    if (!account) {
      return new Response(JSON.stringify({ error: "Failed to add account" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }
    return new Response(JSON.stringify({ account }), {
      status: 201,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Add account error:", error);
    return new Response(JSON.stringify({ error: "Failed to add account" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  GET,
  POST
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
