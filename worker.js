// /api/price?s=0050.TW（月資料）或 /api/price?s=0050.TW&i=1d（日資料）由這支 Worker 處理，
// 其他路徑交給 public/ 的靜態檔案。
const SYM_RE = /^[A-Z0-9.^=\-]{1,15}$/;
const HEADERS = { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*' };
const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { ...HEADERS, ...extra } });

async function price(request, ctx) {
  const url = new URL(request.url);
  const sym = (url.searchParams.get('s') || '').trim().toUpperCase();
  if (!SYM_RE.test(sym)) return json({ error: 'notfound' }, 404);
  const interval = url.searchParams.get('i') === '1d' ? '1d' : '1mo';

  const cache = caches.default;
  const key = new Request(`${url.origin}/api/price?s=${encodeURIComponent(sym)}&i=${interval}`);
  const hit = await cache.match(key);
  if (hit) return hit;

  // Yahoo 在 range=max 時會強制回月資料，所以日資料要用 range=20y
  const range = interval === '1d' ? '20y' : 'max';
  const api = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${range}&interval=${interval}&includeAdjustedClose=true`;
  let up;
  try {
    up = await fetch(api, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; dca-dashboard)', Accept: 'application/json' } });
  } catch (e) {
    return json({ error: 'upstream' }, 502, { 'cache-control': 'no-store' });
  }
  if (up.status === 404) return json({ error: 'notfound' }, 404, { 'cache-control': 'public, max-age=600' });
  if (!up.ok) return json({ error: 'upstream' }, 502, { 'cache-control': 'no-store' });

  const res = new Response(await up.text(), { headers: { ...HEADERS, 'cache-control': 'public, max-age=3600' } });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/price') return price(request, ctx);
    return env.ASSETS.fetch(request);
  },
};
