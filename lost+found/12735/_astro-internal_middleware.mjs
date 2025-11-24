globalThis.process ??= {}; globalThis.process.env ??= {};
import { d as defineMiddleware, s as sequence } from './chunks/index_DGgBl7Xu.mjs';
import { i as initDatabase } from './chunks/db_DFh0uUjb.mjs';
import require$$0 from 'fs';
import './chunks/astro-designed-error-pages_B0fI3Y58.mjs';
import './chunks/astro/server_SZsjJMiX.mjs';

const dataDir = "./data";
if (!require$$0.existsSync(dataDir)) {
  require$$0.mkdirSync(dataDir, { recursive: true });
}
try {
  initDatabase();
  console.log("✅ Database initialized successfully");
} catch (error) {
  console.error("❌ Failed to initialize database:", error);
}
const onRequest$2 = defineMiddleware(async (context, next) => {
  return next();
});

const onRequest$1 = (context, next) => {
  if (context.isPrerendered) {
    context.locals.runtime ??= {
      env: process.env
    };
  }
  return next();
};

const onRequest = sequence(
	onRequest$1,
	onRequest$2
	
);

export { onRequest };
