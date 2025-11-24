globalThis.process ??= {}; globalThis.process.env ??= {};
import { q as createUser } from '../../../chunks/db_sY694onh.mjs';
import { c as hashPassword, b as generateToken } from '../../../chunks/auth_1X8ElgLZ.mjs';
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
    if (username.length < 3 || password.length < 6) {
      return new Response(JSON.stringify({ error: "Username must be at least 3 characters, password at least 6" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    const hashedPassword = hashPassword(password);
    const user = createUser(username, hashedPassword);
    if (!user) {
      return new Response(JSON.stringify({ error: "Username already exists" }), {
        status: 409,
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
      status: 201,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Registration error:", error);
    return new Response(JSON.stringify({ error: "Registration failed" }), {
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
