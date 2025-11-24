globalThis.process ??= {}; globalThis.process.env ??= {};
import { a as getCampaignById, u as updateCampaignStatus, s as deleteCampaign } from '../../../chunks/db_sY694onh.mjs';
import { v as verifyToken } from '../../../chunks/auth_1X8ElgLZ.mjs';
export { renderers } from '../../../renderers.mjs';

const PATCH = async ({ request, params }) => {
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
    const campaignId = parseInt(params.id || "0");
    const campaign = getCampaignById(campaignId);
    if (!campaign || campaign.userId !== payload.userId) {
      return new Response(JSON.stringify({ error: "Campaign not found or unauthorized" }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      });
    }
    const { status } = await request.json();
    if (!["active", "paused", "completed", "cancelled"].includes(status)) {
      return new Response(JSON.stringify({ error: "Invalid status" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    updateCampaignStatus(campaignId, status);
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Update campaign error:", error);
    return new Response(JSON.stringify({ error: "Failed to update campaign" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};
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
    const campaignId = parseInt(params.id || "0");
    const success = deleteCampaign(campaignId, payload.userId);
    if (!success) {
      return new Response(JSON.stringify({ error: "Campaign not found or unauthorized" }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      });
    }
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Delete campaign error:", error);
    return new Response(JSON.stringify({ error: "Failed to delete campaign" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  DELETE,
  PATCH
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
