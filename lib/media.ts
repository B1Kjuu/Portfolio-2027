// Where the Cut page's videos live, and the small preview clips that play on the wall.
//
// Each full video in lib/content.ts has a preview at the same path under /previews/
// (videos/client-work/semo-ad.mp4 -> videos/previews/client-work/semo-ad.mp4).
// Make them with `npm run videos`, upload media-out/videos/ over the container, then
// flip PREVIEWS_READY to true. Until then the wall falls back to hover-only playback
// of the full file, as before.
export const PREVIEWS_READY = true;

export function previewOf(url?: string): string | undefined {
  if (!url || !PREVIEWS_READY) return undefined;
  const u = new URL(url);
  u.pathname = u.pathname.replace("/videos/", "/videos/previews/").replace(/\.[^/.]+$/, ".mp4");
  return u.toString();
}
