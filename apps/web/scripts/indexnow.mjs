// Tells Bing and the other IndexNow search engines which public pages changed.
// Runs after each production deploy (.github/workflows/indexnow.yml), or by hand
// from apps/web:
//   npm run indexnow             pages whose sitemap date is in the last 7 days
//   npm run indexnow -- --all    every page in the sitemap
//   npm run indexnow -- --dry    print the list without submitting it
import { pathToFileURL } from "node:url";

// Public by design: the same value is served at /<key>.txt to prove ownership.
export const KEY = "3a79891e49f007cc5f21cf48d735a54e";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const DEFAULT_SITE = "https://dovie-omega.vercel.app";
const DAY = 24 * 60 * 60 * 1000;

/** Pages in a sitemap, with the date each last changed. */
export function parseSitemap(xml) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => ({
    url: entry.match(/<loc>([^<]+)<\/loc>/)?.[1].trim(),
    lastmod: entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1].trim(),
  }));
}

/** URLs on this site that changed within the last `days` days, or all of them. */
export function pickUrls(pages, origin, { all = false, days = 7, now = Date.now() } = {}) {
  return pages
    .filter(({ url }) => url && new URL(url).origin === origin)
    .filter(({ lastmod }) => all || Date.parse(lastmod) >= now - days * DAY)
    .map(({ url }) => url);
}

/** Submits changed pages. Throws when the key file is missing or the request is refused. */
export async function submit({ site, all = false, dry = false, retries = 6, wait = 10_000, log = console.log }) {
  const origin = new URL(site).origin;
  if (!origin.startsWith("https://")) throw new Error("IndexNow needs the live https:// address.");

  // Just after a deploy the public address can still point at the previous one.
  const keyLocation = `${origin}/${KEY}.txt`;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(keyLocation, { signal: AbortSignal.timeout(15_000) });
    if (res.ok && (await res.text()).trim() === KEY) break;
    if (attempt >= retries) throw new Error(`The key file is not live at ${keyLocation} (HTTP ${res.status}).`);
    await new Promise((resolve) => setTimeout(resolve, wait));
  }

  const res = await fetch(`${origin}/sitemap.xml`, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`Could not read the sitemap (HTTP ${res.status}).`);
  const urlList = pickUrls(parseSitemap(await res.text()), origin, { all });
  if (!urlList.length) {
    log("No pages changed recently; nothing to submit.");
    return [];
  }
  log(urlList.join("\n"));
  if (dry) return urlList;

  const reply = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(origin).host, key: KEY, keyLocation, urlList }),
    signal: AbortSignal.timeout(15_000),
  });
  // 200: received. 202: received, key check pending.
  if (reply.status !== 200 && reply.status !== 202) {
    throw new Error(`IndexNow refused the request (HTTP ${reply.status}): ${(await reply.text()).slice(0, 300)}`);
  }
  log(`Submitted ${urlList.length} page(s) to IndexNow (HTTP ${reply.status}).`);
  return urlList;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await submit({
      site: process.env.SITE_URL?.trim() || DEFAULT_SITE,
      all: process.argv.includes("--all"),
      dry: process.argv.includes("--dry"),
    });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
