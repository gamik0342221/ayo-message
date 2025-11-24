globalThis.process ??= {}; globalThis.process.env ??= {};
import { p as getUserByUsername } from '../../../chunks/db_sY694onh.mjs';
import { a as verifyPassword, b as generateToken } from '../../../chunks/auth_1X8ElgLZ.mjs';
export { renderers } from '../../../renderers.mjs';

const POST = async ({ request }) => {
  try {
    const { username, password } = await request.json();
    if (!username || !password) {
      return new Response(JSON.stringify({ error: "Username and password required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    const user = getUserByUsername(username);
    if (!user) {
      return new Response(JSON.stringify({ error: "Invalid credentials" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }
    if (!verifyPassword(password, user.password)) {
      return new Response(JSON.stringify({ error: "Invalid credentials" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }
    const token = generateToken({
      userId: user.id,
      username: user.username,
      isAdmin: user.isAdmin === 1
    });
    return new Response(JSON.stringify({
      token,
      user: {
        id: user.id,
        username: user.username,
        isAdmin: user.isAdmin === 1,
        subscriptionType: user.subscriptionType,
        subscriptionExpiry: user.subscriptionExpiry
      }
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Login error:", error);
    return new Response(JSON.stringify({ error: "Login failed" }), {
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
