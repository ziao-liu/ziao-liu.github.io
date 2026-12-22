(() => {
  const widget = document.getElementById("visitor-widget");
  // Local previews must not add visits to the public counter.
  if (!widget || location.origin !== widget.dataset.site) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;

  const key = "mapmyvisitors.lastVisit";
  const timeout = 30 * 60 * 1000;

  function visit() {
    const now = Date.now();
    try {
      const last = Number(localStorage.getItem(key));
      const active = last > 0 && now >= last && now - last < timeout;
      // A restored page may still have its original globe. Do not reinsert it
      // or start a new session without a fresh request.
      if (!active && document.getElementById("mmvst_globe")) return;
      localStorage.setItem(key, String(now));
      if (active) return;
    } catch {
      // Without shared storage we cannot deduplicate. Keep the stats link only.
      return;
    }

    // MapMyVisitors counts every load, including reloads and internal links.
    const script = document.createElement("script");
    script.id = "mmvst_globe";
    script.async = true;
    script.src = widget.dataset.src;
    widget.append(script);
  }

  function start() {
    // Serialize simultaneous first loads from multiple tabs.
    if (navigator.locks) {
      navigator.locks.request(key, visit).catch(() => {});
    } else {
      visit();
    }
  }

  if (document.prerendering) {
    document.addEventListener("prerenderingchange", start, { once: true });
  } else {
    start();
  }

  // Back/forward cache restores do not rerun the page's scripts.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) start();
  });
})();
