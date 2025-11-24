globalThis.process ??= {}; globalThis.process.env ??= {};
import { v as verifyToken } from '../../../chunks/auth_1X8ElgLZ.mjs';
import { c as getTelegramAccountById, j as getDb } from '../../../chunks/db_sY694onh.mjs';
import { s as sessionsExports, t as telegramExports } from '../../../chunks/index_D8eSdHaF.mjs';
export { renderers } from '../../../renderers.mjs';

const authClients = /* @__PURE__ */ new Map();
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
    const { accountId, step, phone, phoneCode, password } = await request.json();
    const account = getTelegramAccountById(accountId);
    if (!account || account.userId !== payload.userId) {
      return new Response(JSON.stringify({ error: "Account not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      });
    }
    if (step === "sendCode") {
      const session = new sessionsExports.StringSession("");
      const client = new telegramExports.TelegramClient(
        session,
        parseInt(account.apiId),
        account.apiHash,
        { connectionRetries: 5 }
      );
      await client.connect();
      const result = await client.sendCode(
        {
          apiId: parseInt(account.apiId),
          apiHash: account.apiHash
        },
        phone || account.phone
      );
      const authKey = `${accountId}_${Date.now()}`;
      authClients.set(authKey, {
        client,
        phoneCodeHash: result.phoneCodeHash
      });
      setTimeout(() => {
        authClients.delete(authKey);
      }, 5 * 60 * 1e3);
      return new Response(JSON.stringify({
        success: true,
        authKey,
        message: "Code sent to your Telegram"
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }
    if (step === "confirmCode") {
      const { authKey } = await request.json();
      const authData = authClients.get(authKey);
      if (!authData) {
        return new Response(JSON.stringify({ error: "Authorization session expired" }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
      try {
        await authData.client.invoke(
          new (await import('../../../chunks/index_B4ldq1pR.mjs').then(n => n.i)).Api.auth.SignIn({
            phoneNumber: phone || account.phone,
            phoneCodeHash: authData.phoneCodeHash,
            phoneCode
          })
        );
        const sessionString = authData.client.session.save();
        getDb().prepare(`
          UPDATE telegram_accounts 
          SET sessionString = ? 
          WHERE id = ?
        `).run(sessionString, accountId);
        authClients.delete(authKey);
        return new Response(JSON.stringify({
          success: true,
          message: "Authorization successful"
        }), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      } catch (error) {
        if (error.errorMessage === "SESSION_PASSWORD_NEEDED") {
          return new Response(JSON.stringify({
            success: false,
            needPassword: true,
            message: "Two-factor authentication password required"
          }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
          });
        }
        return new Response(JSON.stringify({
          error: error.message || "Invalid code"
        }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
    }
    if (step === "confirmPassword") {
      const { authKey } = await request.json();
      const authData = authClients.get(authKey);
      if (!authData) {
        return new Response(JSON.stringify({ error: "Authorization session expired" }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
      try {
        await authData.client.invoke(
          new (await import('../../../chunks/index_B4ldq1pR.mjs').then(n => n.i)).Api.auth.CheckPassword({
            password: await (await import('../../../chunks/Password_C63aAMw7.mjs').then(n => n.P)).computeCheck(
              await authData.client.invoke(
                new (await import('../../../chunks/index_B4ldq1pR.mjs').then(n => n.i)).Api.account.GetPassword()
              ),
              password
            )
          })
        );
        const sessionString = authData.client.session.save();
        getDb().prepare(`
          UPDATE telegram_accounts 
          SET sessionString = ? 
          WHERE id = ?
        `).run(sessionString, accountId);
        authClients.delete(authKey);
        return new Response(JSON.stringify({
          success: true,
          message: "Authorization successful"
        }), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      } catch (error) {
        return new Response(JSON.stringify({
          error: error.message || "Invalid password"
        }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
    }
    return new Response(JSON.stringify({ error: "Invalid step" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Authorization error:", error);
    return new Response(JSON.stringify({ error: "Authorization failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  POST
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
