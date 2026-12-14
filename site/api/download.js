// Sends visitors straight to the newest release's disk image.
// The release only carries a versioned file name (App-1.2.3.dmg), so a fixed
// releases/latest/download/<name> link can't work. This looks the file up instead.
// Vercel's CDN keeps the answer for 5 minutes, so GitHub sees a handful of requests an hour.
const REPO = "coreyhaines31/midnightoil"; // owner/name
const ASSET = /^MidnightOil-.*.dmg$/i; // matches the disk image in each release
const NAME = (version) => `MidnightOil-${version}.dmg`; // the file name a release uses, for the fallback

const RELEASES = `https://github.com/${REPO}/releases/latest`;

async function fromApi() {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "download-redirect" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers });
  if (!res.ok) return null;
  const release = await res.json();
  const asset = (release.assets || []).find((a) => ASSET.test(a.name));
  return asset ? asset.browser_download_url : null;
}

// No API (rate limit or outage): github.com/<repo>/releases/latest redirects to .../tag/v1.2.3,
// and the disk image follows the release script's naming.
async function fromTag() {
  const res = await fetch(RELEASES, { method: "HEAD", redirect: "manual" });
  const tag = (res.headers.get("location") || "").split("/tag/")[1];
  if (!tag) return null;
  return `https://github.com/${REPO}/releases/download/${tag}/${NAME(tag.replace(/^v/, ""))}`;
}

module.exports = async (req, res) => {
  let url = null;
  try { url = await fromApi(); } catch {}
  if (!url) { try { url = await fromTag(); } catch {} }
  res.statusCode = 302;
  res.setHeader("Location", url || RELEASES);
  res.setHeader("Cache-Control", url ? "public, max-age=0, s-maxage=300, stale-while-revalidate=86400" : "no-store");
  res.end();
};
