globalThis.process ??= {}; globalThis.process.env ??= {};
import { v as verifyToken } from '../../../chunks/auth_1X8ElgLZ.mjs';
import { k as getUserTelegramAccounts } from '../../../chunks/db_sY694onh.mjs';
import { t as telegramService } from '../../../chunks/telegram-service_B0_CI95M.mjs';
export { renderers } from '../../../renderers.mjs';

const GET = async ({ request, url }) => {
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
    const accountId = url.searchParams.get("accountId");
    if (!accountId) {
      return new Response(JSON.stringify({ error: "Account ID required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    const accounts = getUserTelegramAccounts(payload.userId);
    const account = accounts.find((a) => a.id === parseInt(accountId));
    if (!account) {
      return new Response(JSON.stringify({ error: "Account not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      });
    }
    if (!telegramService.isSessionActive(account.id)) {
      const initialized = await telegramService.initSession(
        account.id,
        account.apiId,
        account.apiHash,
        account.sessionString
      );
      if (!initialized) {
        return new Response(JSON.stringify({
          error: "Failed to connect. Please re-authorize your account."
        }), {
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
    }
    const dialogs = await telegramService.getDialogs(account.id);
    return new Response(JSON.stringify({ dialogs }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Get dialogs error:", error);
    return new Response(JSON.stringify({
      error: error.message || "Failed to get dialogs"
    }), {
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
