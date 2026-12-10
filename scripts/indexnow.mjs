/*
 * IndexNow — tell Bing, Yandex and the rest that the pages exist.
 *
 * Google ignores this protocol; it has its own crawl schedule and Search
 * Console. The engines that do support it (Bing, Yandex, Seznam, Naver) accept
 * a single authenticated POST and fetch the pages within minutes instead of
 * waiting to be discovered. Since "any search engine" includes them, the shop
 * should not depend on each one finding it by chance.
 *
 * The key is a plain file at /<key>.txt containing the key itself, which is
 * what proves the sender owns the host.
 *
 *   node scripts/indexnow.mjs
 *
 * Reads the URLs from the live sitemap, so it announces exactly what the site
 * claims to contain.
 */

const HOST = "www.vujlabel.com";
const KEY = "a6449cd704995e4f57ec707779261364";
const SITEMAP = `https://${HOST}/sitemap.xml`;

async function sitemapUrls() {
  const response = await fetch(SITEMAP, { headers: { "cache-control": "no-cache" } });

  if (!response.ok) {
    throw new Error(`sitemap answered ${response.status}`);
  }

  const xml = await response.text();

  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

const urlList = await sitemapUrls();

console.log(`announcing ${urlList.length} URL(s) from ${SITEMAP}`);
urlList.forEach((url) => console.log(`  ${url}`));

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList,
  }),
});

console.log(`\nIndexNow answered ${response.status} ${response.statusText}`);
if (response.status === 200 || response.status === 202) {
  console.log("accepted — Bing and the others will fetch these shortly.");
} else {
  console.log(await response.text());
}
