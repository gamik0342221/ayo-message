globalThis.process ??= {}; globalThis.process.env ??= {};
import { v as decodeKey } from './chunks/astro/server_BVfubdnJ.mjs';
import './chunks/astro-designed-error-pages_Dimdb9Fx.mjs';
import { N as NOOP_MIDDLEWARE_FN } from './chunks/noop-middleware_Ci2ylb4X.mjs';

function sanitizeParams(params) {
  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => {
      if (typeof value === "string") {
        return [key, value.normalize().replace(/#/g, "%23").replace(/\?/g, "%3F")];
      }
      return [key, value];
    })
  );
}
function getParameter(part, params) {
  if (part.spread) {
    return params[part.content.slice(3)] || "";
  }
  if (part.dynamic) {
    if (!params[part.content]) {
      throw new TypeError(`Missing parameter: ${part.content}`);
    }
    return params[part.content];
  }
  return part.content.normalize().replace(/\?/g, "%3F").replace(/#/g, "%23").replace(/%5B/g, "[").replace(/%5D/g, "]");
}
function getSegment(segment, params) {
  const segmentPath = segment.map((part) => getParameter(part, params)).join("");
  return segmentPath ? "/" + segmentPath : "";
}
function getRouteGenerator(segments, addTrailingSlash) {
  return (params) => {
    const sanitizedParams = sanitizeParams(params);
    let trailing = "";
    if (addTrailingSlash === "always" && segments.length) {
      trailing = "/";
    }
    const path = segments.map((segment) => getSegment(segment, sanitizedParams)).join("") + trailing;
    return path || "/";
  };
}

function deserializeRouteData(rawRouteData) {
  return {
    route: rawRouteData.route,
    type: rawRouteData.type,
    pattern: new RegExp(rawRouteData.pattern),
    params: rawRouteData.params,
    component: rawRouteData.component,
    generate: getRouteGenerator(rawRouteData.segments, rawRouteData._meta.trailingSlash),
    pathname: rawRouteData.pathname || void 0,
    segments: rawRouteData.segments,
    prerender: rawRouteData.prerender,
    redirect: rawRouteData.redirect,
    redirectRoute: rawRouteData.redirectRoute ? deserializeRouteData(rawRouteData.redirectRoute) : void 0,
    fallbackRoutes: rawRouteData.fallbackRoutes.map((fallback) => {
      return deserializeRouteData(fallback);
    }),
    isIndex: rawRouteData.isIndex,
    origin: rawRouteData.origin
  };
}

function deserializeManifest(serializedManifest) {
  const routes = [];
  for (const serializedRoute of serializedManifest.routes) {
    routes.push({
      ...serializedRoute,
      routeData: deserializeRouteData(serializedRoute.routeData)
    });
    const route = serializedRoute;
    route.routeData = deserializeRouteData(serializedRoute.routeData);
  }
  const assets = new Set(serializedManifest.assets);
  const componentMetadata = new Map(serializedManifest.componentMetadata);
  const inlinedScripts = new Map(serializedManifest.inlinedScripts);
  const clientDirectives = new Map(serializedManifest.clientDirectives);
  const serverIslandNameMap = new Map(serializedManifest.serverIslandNameMap);
  const key = decodeKey(serializedManifest.key);
  return {
    // in case user middleware exists, this no-op middleware will be reassigned (see plugin-ssr.ts)
    middleware() {
      return { onRequest: NOOP_MIDDLEWARE_FN };
    },
    ...serializedManifest,
    assets,
    componentMetadata,
    inlinedScripts,
    clientDirectives,
    routes,
    serverIslandNameMap,
    key
  };
}

const manifest = deserializeManifest({"hrefRoot":"file:///app/","cacheDir":"file:///app/node_modules/.astro/","outDir":"file:///app/dist/","srcDir":"file:///app/src/","publicDir":"file:///app/public/","buildClientDir":"file:///app/dist/","buildServerDir":"file:///app/dist/_worker.js/","adapterName":"@astrojs/cloudflare","routes":[{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"type":"page","component":"_server-islands.astro","params":["name"],"segments":[[{"content":"_server-islands","dynamic":false,"spread":false}],[{"content":"name","dynamic":true,"spread":false}]],"pattern":"^\\/_server-islands\\/([^/]+?)\\/?$","prerender":false,"isIndex":false,"fallbackRoutes":[],"route":"/_server-islands/[name]","origin":"internal","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"type":"endpoint","isIndex":false,"route":"/_image","pattern":"^\\/_image\\/?$","segments":[[{"content":"_image","dynamic":false,"spread":false}]],"params":[],"component":"node_modules/@astrojs/cloudflare/dist/entrypoints/image-endpoint.js","pathname":"/_image","prerender":false,"fallbackRoutes":[],"origin":"internal","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/accounts/authorize","isIndex":false,"type":"endpoint","pattern":"^\\/api\\/accounts\\/authorize\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"accounts","dynamic":false,"spread":false}],[{"content":"authorize","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/api/accounts/authorize.ts","pathname":"/api/accounts/authorize","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/accounts/dialogs","isIndex":false,"type":"endpoint","pattern":"^\\/api\\/accounts\\/dialogs\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"accounts","dynamic":false,"spread":false}],[{"content":"dialogs","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/api/accounts/dialogs.ts","pathname":"/api/accounts/dialogs","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/accounts/[id]","isIndex":false,"type":"endpoint","pattern":"^\\/api\\/accounts\\/([^/]+?)\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"accounts","dynamic":false,"spread":false}],[{"content":"id","dynamic":true,"spread":false}]],"params":["id"],"component":"src/pages/api/accounts/[id].ts","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/accounts","isIndex":true,"type":"endpoint","pattern":"^\\/api\\/accounts\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"accounts","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/api/accounts/index.ts","pathname":"/api/accounts","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/admin/users","isIndex":false,"type":"endpoint","pattern":"^\\/api\\/admin\\/users\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"admin","dynamic":false,"spread":false}],[{"content":"users","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/api/admin/users.ts","pathname":"/api/admin/users","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/auth/login","isIndex":false,"type":"endpoint","pattern":"^\\/api\\/auth\\/login\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"auth","dynamic":false,"spread":false}],[{"content":"login","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/api/auth/login.ts","pathname":"/api/auth/login","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/auth/me","isIndex":false,"type":"endpoint","pattern":"^\\/api\\/auth\\/me\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"auth","dynamic":false,"spread":false}],[{"content":"me","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/api/auth/me.ts","pathname":"/api/auth/me","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/auth/register","isIndex":false,"type":"endpoint","pattern":"^\\/api\\/auth\\/register\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"auth","dynamic":false,"spread":false}],[{"content":"register","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/api/auth/register.ts","pathname":"/api/auth/register","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/campaigns/[id]","isIndex":false,"type":"endpoint","pattern":"^\\/api\\/campaigns\\/([^/]+?)\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"campaigns","dynamic":false,"spread":false}],[{"content":"id","dynamic":true,"spread":false}]],"params":["id"],"component":"src/pages/api/campaigns/[id].ts","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/campaigns","isIndex":true,"type":"endpoint","pattern":"^\\/api\\/campaigns\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"campaigns","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/api/campaigns/index.ts","pathname":"/api/campaigns","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/chats/[id]","isIndex":false,"type":"endpoint","pattern":"^\\/api\\/chats\\/([^/]+?)\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"chats","dynamic":false,"spread":false}],[{"content":"id","dynamic":true,"spread":false}]],"params":["id"],"component":"src/pages/api/chats/[id].ts","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/chats","isIndex":true,"type":"endpoint","pattern":"^\\/api\\/chats\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"chats","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/api/chats/index.ts","pathname":"/api/chats","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/payment/create-invoice","isIndex":false,"type":"endpoint","pattern":"^\\/api\\/payment\\/create-invoice\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"payment","dynamic":false,"spread":false}],[{"content":"create-invoice","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/api/payment/create-invoice.ts","pathname":"/api/payment/create-invoice","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/payment/webhook","isIndex":false,"type":"endpoint","pattern":"^\\/api\\/payment\\/webhook\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"payment","dynamic":false,"spread":false}],[{"content":"webhook","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/api/payment/webhook.ts","pathname":"/api/payment/webhook","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/stats","isIndex":false,"type":"endpoint","pattern":"^\\/api\\/stats\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"stats","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/api/stats.ts","pathname":"/api/stats","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"/_astro/index.B9Dx7oRU.css"}],"routeData":{"route":"/","isIndex":true,"type":"page","pattern":"^\\/$","segments":[],"params":[],"component":"src/pages/index.astro","pathname":"/","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}}],"base":"/","trailingSlash":"ignore","compressHTML":true,"componentMetadata":[["/app/src/pages/index.astro",{"propagation":"none","containsHead":true}]],"renderers":[],"clientDirectives":[["idle","(()=>{var l=(n,t)=>{let i=async()=>{await(await n())()},e=typeof t.value==\"object\"?t.value:void 0,s={timeout:e==null?void 0:e.timeout};\"requestIdleCallback\"in window?window.requestIdleCallback(i,s):setTimeout(i,s.timeout||200)};(self.Astro||(self.Astro={})).idle=l;window.dispatchEvent(new Event(\"astro:idle\"));})();"],["load","(()=>{var e=async t=>{await(await t())()};(self.Astro||(self.Astro={})).load=e;window.dispatchEvent(new Event(\"astro:load\"));})();"],["media","(()=>{var n=(a,t)=>{let i=async()=>{await(await a())()};if(t.value){let e=matchMedia(t.value);e.matches?i():e.addEventListener(\"change\",i,{once:!0})}};(self.Astro||(self.Astro={})).media=n;window.dispatchEvent(new Event(\"astro:media\"));})();"],["only","(()=>{var e=async t=>{await(await t())()};(self.Astro||(self.Astro={})).only=e;window.dispatchEvent(new Event(\"astro:only\"));})();"],["visible","(()=>{var a=(s,i,o)=>{let r=async()=>{await(await s())()},t=typeof i.value==\"object\"?i.value:void 0,c={rootMargin:t==null?void 0:t.rootMargin},n=new IntersectionObserver(e=>{for(let l of e)if(l.isIntersecting){n.disconnect(),r();break}},c);for(let e of o.children)n.observe(e)};(self.Astro||(self.Astro={})).visible=a;window.dispatchEvent(new Event(\"astro:visible\"));})();"]],"entryModules":{"\u0000astro-internal:middleware":"_astro-internal_middleware.mjs","\u0000noop-actions":"_noop-actions.mjs","\u0000@astro-page:src/pages/api/accounts/authorize@_@ts":"pages/api/accounts/authorize.astro.mjs","\u0000@astro-page:src/pages/api/accounts/dialogs@_@ts":"pages/api/accounts/dialogs.astro.mjs","\u0000@astro-page:src/pages/api/accounts/[id]@_@ts":"pages/api/accounts/_id_.astro.mjs","\u0000@astro-page:src/pages/api/accounts/index@_@ts":"pages/api/accounts.astro.mjs","\u0000@astro-page:src/pages/api/admin/users@_@ts":"pages/api/admin/users.astro.mjs","\u0000@astro-page:src/pages/api/auth/login@_@ts":"pages/api/auth/login.astro.mjs","\u0000@astro-page:src/pages/api/auth/me@_@ts":"pages/api/auth/me.astro.mjs","\u0000@astro-page:src/pages/api/auth/register@_@ts":"pages/api/auth/register.astro.mjs","\u0000@astro-page:src/pages/api/campaigns/[id]@_@ts":"pages/api/campaigns/_id_.astro.mjs","\u0000@astro-page:src/pages/api/campaigns/index@_@ts":"pages/api/campaigns.astro.mjs","\u0000@astro-page:src/pages/api/chats/[id]@_@ts":"pages/api/chats/_id_.astro.mjs","\u0000@astro-page:src/pages/api/chats/index@_@ts":"pages/api/chats.astro.mjs","\u0000@astro-page:src/pages/api/payment/create-invoice@_@ts":"pages/api/payment/create-invoice.astro.mjs","\u0000@astro-page:src/pages/api/payment/webhook@_@ts":"pages/api/payment/webhook.astro.mjs","\u0000@astro-page:src/pages/api/stats@_@ts":"pages/api/stats.astro.mjs","\u0000@astro-page:src/pages/index@_@astro":"pages/index.astro.mjs","\u0000@astrojs-ssr-virtual-entry":"index.js","\u0000@astro-renderers":"renderers.mjs","\u0000@astro-page:node_modules/@astrojs/cloudflare/dist/entrypoints/image-endpoint@_@js":"pages/_image.astro.mjs","\u0000@astrojs-ssr-adapter":"_@astrojs-ssr-adapter.mjs","\u0000@astrojs-manifest":"manifest_B6A5R4e_.mjs","/app/node_modules/unstorage/drivers/cloudflare-kv-binding.mjs":"chunks/cloudflare-kv-binding_DMly_2Gl.mjs","/app/node_modules/astro/dist/assets/services/sharp.js":"chunks/sharp_BaZ0mfNo.mjs","/app/src/components/App":"_astro/App.BBQmeFB-.js","@astrojs/react/client.js":"_astro/client.DRCFoS1P.js","astro:scripts/before-hydration.js":""},"inlinedScripts":[],"assets":["/_astro/index.B9Dx7oRU.css","/favicon.ico","/_astro/App.BBQmeFB-.js","/_astro/client.DRCFoS1P.js","/_astro/index.DVzEiDzO.js","/_worker.js/_@astrojs-ssr-adapter.mjs","/_worker.js/_astro-internal_middleware.mjs","/_worker.js/_noop-actions.mjs","/_worker.js/index.js","/_worker.js/renderers.mjs","/_worker.js/_astro/index.B9Dx7oRU.css","/_worker.js/pages/_image.astro.mjs","/_worker.js/pages/index.astro.mjs","/_worker.js/chunks/Password_C63aAMw7.mjs","/_worker.js/chunks/_@astrojs-ssr-adapter_BNdE9DIu.mjs","/_worker.js/chunks/astro-designed-error-pages_Dimdb9Fx.mjs","/_worker.js/chunks/astro_CqKgyrhk.mjs","/_worker.js/chunks/auth_1X8ElgLZ.mjs","/_worker.js/chunks/cloudflare-kv-binding_DMly_2Gl.mjs","/_worker.js/chunks/db_sY694onh.mjs","/_worker.js/chunks/image-endpoint_DLRIshIK.mjs","/_worker.js/chunks/index_B4ldq1pR.mjs","/_worker.js/chunks/index_CTXv5Xww.mjs","/_worker.js/chunks/index_D8eSdHaF.mjs","/_worker.js/chunks/noop-middleware_Ci2ylb4X.mjs","/_worker.js/chunks/path_lFLZ0pUM.mjs","/_worker.js/chunks/sharp_BaZ0mfNo.mjs","/_worker.js/chunks/telegram-service_B0_CI95M.mjs","/_worker.js/pages/api/accounts.astro.mjs","/_worker.js/pages/api/campaigns.astro.mjs","/_worker.js/pages/api/chats.astro.mjs","/_worker.js/pages/api/stats.astro.mjs","/_worker.js/chunks/astro/server_BVfubdnJ.mjs","/_worker.js/pages/api/accounts/_id_.astro.mjs","/_worker.js/pages/api/accounts/authorize.astro.mjs","/_worker.js/pages/api/accounts/dialogs.astro.mjs","/_worker.js/pages/api/auth/login.astro.mjs","/_worker.js/pages/api/auth/me.astro.mjs","/_worker.js/pages/api/auth/register.astro.mjs","/_worker.js/pages/api/admin/users.astro.mjs","/_worker.js/pages/api/campaigns/_id_.astro.mjs","/_worker.js/pages/api/chats/_id_.astro.mjs","/_worker.js/pages/api/payment/create-invoice.astro.mjs","/_worker.js/pages/api/payment/webhook.astro.mjs"],"buildFormat":"directory","checkOrigin":true,"serverIslandNameMap":[],"key":"TC5Clv4zSp6r9eYOzKC0OLKl3y5UosAxUBrYiY2I4A0=","sessionConfig":{"driver":"cloudflare-kv-binding","options":{"binding":"SESSION"}}});
if (manifest.sessionConfig) manifest.sessionConfig.driverModule = () => import('./chunks/cloudflare-kv-binding_DMly_2Gl.mjs');

export { manifest };
