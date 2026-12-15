import app from "./.open-next/worker.js";

// OpenNext sends resized photos without a lifetime, so browsers fetched and Cloudflare resized them
// on every visit. Payload never reuses the name of a stored photo, so a month is safe.
const LIFETIME = "public, max-age=2678400, immutable";

async function photo(request, env, ctx) {
  const key = new URL(request.url);
  key.searchParams.set("webp", String(request.headers.get("accept")?.includes("image/webp") ?? false));
  const cached = await caches.default.match(key);
  if (cached) return cached;

  const response = await app.fetch(request, env, ctx);
  if (response.status !== 200) return response;
  const kept = new Response(response.body, response);
  kept.headers.set("Cache-Control", LIFETIME);
  ctx.waitUntil(caches.default.put(key, kept.clone()));
  return kept;
}

const worker = {
  fetch(request, env, ctx) {
    const isPhoto = request.method === "GET" && new URL(request.url).pathname === "/_next/image";
    return isPhoto ? photo(request, env, ctx) : app.fetch(request, env, ctx);
  },
};

export default worker;
