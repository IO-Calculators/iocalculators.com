(function () {
  const CACHE_KEY = "io_index_sync_v2";
  const CAT_META = {
    financial: { id: "cat-financial", slug: "financial", label: "financial", route: "/financial-calculator.html", title: "Financial Calculators" },
    fitness:   { id: "cat-health",    slug: "health",    label: "fitness & health", route: "/fitness-and-health-calculator.html", title: "Fitness and Health" },
    math:      { id: "cat-math",      slug: "math",      label: "math", route: "/math-calculator.html", title: "Math Calculators" },
    other:     { id: "cat-other",     slug: "other",     label: "other", route: "/other-calculator.html", title: "Other Calculators" },
    site:      { id: "cat-site",      slug: "site",      label: "calculators for your site", route: "/site-calculators.html", title: "Calculators for Your Site" }
  };

  const FALLBACK_LISTS = {
    other: ["Age Calculator", "Date Calculator", "Time Calculator", "Hours Calculator", "GPA Calculator", "Grade Calculator", "Height Calculator", "Concrete Calculator", "IP Subnet Calculator", "Bra Size Calculator", "Password Generator", "Dice Roller", "Conversion", "Sleep Calculator"],
    financial: ["Mortgage Calculator", "Loan Calculator", "Compound Interest Calculator", "ROI Calculator"],
    fitness: ["BMI Calculator", "BMR Calculator", "Calorie Calculator", "Body Fat Calculator", "Sleep Calculator"],
    math: ["Scientific Calculator", "Percentage Calculator", "Fraction Calculator", "Random Number Generator"],
    site: ["Mortgage Calculator for Your Site", "Scientific Calculator for Your Site", "Concrete Calculator for Your Site", "Math Calculator for Your Site", "Love Calculator for Your Site"]
  };

  let allSearchItems = [];
  let ioFaviconCanvas = null, ioFaviconCtx = null, ioLastSecTick = -1, ioRafId = null;

  function escapeHtml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function slugifyName(name) {
    return "/" + String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") + ".html";
  }

  function injectShellStyles() {
    if (document.getElementById("ioShellStyle")) return;
    const style = document.createElement("style");
    style.id = "ioShellStyle";
    style.textContent = `
      .cat-wrap .cat-page-title { font-size: 30px; line-height: 1.2; margin-bottom: 12px; color: #003366; }
      .cat-wrap .cat-page-sub { font-size: 18px; color: #111111; line-height: 1.5; margin-bottom: 18px; }
      .cat-wrap .sidebar-ad-slot { width: 100%; min-height: 250px; border: 1px solid #cbd5e1; background: #f8fafc; margin-bottom: 12px; }
      .cat-wrap .side-cat-footer { display: flex; flex-wrap: nowrap; align-items: center; justify-content: space-between; gap: 4px; min-height: 58px; padding: 13px 10px; background: #e9eef3; border-top: 1px solid #cbd5e1; }
      .cat-wrap .side-cat-footer a { display: inline-flex; align-items: center; font-size: 16px; font-weight: 700; padding: 6px 2px; line-height: 1.2; white-space: nowrap; flex-shrink: 0; }
      @media (max-width: 767px) {
        .cat-wrap .cat-page-sidebar, #catPageSidebar { display: none !important; }
        .cat-wrap .cat-page-layout { display: block !important; }
      }
      @media (min-width: 768px) {
        .cat-wrap .cat-page-layout { display: grid; grid-template-columns: minmax(0, 1.35fr) 340px; gap: 32px; align-items: start; }
        .cat-wrap .cat-page-sidebar { width: 340px; flex: none; margin-top: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  function mountLayout(cfg) {
    const meta = CAT_META[cfg.category] || CAT_META.other;
    const mount = document.getElementById("ioCalcMount");
    if (!mount) return;

    if (cfg.name && (!document.title || document.title === "IO Calculators")) {
      document.title = cfg.name + " - IO Calculators";
    }

    const toolHtml = mount.innerHTML;
    mount.innerHTML = `
      <div id="ioHeaderSlot"></div>
      <div id="ioDrawerSlot"></div>
      <div class="wrap cat-wrap">
        <div class="cat-page-layout">
          <div class="cat-page-main">
            <div class="breadcrumb-bar" id="catBreadcrumbBar">
              <a href="/">home</a> /
              <a href="${meta.route}">${escapeHtml(meta.label)}</a> /
              <a href="/${cfg.slug}.html" onclick="window.scrollTo(0,0);window.location.reload();return false;">${escapeHtml(cfg.name.toLowerCase())}</a>
            </div>
            <div id="catTopIntroBox">
              <h1 class="cat-page-title">${escapeHtml(cfg.name)}</h1>
              <div class="cat-page-sub">${escapeHtml(cfg.subtitle || "")}</div>
            </div>
            <div id="ioToolSlot">${toolHtml}</div>
          </div>
          <aside class="cat-page-sidebar" id="catPageSidebar">
            <div class="sidebar-ad-slot" id="sidebarAdSlot" data-ad-slot="${escapeHtml(cfg.slug)}-sidebar"></div>
            <form class="side-search-form" id="ioSideSearchForm">
              <input autocomplete="off" id="sideSearchInput" placeholder="Search calculators..." type="text" />
              <button type="submit">Search</button>
              <div class="search-dropdown" id="sideSearchDropdown"></div>
            </form>
            <div id="sideQuickBox"></div>
          </aside>
        </div>
      </div>
      <div id="ioFooterSlot"></div>
    `;

    renderQuickBox(meta, FALLBACK_LISTS[cfg.category] || FALLBACK_LISTS.other);
    bindSearch();
    syncFromIndex(meta);
  }

  function renderQuickBox(meta, items) {
    const box = document.getElementById("sideQuickBox");
    if (!box) return;
    box.innerHTML =
      "<div class='side-cat-box'><div class='side-cat-header'>" + escapeHtml(meta.title) + "</div>" +
      "<div class='side-cat-cols'>" + items.slice(0, 12).map(nm => "<a href='" + slugifyName(nm) + "'>" + escapeHtml(nm.replace(" Calculator", "")) + "</a>").join("") + "</div>" +
      "<div class='side-cat-more'><a href='" + meta.route + "'>More " + meta.slug + " Calculators</a></div>" +
      "<div class='side-cat-footer'><a href='/financial-calculator.html'>Financial</a><a href='/fitness-and-health-calculator.html'>Fitness and Health</a><a href='/math-calculator.html'>Math</a><a href='/other-calculator.html'>Other</a></div></div>";
  }

  function bindSearch() {
    const form = document.getElementById("ioSideSearchForm");
    const inp = document.getElementById("sideSearchInput");
    const drop = document.getElementById("sideSearchDropdown");
    if (!form || !inp || !drop) return;

    inp.addEventListener("input", () => {
      const q = inp.value.trim().toLowerCase();
      if (!q) { drop.innerHTML = ""; drop.classList.remove("show"); return; }
      const matches = allSearchItems.filter(nm => nm.toLowerCase().includes(q)).slice(0, 10);
      drop.innerHTML = matches.length
        ? matches.map(nm => "<a href='" + slugifyName(nm) + "'>" + escapeHtml(nm) + "</a>").join("")
        : "<div class='no-res'>No matching calculator found</div>";
      drop.classList.add("show");
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = inp.value.trim().toLowerCase();
      const hit = allSearchItems.find(nm => nm.toLowerCase().includes(q));
      if (hit) window.location.href = slugifyName(hit);
    });

    document.addEventListener("click", (ev) => {
      if (!drop.contains(ev.target) && ev.target !== inp) drop.classList.remove("show");
    });
  }

  function getDeviceTimeParts() {
    const now = new Date();
    return {
      hh: String(now.getHours()).padStart(2, "0"),
      mm: String(now.getMinutes()).padStart(2, "0"),
      ss: String(now.getSeconds()).padStart(2, "0"),
      cs: String(Math.floor(now.getMilliseconds() / 10)).padStart(2, "0"),
      hNum: now.getHours(), mNum: now.getMinutes(), sNum: now.getSeconds(), ms: now.getMilliseconds()
    };
  }

  function updateLiveClockFavicon(tp) {
    try {
      if (!ioFaviconCanvas) {
        ioFaviconCanvas = document.createElement("canvas");
        ioFaviconCanvas.width = 64; ioFaviconCanvas.height = 64;
        ioFaviconCtx = ioFaviconCanvas.getContext("2d");
      }
      const ctx = ioFaviconCtx; if (!ctx) return;
      const dark = !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
      const cx = 32, cy = 32, r = 30.8;
      ctx.clearRect(0, 0, 64, 64);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = dark ? "#ffffff" : "#141920"; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = dark ? "#cbd5e1" : "#384352"; ctx.stroke();
      const smoothSec = tp.sNum + tp.ms / 1000;
      const smoothMin = tp.mNum + smoothSec / 60;
      const smoothHour = (tp.hNum % 12) + smoothMin / 60;
      const drawHand = (ang, back, len, w, col) => {
        const a = ang - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(a) * back, cy - Math.sin(a) * back);
        ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
        ctx.lineWidth = w; ctx.lineCap = "round"; ctx.strokeStyle = col; ctx.stroke();
      };
      drawHand(smoothHour * Math.PI / 6, 4.2, 15.8, 4.4, dark ? "#0f172a" : "#ffffff");
      drawHand(smoothMin * Math.PI / 30, 5.2, 22.0, 3.2, dark ? "#1e293b" : "#e2e8f0");
      drawHand(smoothSec * Math.PI / 30, 6.4, 24.8, 2.0, "#ef4444");
      const url = ioFaviconCanvas.toDataURL("image/png");
      document.querySelectorAll("link[rel*='icon']").forEach(el => { el.href = url; });
    } catch (e) {}
  }

  function startLiveClock() {
    const step = () => {
      const tp = getDeviceTimeParts();
      const hh = document.getElementById("ioClkHH"), mm = document.getElementById("ioClkMM"), ss = document.getElementById("ioClkSS"), cs = document.getElementById("ioClkCS"), wrap = document.getElementById("headerLiveClock");
      if (hh && hh.textContent !== tp.hh) hh.textContent = tp.hh;
      if (mm && mm.textContent !== tp.mm) mm.textContent = tp.mm;
      if (ss && ss.textContent !== tp.ss) ss.textContent = tp.ss;
      if (cs && cs.textContent !== tp.cs) cs.textContent = tp.cs;
      if (wrap) wrap.classList.toggle("colon-off", tp.ms >= 500);
      if (ioLastSecTick !== tp.sNum) { ioLastSecTick = tp.sNum; updateLiveClockFavicon(tp); }
      ioRafId = window.requestAnimationFrame(step);
    };
    if (ioRafId) window.cancelAnimationFrame(ioRafId);
    step();
  }

  function applyBundle(bundle, meta) {
    if (!bundle) return;
    if (bundle.style && document.getElementById("ioIndexStyle")) {
      document.getElementById("ioIndexStyle").textContent = bundle.style;
    }
    if (bundle.header) document.getElementById("ioHeaderSlot").innerHTML = bundle.header;
    if (bundle.drawer) document.getElementById("ioDrawerSlot").innerHTML = bundle.drawer;
    if (bundle.footer) document.getElementById("ioFooterSlot").innerHTML = bundle.footer;
    document.querySelectorAll("#deskTopNav a").forEach(a => a.classList.toggle("active-tab", a.getAttribute("data-cat") === meta.id));
    if (Array.isArray(bundle.catsRaw) && bundle.catsRaw.length) {
      allSearchItems = [];
      const flatCat = [];
      for (const c of bundle.catsRaw) {
        for (const sg of (c.subgroups || [])) {
          for (const nm of (sg.items || [])) {
            allSearchItems.push(nm);
            if (c.id === meta.id || c.slug === meta.slug) flatCat.push(nm);
          }
        }
      }
      if (flatCat.length) renderQuickBox(meta, flatCat);
    }
    startLiveClock();
  }

  async function syncFromIndex(meta) {
    startLiveClock();
    try { const cached = sessionStorage.getItem(CACHE_KEY); if (cached) applyBundle(JSON.parse(cached), meta); } catch (e) {}
    try {
      const res = await fetch("/index.html");
      if (!res.ok) return;
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const styleEl = doc.querySelector("head style");
      const header = doc.querySelector("header.calc-header");
      const drawer = doc.querySelector("nav.drawer-nav");
      const footer = doc.querySelector("footer.site-footer");
      const match = html.match(/var\s+catsData\s*=\s*(\[[\s\S]*?\]);/);
      const catsRaw = match ? Function('"use strict"; return (' + match[1] + ');')() : null;
      const bundle = {
        style: styleEl ? styleEl.textContent : "",
        header: header ? header.outerHTML : "",
        drawer: drawer ? drawer.outerHTML : "",
        footer: footer ? footer.outerHTML : "",
        catsRaw
      };
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(bundle)); } catch (e) {}
      applyBundle(bundle, meta);
    } catch (e) {}
  }

  window.toggleDrawer = function () {
    const d = document.getElementById("drawerNav");
    if (d) d.classList.toggle("open");
  };

  window.IOInitCalcPage = function (cfg) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    injectShellStyles();
    mountLayout(cfg);
  };
})();
