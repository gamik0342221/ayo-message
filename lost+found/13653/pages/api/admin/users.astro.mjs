globalThis.process ??= {}; globalThis.process.env ??= {};
import { c as getAllUsers, u as updateUserSubscription, r as removeUserSubscription, a as getUserById } from '../../../chunks/db_DFh0uUjb.mjs';
import { v as verifyToken } from '../../../chunks/auth_u7ZV1K0S.mjs';
export { renderers } from '../../../renderers.mjs';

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
    if (!payload || !payload.isAdmin) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403,
        headers: { "Content-Type": "application/json" }
      });
    }
    const users = getAllUsers();
    return new Response(JSON.stringify({ users }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Get users error:", error);
    return new Response(JSON.stringify({ error: "Failed to get users" }), {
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
    if (!payload || !payload.isAdmin) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403,
        headers: { "Content-Type": "application/json" }
      });
    }
    const { userId, action, subscriptionType, days } = await request.json();
    if (!userId || !action) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    if (action === "add") {
      if (!subscriptionType || !days) {
        return new Response(JSON.stringify({ error: "Subscription type and days required" }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
      updateUserSubscription(userId, subscriptionType, days);
    } else if (action === "remove") {
      removeUserSubscription(userId);
    } else {
      return new Response(JSON.stringify({ error: "Invalid action" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    const updatedUser = getUserById(userId);
    return new Response(JSON.stringify({ user: updatedUser }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Update user subscription error:", error);
    return new Response(JSON.stringify({ error: "Failed to update subscription" }), {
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
