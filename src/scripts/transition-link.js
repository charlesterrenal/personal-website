// Page-transition gating and geometry. No DOM access, so node --test can import it.

// link = { href (absolute), target, download: boolean }, click = the MouseEvent, here = location.href
export function shouldAnimate(link, click, here) {
  if (click.button !== 0 || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return false;
  if ((link.target && link.target !== "_self") || link.download) return false;
  const to = new URL(link.href), from = new URL(here);
  if (!/^https?:$/.test(to.protocol) || to.origin !== from.origin) return false;
  if (to.pathname.split("/").pop().includes(".")) return false; // a file: .ics, rss.xml, images
  // same page with a hash (includes "#" because URL.hash is "" for a bare "#")
  return !(to.href.includes("#") && to.pathname + to.search === from.pathname + from.search);
}

// scale (about the center) at which a square at rect covers the viewport: its half-side reaches the farthest edge on each axis
export function coverScale(rect, vw, vh) {
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
  return (2 * Math.max(cx, vw - cx, cy, vh - cy)) / rect.width + 0.1;
}
