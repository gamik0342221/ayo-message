globalThis.process ??= {}; globalThis.process.env ??= {};
import { renderers } from './renderers.mjs';
import { c as createExports, s as serverEntrypointModule } from './chunks/_@astrojs-ssr-adapter_BNdE9DIu.mjs';
import { manifest } from './manifest_BSRZDOj6.mjs';

const serverIslandMap = new Map();;

const _page0 = () => import('./pages/_image.astro.mjs');
const _page1 = () => import('./pages/api/accounts/authorize.astro.mjs');
const _page2 = () => import('./pages/api/accounts/dialogs.astro.mjs');
const _page3 = () => import('./pages/api/accounts/_id_.astro.mjs');
const _page4 = () => import('./pages/api/accounts.astro.mjs');
const _page5 = () => import('./pages/api/admin/users.astro.mjs');
const _page6 = () => import('./pages/api/auth/login.astro.mjs');
const _page7 = () => import('./pages/api/auth/me.astro.mjs');
const _page8 = () => import('./pages/api/auth/register.astro.mjs');
const _page9 = () => import('./pages/api/campaigns/_id_.astro.mjs');
const _page10 = () => import('./pages/api/campaigns.astro.mjs');
const _page11 = () => import('./pages/api/chats/_id_.astro.mjs');
const _page12 = () => import('./pages/api/chats.astro.mjs');
const _page13 = () => import('./pages/api/payment/create-invoice.astro.mjs');
const _page14 = () => import('./pages/api/payment/webhook.astro.mjs');
const _page15 = () => import('./pages/api/stats.astro.mjs');
const _page16 = () => import('./pages/index.astro.mjs');
const pageMap = new Map([
    ["node_modules/@astrojs/cloudflare/dist/entrypoints/image-endpoint.js", _page0],
    ["src/pages/api/accounts/authorize.ts", _page1],
    ["src/pages/api/accounts/dialogs.ts", _page2],
    ["src/pages/api/accounts/[id].ts", _page3],
    ["src/pages/api/accounts/index.ts", _page4],
    ["src/pages/api/admin/users.ts", _page5],
    ["src/pages/api/auth/login.ts", _page6],
    ["src/pages/api/auth/me.ts", _page7],
    ["src/pages/api/auth/register.ts", _page8],
    ["src/pages/api/campaigns/[id].ts", _page9],
    ["src/pages/api/campaigns/index.ts", _page10],
    ["src/pages/api/chats/[id].ts", _page11],
    ["src/pages/api/chats/index.ts", _page12],
    ["src/pages/api/payment/create-invoice.ts", _page13],
    ["src/pages/api/payment/webhook.ts", _page14],
    ["src/pages/api/stats.ts", _page15],
    ["src/pages/index.astro", _page16]
]);

const _manifest = Object.assign(manifest, {
    pageMap,
    serverIslandMap,
    renderers,
    actions: () => import('./_noop-actions.mjs'),
    middleware: () => import('./_astro-internal_middleware.mjs')
});
const _args = undefined;
const _exports = createExports(_manifest);
const __astrojsSsrVirtualEntry = _exports.default;
const _start = 'start';
if (Object.prototype.hasOwnProperty.call(serverEntrypointModule, _start)) {
	serverEntrypointModule[_start](_manifest, _args);
}

export { __astrojsSsrVirtualEntry as default, pageMap };
