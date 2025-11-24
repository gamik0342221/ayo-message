globalThis.process ??= {}; globalThis.process.env ??= {};
import { a as getUserById, q as getUserStats } from '../../chunks/db_DFh0uUjb.mjs';
import { v as verifyToken, h as hasActiveSubscription, g as getSubscriptionLimits } from '../../chunks/auth_u7ZV1K0S.mjs';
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
    const user = getUserById(payload.userId);
    if (!user) {
      return new Response(JSON.stringify({ error: "User not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      });
    }
    const stats = getUserStats(payload.userId);
    const isActive = hasActiveSubscription(user);
    const isPremium = user.subscriptionType === "premium" && isActive;
    const limits = getSubscriptionLimits(user.subscriptionType, isPremium);
    return new Response(JSON.stringify({
      stats,
      limits,
      subscription: {
        type: user.subscriptionType,
        isPremium,
        isActive,
        expiry: user.subscriptionExpiry
      }
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Get stats error:", error);
    return new Response(JSON.stringify({ error: "Failed to get stats" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  GET
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
