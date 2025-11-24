globalThis.process ??= {}; globalThis.process.env ??= {};
import { o as getUserChats, a as getUserById, p as addChat } from '../../chunks/db_DFh0uUjb.mjs';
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
    const chats = getUserChats(payload.userId);
    return new Response(JSON.stringify({ chats }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Get chats error:", error);
    return new Response(JSON.stringify({ error: "Failed to get chats" }), {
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
    const currentChats = getUserChats(payload.userId);
    if (limits.maxChats !== -1 && currentChats.length >= limits.maxChats) {
      return new Response(JSON.stringify({
        error: `You have reached the maximum number of chats (${limits.maxChats}). Upgrade to add more.`
      }), {
        status: 403,
        headers: { "Content-Type": "application/json" }
      });
    }
    const { chatId, chatName, chatType } = await request.json();
    if (!chatId || !chatName || !chatType) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    const chat = addChat(payload.userId, chatId, chatName, chatType);
    if (!chat) {
      return new Response(JSON.stringify({ error: "Chat already exists or failed to add" }), {
        status: 409,
        headers: { "Content-Type": "application/json" }
      });
    }
    return new Response(JSON.stringify({ chat }), {
      status: 201,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Add chat error:", error);
    return new Response(JSON.stringify({ error: "Failed to add chat" }), {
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
