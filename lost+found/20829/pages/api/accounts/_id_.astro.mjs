globalThis.process ??= {}; globalThis.process.env ??= {};
import { l as deleteTelegramAccount } from '../../../chunks/db_sY694onh.mjs';
import { v as verifyToken } from '../../../chunks/auth_1X8ElgLZ.mjs';
export { renderers } from '../../../renderers.mjs';

const DELETE = async ({ request, params }) => {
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
    const accountId = parseInt(params.id || "0");
    const success = deleteTelegramAccount(accountId, payload.userId);
    if (!success) {
      return new Response(JSON.stringify({ error: "Account not found or unauthorized" }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      });
    }
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Delete account error:", error);
    return new Response(JSON.stringify({ error: "Failed to delete account" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  DELETE
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
