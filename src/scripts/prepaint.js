(() => {
  try {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const s = sessionStorage, c = document.documentElement.classList, pt = s.getItem("pt");
    s.removeItem("pt");
    if (pt && Date.now() - Number(pt) < 5000 && performance.getEntriesByType("navigation")[0]?.type === "navigate") { c.add("pt-in"); s.setItem("seen", "1"); return; }
    if (!s.getItem("seen")) { s.setItem("seen", "1"); if (location.pathname === "/" && !location.hash) c.add("intro-run"); }
  } catch {}
})();
