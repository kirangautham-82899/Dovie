// Checks what the IndexNow script submits, against a stubbed network.
// Run from apps/web:  npm run test:indexnow
import { existsSync, readFileSync } from "node:fs";
import { KEY, parseSitemap, pickUrls, submit } from "./indexnow.mjs";

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  -> ${detail}`}`);
  if (!ok) failed++;
};

const site = "https://dovie.test";
const day = (ago) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10);
const entry = (url, lastmod) => `<url>\n<loc>${url}</loc>\n<lastmod>${lastmod}</lastmod>\n</url>`;
const xml = `<urlset>${entry(`${site}/new`, day(1))}${entry(`${site}/old`, day(60))}${entry("https://other.test/x", day(1))}</urlset>`;

const keyFile = new URL(`../public/${KEY}.txt`, import.meta.url);
check("the key file matches the key", existsSync(keyFile) && readFileSync(keyFile, "utf8").trim() === KEY);

const pages = parseSitemap(xml);
check("picks only recent pages on this site", pickUrls(pages, site).join() === `${site}/new`);
check("--all picks every page on this site", pickUrls(pages, site, { all: true }).join() === `${site}/new,${site}/old`);

const posts = [];
const stub = ({ key = KEY, status = 200 } = {}) => {
  posts.length = 0;
  globalThis.fetch = async (url, init) => {
    if (init?.method === "POST") {
      posts.push(JSON.parse(init.body));
      return new Response("", { status });
    }
    return String(url).endsWith(".txt") ? new Response(key) : new Response(xml);
  };
};
const run = (options) => submit({ site, wait: 0, retries: 2, log: () => {}, ...options });
const fails = (options) => run(options).then(() => false, () => true);

stub();
await run();
check("sends the host, key and changed pages",
  posts.length === 1 && posts[0].host === "dovie.test" && posts[0].key === KEY &&
  posts[0].keyLocation === `${site}/${KEY}.txt` && posts[0].urlList.join() === `${site}/new`, JSON.stringify(posts));
stub({ status: 202 });
check("accepts 202", !(await fails()));
stub();
await run({ dry: true });
check("--dry sends nothing", posts.length === 0);
stub({ status: 403 });
check("a refusal is an error", await fails());
stub({ key: "wrong" });
check("a missing key file is an error and sends nothing", (await fails()) && posts.length === 0);
check("refuses a non-https address", await fails({ site: "http://localhost:3000" }));

console.log(failed ? `\n${failed} failed` : "\nAll passed");
process.exit(failed ? 1 : 0);
