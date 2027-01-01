(function () {
  const S = window.CYBERZ_SNAPSHOT;
  const WORLD = window.CYBERZ_WORLD || { features: [] };
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    view: "ringkasan",
    mapPaused: false,
    mapSource: "checkpoint",
    highlightId: true,
    countryQuery: "",
    countryFocusId: false,
    attackTab: "rce",
    serverFilter: "semua",
    cveFilter: "semua",
    deadlineOrder: "dekat",
    refreshNote: "",
    mapPairs: S.checkpoint.mapPairs.slice(),
    animId: 0,
    pulses: [],
    mapCache: null,
    mapCacheKey: "",
    feeds: {
      kev: { status: "menunggu", mode: "snapshot", fetchedAtLabel: "", attemptLabel: "", note: "Menunggu pengambilan katalog CISA KEV." },
      isc: { status: "menunggu", mode: "snapshot", fetchedAtLabel: "", attemptLabel: "", note: "Menunggu pengambilan tren ISC SANS." },
      nvd: { status: "menunggu", mode: "snapshot", fetchedAtLabel: "", attemptLabel: "", note: "Menunggu pengambilan CVE terbaru NVD." }
    },
    kevLive: null,
    iscLive: null,
    nvdLive: null,
    feedBusy: false,
    lastFeedAt: 0
  };
  const FEED_INTERVAL_MS = 20 * 60 * 1000;

  const views = {
    ringkasan: document.getElementById("view-ringkasan"),
    peta: document.getElementById("view-peta"),
    negara: document.getElementById("view-negara"),
    jenis: document.getElementById("view-jenis"),
    server: document.getElementById("view-server"),
    cve: document.getElementById("view-cve"),
    jadwal: document.getElementById("view-jadwal")
  };

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function pct(fraction) {
    return (Number(fraction) * 100).toFixed(1).replace(".", ",") + "% relatif";
  }
  function link(href, label) {
    return '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + "</a>";
  }
  function stamp(text) {
    return '<p class="stamp">Potret waktu ambil: ' + esc(text || S.fetchedAtLabel) + "</p>";
  }
  function nowLabel(date) {
    return (date || new Date()).toISOString().replace("T", " ").slice(0, 16) + " UTC";
  }
  function isoDay(date) {
    return date.toISOString().slice(0, 10);
  }
  function nvdWindowStamp(date) {
    return date.toISOString().replace(/\.\d{3}Z$/, ".000");
  }
  function feedStamp(feed, snapshotLabel) {
    if (feed && feed.mode === "berkala" && feed.fetchedAtLabel) {
      return '<p class="stamp">Data berkala, waktu ambil: ' + esc(feed.fetchedAtLabel) + "</p>";
    }
    return '<p class="stamp">Potret cadangan, waktu ambil: ' + esc(snapshotLabel) + "</p>";
  }
  function currentIsc() {
    return state.iscLive || S.isc;
  }
  function currentNvd() {
    return state.nvdLive || S.nvdLatest;
  }
  function currentKevMeta() {
    if (state.kevLive) return state.kevLive;
    return {
      catalogVersion: S.cisa.catalogVersion,
      count: S.cisa.count,
      dateReleased: S.cisa.dateReleased,
      recent: null
    };
  }
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("show"); }, 2600);
  }
  function formatDate(iso) {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    const parts = String(iso).split("-");
    if (parts.length !== 3) return iso;
    return Number(parts[2]) + " " + months[Number(parts[1]) - 1] + " " + parts[0];
  }
  function daysUntil(iso) {
    const now = new Date();
    const target = new Date(iso + "T00:00:00Z");
    const utcNow = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    return Math.round((target.getTime() - utcNow) / 86400000);
  }
  function healthyCount() {
    return S.servers.filter(function (s) { return s.status === "sehat"; }).length;
  }
  function snapshotBanner() {
    const el = document.getElementById("snapshot-banner");
    if (el) {
      el.textContent = "Data berkala dan potret waktu ambil. Potret vendor lain: " + S.fetchedAtLabel +
        ". Bukan siaran langsung per detik. Setiap angka terikat waktu ambil dan tautan resmi.";
    }
    renderFeedStatus();
  }
  function renderFeedStatus() {
    const box = document.getElementById("feed-status");
    if (!box) return;
    const rows = [
      { key: "kev", title: "CISA KEV", href: S.sources.cisaKev, snap: S.fetchedAtLabel },
      { key: "isc", title: "ISC SANS", href: S.sources.isc, snap: S.isc.fetchedAtLabel },
      { key: "nvd", title: "NVD", href: S.sources.nvd, snap: S.nvdLatest.fetchedAtLabel }
    ];
    box.innerHTML = rows.map(function (row) {
      const feed = state.feeds[row.key];
      const cls = feed.status === "berhasil" ? "ok" : feed.status === "menunggu" ? "wait" : "fallback";
      const time = feed.mode === "berkala" && feed.fetchedAtLabel
        ? "Waktu ambil: " + feed.fetchedAtLabel
        : "Potret cadangan: " + row.snap;
      const attempt = feed.attemptLabel && feed.mode !== "berkala"
        ? " Percobaan terakhir: " + feed.attemptLabel + "."
        : "";
      return '<article class="feed-chip ' + cls + '"><strong>' + esc(row.title) + "</strong>" +
        esc(feed.note) + "<br>" + esc(time) + esc(attempt) +
        "<br>" + link(row.href, "Tautan resmi") + "</article>";
    }).join("");
  }

  function animateStats(root) {
    if (reduceMotion) return;
    (root || document).querySelectorAll("[data-count]").forEach(function (el) {
      const target = Number(el.getAttribute("data-count"));
      if (!isFinite(target)) return;
      const suffix = el.getAttribute("data-suffix") || "";
      const start = performance.now();
      const dur = 700;
      function tick(now) {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(target * eased);
        el.textContent = val.toLocaleString("id-ID") + suffix;
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function renderRingkasan() {
    const topAttacker = S.radware.attackers[0];
    const topTargetCp = S.checkpoint.topTargets[0];
    const sehat = healthyCount();
    views.ringkasan.innerHTML =
      '<div class="hero">' +
        "<h2>Ringkasan data berkala</h2>" +
        '<p class="lede">Pantauan netral untuk kesadaran siber. Angka vendor peta adalah potret waktu ambil. CISA KEV, ISC SANS, dan NVD diambil berkala dari peramban bila sumber mengizinkan. Angka antar-vendor tidak dijumlahkan.</p>' +
        stamp() +
      "</div>" +
      '<div class="grid grid-4">' +
        cardStat("Serangan Check Point pada potret", S.checkpoint.todayAttacks, "", S.checkpoint.todayNote, S.sources.checkpointMap) +
        cardStatText("Penyerang teratas Radware", topAttacker.name + " · " + topAttacker.share, "Interval statistik 1 jam pada snapshot peta resmi Radware.", S.sources.radwareMap) +
        cardStatText("Tujuan teratas Check Point", topTargetCp.name, "Peringkat tujuan pada topStats resmi. Indonesia ada di tiga besar sumber ini.", S.sources.checkpointMap) +
        cardStat("Layanan sehat", sehat, "/" + S.servers.length, "Ringkasan internal tanpa IP, token, atau login. Biaya Oracle " + S.oracleCost.amount + ".", S.sources.oracleFree) +
      "</div>" +
      '<div class="grid grid-2" style="margin-top:14px">' +
        '<article class="card"><h3>Cloudflare · potret laporan</h3>' +
          '<p class="note">' + esc(S.cloudflare.liveNote) + "</p>" +
          "<p>Laporan resmi " + esc(S.cloudflare.reportPeriod) + ": " + esc(S.cloudflare.networkAttacks) + " serangan DDoS lapisan jaringan dan " + esc(S.cloudflare.httpRequests) + " permintaan HTTP DDoS.</p>" +
          "<p>Indonesia peringkat 3 tujuan, " + esc(S.cloudflare.topTargets[2].share) + " total serangan pada laporan itu.</p>" +
          stamp("laporan 29 Oktober 2026, diambil bersama snapshot 1 Januari 2027") +
          "<p>" + link(S.sources.cloudflareReport, "Laporan Q3 2026") + " · " + link(S.sources.cloudflareRadar, "Cloudflare Radar") + "</p>" +
        "</article>" +
        '<article class="card"><h3>Kaspersky, deteksi 30 Desember</h3>' +
          "<p>On-Access Scan dunia: <strong>" + S.kaspersky.worldSeries.oas[6].count.toLocaleString("id-ID") + "</strong></p>" +
          "<p>Intrusion Detection dunia: <strong>" + S.kaspersky.worldSeries.ids[6].count.toLocaleString("id-ID") + "</strong></p>" +
          "<p>On-Access Scan Indonesia: <strong>" + S.kaspersky.indonesiaSeries.oas[6].count.toLocaleString("id-ID") + "</strong></p>" +
          stamp("grafik resmi Kaspersky, hari lengkap terakhir 30 Desember") +
          "<p>" + link(S.sources.kasperskyStats, "Statistik Kaspersky") + "</p>" +
        "</article>" +
      "</div>" +
      iscPanel() +
      '<article class="panel"><h3>Sumber resmi</h3><ul class="source-list">' +
        "<li>" + link(S.sources.cloudflareRadar, "Cloudflare Radar") + "</li>" +
        "<li>" + link(S.sources.checkpointMap, "Check Point Threat Map") + "</li>" +
        "<li>" + link(S.sources.kasperskyMap, "Kaspersky Cyberthreat Map") + "</li>" +
        "<li>" + link(S.sources.fortinetMap, "Fortinet FortiGuard Threat Map") + "</li>" +
        "<li>" + link(S.sources.radwareMap, "Radware Threat Map") + "</li>" +
        "<li>" + link(S.sources.cisaKev, "CISA Known Exploited Vulnerabilities") + "</li>" +
        "<li>" + link(S.sources.isc, "SANS Internet Storm Center") + "</li>" +
        "<li>" + link(S.sources.nvd, "NVD") + "</li>" +
      "</ul>" +
      '<p class="note">Fortinet: ' + esc(S.fortinet.note) + " " + link(S.sources.fortiguardMap, "Buka peta FortiGuard") + "</p>" +
      (state.refreshNote ? '<p class="note">' + esc(state.refreshNote) + "</p>" : "") +
      "</article>";
    animateStats(views.ringkasan);
  }

  function cardStat(title, value, suffix, note, href) {
    return '<article class="card"><h3>' + esc(title) + '</h3><div class="stat" data-count="' + esc(value) + '" data-suffix="' + esc(suffix) + '">' +
      esc(String(value) + suffix) + '</div><p class="note">' + esc(note) + "</p><p>" + link(href, "Sumber resmi") + "</p></article>";
  }
  function cardStatText(title, value, note, href) {
    return '<article class="card"><h3>' + esc(title) + '</h3><div class="stat">' + esc(value) + '</div><p class="note">' + esc(note) + "</p><p>" + link(href, "Sumber resmi") + "</p></article>";
  }

  function iscPanel() {
    const isc = currentIsc();
    const last = isc.daily[isc.daily.length - 1];
    const rows = isc.daily.map(function (d) {
      return "<tr><td>" + esc(d.date) + "</td><td>" + Number(d.records).toLocaleString("id-ID") + "</td><td>" + Number(d.sources).toLocaleString("id-ID") + "</td><td>" + Number(d.targets).toLocaleString("id-ID") + "</td></tr>";
    }).join("");
    const ports = (isc.topports || []).map(function (p) {
      return "<tr><td>" + esc(p.rank) + "</td><td>" + esc(p.targetport) + "</td><td>" + Number(p.records).toLocaleString("id-ID") + "</td><td>" + Number(p.sources).toLocaleString("id-ID") + "</td></tr>";
    }).join("");
    return '<article class="panel"><h3>ISC SANS · tren laporan sensor</h3>' +
      '<p class="note">' + esc(isc.note || S.isc.note) + "</p>" +
      "<p>Infocon: <strong>" + esc(isc.infocon || "tidak tersedia") + "</strong>. Hari terakhir pada deret " + esc(last.date) + ": " + Number(last.records).toLocaleString("id-ID") + " laporan, " + Number(last.sources).toLocaleString("id-ID") + " sumber, " + Number(last.targets).toLocaleString("id-ID") + " target.</p>" +
      "<table><thead><tr><th>Tanggal</th><th>Laporan</th><th>Sumber</th><th>Target</th></tr></thead><tbody>" + rows + "</tbody></table>" +
      "<h3>Port teratas " + esc(isc.topportsDate || "") + "</h3>" +
      "<table><thead><tr><th>#</th><th>Port</th><th>Laporan</th><th>Sumber</th></tr></thead><tbody>" + ports + "</tbody></table>" +
      feedStamp(state.feeds.isc, S.isc.fetchedAtLabel) +
      "<p>" + link(S.sources.iscApi, "API ISC SANS") + " · " + link(S.sources.isc, "Situs ISC") + "</p></article>";
  }

  function nvdPanel() {
    const nvd = currentNvd();
    const rows = (nvd.items || []).map(function (c) {
      const score = c.score == null ? "skor belum ada" : String(c.score) + (c.severity ? " " + c.severity : "");
      return "<tr><td>" + link("https://nvd.nist.gov/vuln/detail/" + c.id, c.id) + "</td><td>" + esc(c.published) + "</td><td>" + esc(score) + "</td><td>" + esc(c.summary) + "</td></tr>";
    }).join("");
    return '<article class="panel"><h3>NVD · CVE terbaru</h3>' +
      "<p>" + esc(nvd.windowLabel || "Jendela terbit terbaru") + ". Total pada jendela: " + Number(nvd.totalInWindow || 0).toLocaleString("id-ID") + ".</p>" +
      (rows ? "<table><thead><tr><th>CVE</th><th>Terbit</th><th>CVSS</th><th>Ringkas</th></tr></thead><tbody>" + rows + "</tbody></table>" : '<div class="fallback">Tidak ada CVE pada jendela ini.</div>') +
      feedStamp(state.feeds.nvd, S.nvdLatest.fetchedAtLabel) +
      "<p>" + link(S.sources.nvd, "NVD") + "</p></article>";
  }

  function renderPeta() {
    views.peta.innerHTML =
      '<div class="hero"><h2>Peta Serangan</h2>' +
      '<p class="lede">Peta dunia Natural Earth dengan garis lengkung dari cuplikan koordinat umpan resmi Check Point. Ini visual potret waktu ambil, bukan jumlah seluruh serangan dunia dan bukan siaran per detik.</p>' +
      stamp() +
      '<p><a class="btn-fortinet" href="' + esc(S.sources.fortiguardMap) + '" target="_blank" rel="noopener noreferrer">Peta Fortinet Live</a></p>' +
      '<p class="note">Tautan membuka peta FortiGuard di tab baru. Cyberz tidak menampilkan angka Fortinet di halaman ini.</p></div>' +
      '<div class="toolbar no-print">' +
        '<button class="btn" type="button" id="btn-pause">' + (state.mapPaused ? "Lanjutkan animasi" : "Jeda animasi") + "</button>" +
        '<button class="btn" type="button" id="btn-id" aria-pressed="' + state.highlightId + '">Sorot Indonesia</button>' +
        '<button class="btn" type="button" data-map-source="checkpoint" aria-pressed="' + (state.mapSource === "checkpoint") + '">Garis Check Point</button>' +
        '<button class="btn" type="button" data-map-source="tautan" aria-pressed="' + (state.mapSource === "tautan") + '">Tautan peta resmi</button>' +
      "</div>" +
      '<div class="map-wrap"><canvas id="attack-canvas" width="1100" height="550" aria-label="Peta serangan dunia"></canvas><div class="radar-sweep" aria-hidden="true"></div></div>' +
      '<div class="map-legend"><span><i class="dot dot-gold"></i>Asal terdeteksi</span><span><i class="dot dot-red"></i>Tujuan terdeteksi</span><span><i class="dot dot-id"></i>Indonesia</span></div>' +
      '<div class="grid grid-2" style="margin-top:14px">' +
        '<article class="card"><h3>Cuplikan umpan Check Point</h3><div id="map-feed"></div>' + stamp() + "<p>" + link(S.sources.checkpointMap, "Peta Check Point") + "</p></article>" +
        '<article class="card"><h3>Peta resmi lain</h3>' +
          '<p class="note">' + esc(S.cloudflare.liveNote) + "</p>" +
          '<p class="note">' + esc(S.fortinet.note) + "</p>" +
          "<p>" + link(S.sources.cloudflareRadar, "Cloudflare Radar") + " · " + link(S.sources.kasperskyMap, "Kaspersky") + " · " + link(S.sources.fortiguardMap, "FortiGuard") + " · " + link(S.sources.radwareMap, "Radware") + "</p>" +
        "</article>" +
      "</div>";
    fillMapFeed();
    bindMapControls();
    startMap();
  }

  function fillMapFeed() {
    const box = document.getElementById("map-feed");
    if (!box) return;
    if (state.mapSource === "tautan") {
      box.innerHTML = '<div class="fallback">Mode tautan: animasi tetap menampilkan cuplikan Check Point. Buka peta vendor untuk tampilan di situs mereka. Angka tidak dicampur.</div>';
      return;
    }
    box.innerHTML = "<ul class=\"plain-list\">" + state.mapPairs.slice(0, 8).map(function (p) {
      return "<li><strong>" + esc(p.s) + " → " + esc(p.d) + "</strong> · " + esc(p.name) + "</li>";
    }).join("") + "</ul>";
  }

  function bindMapControls() {
    const pause = document.getElementById("btn-pause");
    const idBtn = document.getElementById("btn-id");
    if (pause) pause.onclick = function () {
      state.mapPaused = !state.mapPaused;
      pause.textContent = state.mapPaused ? "Lanjutkan animasi" : "Jeda animasi";
      toast(state.mapPaused ? "Animasi dijeda" : "Animasi dilanjutkan");
    };
    if (idBtn) idBtn.onclick = function () {
      state.highlightId = !state.highlightId;
      state.mapCache = null;
      idBtn.setAttribute("aria-pressed", String(state.highlightId));
      toast(state.highlightId ? "Indonesia disorot" : "Sorotan Indonesia dimatikan");
    };
    views.peta.querySelectorAll("[data-map-source]").forEach(function (btn) {
      btn.onclick = function () {
        state.mapSource = btn.getAttribute("data-map-source");
        views.peta.querySelectorAll("[data-map-source]").forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === btn));
        });
        fillMapFeed();
      };
    });
  }

  function project(lat, lon, w, h) {
    return { x: ((lon + 180) / 360) * w, y: ((90 - lat) / 180) * h };
  }

  function drawWorldBase(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#081626");
    g.addColorStop(1, "#06101c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(212,175,55,0.07)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += w / 12) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y <= h; y += h / 6) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    WORLD.features.forEach(function (feat) {
      const isId = feat.iso === "ID" || feat.iso === "IDN";
      ctx.beginPath();
      feat.rings.forEach(function (ring) {
        ring.forEach(function (pt, i) {
          const p = project(pt[1], pt[0], w, h);
          if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
      });
      ctx.fillStyle = isId && state.highlightId ? "rgba(86, 168, 132, 0.92)" : "#1a3d66";
      ctx.fill("evenodd");
      ctx.strokeStyle = isId && state.highlightId ? "rgba(180, 230, 200, 0.9)" : "rgba(212, 175, 55, 0.38)";
      ctx.lineWidth = isId && state.highlightId ? 1.4 : 0.7;
      ctx.stroke();
    });
    if (state.highlightId) {
      const id = project(-2.5, 118, w, h);
      ctx.fillStyle = "#f6f0e4";
      ctx.font = "12px sans-serif";
      ctx.fillText("Indonesia", id.x + 8, id.y - 8);
    }
  }

  function ensureMapCache(w, h, dpr) {
    const key = w + "x" + h + ":" + dpr + ":" + state.highlightId;
    if (state.mapCache && state.mapCacheKey === key) return state.mapCache;
    const off = document.createElement("canvas");
    off.width = Math.round(w * dpr);
    off.height = Math.round(h * dpr);
    const octx = off.getContext("2d");
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawWorldBase(octx, w, h);
    state.mapCache = off;
    state.mapCacheKey = key;
    return off;
  }

  function startMap() {
    const canvas = document.getElementById("attack-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    cancelAnimationFrame(state.animId);
    state.mapCache = null;
    state.pulses = state.mapPairs.map(function (p, i) {
      return { pair: p, t: (i * 0.13) % 1 };
    });
    function fitCanvas() {
      const cssW = Math.max(280, Math.floor(canvas.clientWidth || 1100));
      const cssH = Math.round(cssW / 2);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: cssW, h: cssH, dpr: dpr };
    }
    function frame(now) {
      if (!document.getElementById("attack-canvas")) return;
      const size = fitCanvas();
      const w = size.w;
      const h = size.h;
      const cache = ensureMapCache(w, h, size.dpr);
      ctx.drawImage(cache, 0, 0, w, h);
      if (!reduceMotion) {
        const sweep = ((now || 0) / 4200) % 1;
        const cx = w * 0.5;
        const cy = h * 0.52;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(sweep * Math.PI * 2);
        const rg = ctx.createLinearGradient(0, 0, w * 0.42, 0);
        rg.addColorStop(0, "rgba(212,175,55,0.16)");
        rg.addColorStop(1, "rgba(212,175,55,0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, Math.max(w, h) * 0.55, -0.18, 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      state.pulses.forEach(function (pulse) {
        const a = project(pulse.pair.sla, pulse.pair.slo, w, h);
        const b = project(pulse.pair.dla, pulse.pair.dlo, w, h);
        const mx = (a.x + b.x) / 2;
        const my = Math.min(a.y, b.y) - Math.max(28, Math.abs(b.x - a.x) * 0.12);
        ctx.save();
        ctx.shadowColor = "rgba(240, 215, 140, 0.85)";
        ctx.shadowBlur = 10;
        ctx.strokeStyle = "rgba(240, 215, 140, 0.78)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(mx, my, b.x, b.y);
        ctx.stroke();
        ctx.restore();
        if (!state.mapPaused && !reduceMotion) pulse.t = (pulse.t + 0.008) % 1;
        const t = pulse.t;
        const x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * mx + t * t * b.x;
        const y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * my + t * t * b.y;
        ctx.fillStyle = "#fff4cc";
        ctx.beginPath(); ctx.arc(x, y, 3.1, 0, Math.PI * 2); ctx.fill();
        drawPulse(ctx, a.x, a.y, pulse.t, "#d4af37");
        drawPulse(ctx, b.x, b.y, (pulse.t + 0.35) % 1, "#e07a7a");
      });
      state.animId = requestAnimationFrame(frame);
    }
    state.animId = requestAnimationFrame(frame);
  }

  function drawPulse(ctx, x, y, t, color) {
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
    if (reduceMotion) return;
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.55 * (1 - t);
    ctx.lineWidth = 1.2;
    ctx.arc(x, y, 3 + t * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function renderNegara() {
    const q = state.countryQuery.trim().toLowerCase();
    const searching = q.length > 0 && !state.countryFocusId;
    function match(name) {
      if (state.countryFocusId) return true;
      return !searching || name.toLowerCase().indexOf(q) !== -1;
    }
    views.negara.innerHTML =
      '<div class="hero"><h2>Negara</h2>' +
      '<p class="lede">Peringkat penyerang dan tujuan dipisah per sumber. Indonesia disorot bila muncul pada daftar resmi.</p>' +
      stamp() + "</div>" +
      '<div class="toolbar no-print">' +
        '<input id="country-search" type="search" placeholder="Cari negara" value="' + esc(state.countryFocusId ? "" : state.countryQuery) + '" aria-label="Cari negara">' +
        '<button class="btn" type="button" id="btn-country-id" aria-pressed="' + state.countryFocusId + '">Tampilkan Indonesia</button>' +
        '<button class="btn" type="button" id="btn-country-reset">Reset cari</button>' +
      "</div>" +
      (state.countryFocusId ? '<p class="note" id="negara-focus-note">Sorotan Indonesia aktif. Tabel sumber tetap utuh; baris Indonesia ditandai bila ada pada daftar itu. Ringkasan Indonesia ada di panel bawah.</p>' : "") +
      '<div class="grid grid-2" id="negara-tables">' +
        tableCard("Radware · penyerang teratas, 1 jam", S.radware.attackers.filter(function (r) { return match(r.name); }), "share", S.sources.radwareMap, searching) +
        tableCard("Radware · tujuan teratas, 1 jam", S.radware.attacked.filter(function (r) { return match(r.name); }), "share", S.sources.radwareMap, searching) +
        tableCard("Check Point · tujuan teratas", S.checkpoint.topTargets.filter(function (r) { return match(r.name); }).map(function (r) {
          return { name: r.name, share: pct(r.fraction), id: r.id };
        }), "share", S.sources.checkpointMap, searching) +
        tableCard("Kaspersky · negara paling terinfeksi, minggu terakhir", S.kaspersky.worldInfected.filter(function (r) { return match(r.name); }), "share", S.sources.kasperskyStats, searching) +
      "</div>" +
      '<article class="panel" id="indonesia-panel"><h3>Indonesia</h3>' +
        "<p>Cloudflare Q3 2026: peringkat 3 tujuan, 2,93% total serangan. " + link(S.sources.cloudflareReport, "Laporan resmi") + "</p>" +
        "<p>Check Point: tujuan peringkat 3 pada topStats, fraksi relatif 0,396 terhadap tujuan teratas. Pada 29 Desember 2026 deret negara mencatat 859 serangan.</p>" +
        "<p>Kaspersky 30 Desember: On-Access Scan 42.198 deteksi, Intrusion Detection 30.668 deteksi.</p>" +
        '<p class="note">Lokasi sumber pada peta publik mengikuti geolokasi IP, bukan bukti pelaku berada di negara itu.</p>' +
        stamp() +
      "</article>";
    const search = document.getElementById("country-search");
    search.addEventListener("input", function () {
      state.countryFocusId = false;
      state.countryQuery = search.value;
      renderNegara();
      const again = document.getElementById("country-search");
      again.focus();
      again.setSelectionRange(again.value.length, again.value.length);
    });
    document.getElementById("btn-country-id").onclick = function () {
      state.countryFocusId = true;
      state.countryQuery = "";
      renderNegara();
      const panel = document.getElementById("indonesia-panel");
      if (panel) panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      toast("Sorotan Indonesia aktif");
    };
    document.getElementById("btn-country-reset").onclick = function () {
      state.countryFocusId = false;
      state.countryQuery = "";
      renderNegara();
    };
  }

  function tableCard(title, rows, shareKey, href, searching) {
    let body;
    if (rows.length) {
      body = "<table><thead><tr><th>#</th><th>Negara</th><th>Nilai sumber</th></tr></thead><tbody>" +
        rows.map(function (r, i) {
          const hi = /indonesia/i.test(r.name) || (state.countryFocusId && /indonesia/i.test(r.name)) ? ' class="highlight"' : "";
          return "<tr" + hi + "><td>" + (r.rank || i + 1) + "</td><td>" + esc(r.name) + "</td><td>" + esc(r[shareKey]) + "</td></tr>";
        }).join("") + "</tbody></table>";
    } else if (searching) {
      body = '<div class="fallback">Tidak ada baris yang cocok pada daftar sumber ini.</div>';
    } else {
      body = '<div class="fallback">Daftar sumber ini kosong pada snapshot.</div>';
    }
    return '<article class="card"><h3>' + esc(title) + "</h3>" + body + "<p>" + link(href, "Sumber resmi") + "</p></article>";
  }

  function renderJenis() {
    const tabs = [
      { id: "rce", label: "RCE" },
      { id: "disclosure", label: "Information Disclosure" },
      { id: "dos", label: "DoS" },
      { id: "malware", label: "Malware" }
    ];
    views.jenis.innerHTML =
      '<div class="hero"><h2>Jenis Serangan</h2>' +
      '<p class="lede">RCE, Information Disclosure, DoS, dan malware ditampilkan dari sumber yang memang mengukur jenis itu. Tidak ada penggabungan skor antar-vendor.</p>' +
      stamp() + "</div>" +
      '<div class="toolbar no-print">' +
        tabs.map(function (t) {
          return '<button class="btn" type="button" data-attack-tab="' + t.id + '" aria-pressed="' + (state.attackTab === t.id) + '">' + t.label + "</button>";
        }).join("") +
      "</div>" +
      '<div id="jenis-body"></div>';
    views.jenis.querySelectorAll("[data-attack-tab]").forEach(function (btn) {
      btn.onclick = function () {
        state.attackTab = btn.getAttribute("data-attack-tab");
        renderJenis();
      };
    });
    const body = document.getElementById("jenis-body");
    if (state.attackTab === "rce") {
      const rows = S.cves.filter(function (c) { return c.category === "rce"; });
      body.innerHTML = '<article class="panel"><h3>RCE pada katalog CISA KEV yang relevan dengan stack umum</h3>' + cveTable(rows) +
        "<p>Cuplikan umpan Check Point juga memuat deteksi bernama Remote Code Execution, termasuk Apache Log4j CVE-2021-44228.</p>" +
        "<p>" + link(S.sources.cisaKev, "Katalog CISA KEV") + "</p></article>";
    } else if (state.attackTab === "disclosure") {
      const rows = S.cves.filter(function (c) { return c.category === "disclosure"; });
      body.innerHTML = '<article class="panel"><h3>Information Disclosure dan kebocoran terkait</h3>' + cveTable(rows) +
        "<p>Radware, interval 1 jam: Data theft " + esc(S.radware.application[2].share) + " pada pelanggaran aplikasi.</p>" +
        "<p>" + link(S.sources.radwareMap, "Radware") + " · " + link(S.sources.cisaKev, "CISA KEV") + "</p></article>";
    } else if (state.attackTab === "dos") {
      body.innerHTML =
        '<div class="grid grid-2">' +
          '<article class="card"><h3>Radware · vektor jaringan, 1 jam</h3>' + shareTable(S.radware.network) + "<p>" + link(S.sources.radwareMap, "Radware") + "</p></article>" +
          '<article class="card"><h3>Cloudflare · laporan Q3 2026</h3><ul class="plain-list">' +
            S.cloudflare.vectors.map(function (v) { return "<li>" + esc(v.name) + ": " + esc(v.value) + "</li>"; }).join("") +
            "<li>Rata-rata " + esc(S.cloudflare.attacksPerHour) + " serangan lapisan jaringan per jam</li></ul>" +
            stamp("laporan 29 Oktober 2026") +
            "<p>" + link(S.sources.cloudflareReport, "Laporan Cloudflare") + " · " + link(S.sources.cloudflareRadar, "Cloudflare Radar") + "</p></article>" +
        "</div>" +
        '<article class="panel"><h3>Kaspersky IDS dunia</h3><p>Deteksi intrusion detection 30 Desember: <strong>' +
        S.kaspersky.worldSeries.ids[6].count.toLocaleString("id-ID") + "</strong></p>" + stamp("grafik resmi Kaspersky") +
        "<p>" + link(S.sources.kasperskyStats, "Kaspersky") + "</p></article>" +
        iscPanel();
    } else {
      body.innerHTML =
        '<div class="grid grid-2">' +
          '<article class="card"><h3>Check Point · jenis malware teratas</h3>' +
            shareTable(S.checkpoint.malwareTypes.map(function (m) { return { name: m.name, share: pct(m.fraction) }; })) +
            "<p>" + link(S.sources.checkpointMap, "Check Point") + "</p></article>" +
          '<article class="card"><h3>Kaspersky · On-Access Scan, minggu terakhir</h3>' +
            shareTable(S.kaspersky.oasTop.map(function (m) { return { name: m.name, share: m.share }; })) +
            "<p>" + link(S.sources.kasperskyStats, "Kaspersky") + "</p></article>" +
        "</div>" +
        '<article class="panel"><h3>Kaspersky dunia, 30 Desember</h3>' +
          "<p>OAS " + S.kaspersky.worldSeries.oas[6].count.toLocaleString("id-ID") +
          " · WAV " + S.kaspersky.worldSeries.wav[6].count.toLocaleString("id-ID") +
          " · MAV " + S.kaspersky.worldSeries.mav[6].count.toLocaleString("id-ID") +
          " · Ransomware " + S.kaspersky.worldSeries.rmw[6].count.toLocaleString("id-ID") + "</p>" +
          stamp("grafik resmi Kaspersky") + "</article>";
    }
  }

  function shareTable(rows) {
    return "<table><thead><tr><th>Jenis</th><th>Nilai</th></tr></thead><tbody>" +
      rows.map(function (r) { return "<tr><td>" + esc(r.name) + "</td><td>" + esc(r.share) + "</td></tr>"; }).join("") +
      "</tbody></table>";
  }
  function cveTable(rows) {
    return "<table><thead><tr><th>CVE</th><th>Produk</th><th>Ringkas</th></tr></thead><tbody>" +
      rows.map(function (c) {
        return "<tr><td>" + link(c.nvd, c.id) + "</td><td>" + esc(c.vendor + " " + c.product) + "</td><td>" + esc(c.summary) + "</td></tr>";
      }).join("") + "</tbody></table>";
  }

  function renderServer() {
    const rows = S.servers.filter(function (s) {
      if (state.serverFilter === "semua") return true;
      return s.status === state.serverFilter;
    });
    views.server.innerHTML =
      '<div class="hero"><h2>Server Kita</h2>' +
      '<p class="lede">Sembilan layanan, ringkasan sehat atau down. Tidak ada IP, token, atau data login. Angka CPU, RAM, disk, dan uptime adalah cuplikan pemantauan internal, bukan statistik vendor ancaman.</p>' +
      stamp("cuplikan internal 1 Januari 2027") + "</div>" +
      '<div class="grid grid-3">' +
        cardStat("Status gabungan", healthyCount(), "/" + S.servers.length + " sehat", "Semua layanan pada cuplikan ini berstatus sehat.", "#view-server") +
        cardStatText("Biaya Oracle", S.oracleCost.amount, S.oracleCost.detail, S.sources.oracleFree) +
        cardStat("Alarm aktif", 0, "", "Tidak ada alarm pada ringkasan saat ini.", S.sources.oracleStatus) +
      "</div>" +
      '<div class="toolbar no-print">' +
        '<button class="btn" type="button" data-server-filter="semua" aria-pressed="' + (state.serverFilter === "semua") + '">Semua</button>' +
        '<button class="btn" type="button" data-server-filter="sehat" aria-pressed="' + (state.serverFilter === "sehat") + '">Sehat</button>' +
        '<button class="btn" type="button" data-server-filter="down" aria-pressed="' + (state.serverFilter === "down") + '">Down</button>' +
        '<button class="btn" type="button" id="btn-server-refresh">Muat ulang ringkasan</button>' +
      "</div>" +
      '<div class="grid grid-3 server-grid">' +
        (rows.length ? rows.map(serverCard).join("") : '<div class="fallback">Tidak ada server berstatus down pada cuplikan ini.</div>') +
      "</div>" +
      '<article class="panel"><h3>Status penyedia publik</h3>' +
        "<p>Aiven: fully operational pada " + link(S.sources.aivenStatus, "status.aiven.io") + " saat diambil.</p>" +
        "<p>Oracle: " + link(S.sources.oracleStatus, "OCI Status") + ". Tencent: " + link(S.sources.tencentStatus, "Health Dashboard") + ".</p>" +
      "</article>";
    views.server.querySelectorAll("[data-server-filter]").forEach(function (btn) {
      btn.onclick = function () {
        state.serverFilter = btn.getAttribute("data-server-filter");
        renderServer();
      };
    });
    document.getElementById("btn-server-refresh").onclick = function () {
      toast("Ringkasan server dimuat ulang dari cuplikan lokal");
      renderServer();
    };
    animateStats(views.server);
  }

  function serverCard(s) {
    const pill = s.status === "sehat" ? "pill-ok" : "pill-bad";
    return '<article class="card"><h3>' + esc(s.name) + '</h3><span class="pill ' + pill + '">' + esc(s.status) + "</span>" +
      '<div class="metric-row"><div>CPU: ' + esc(s.cpu) + "</div><div>RAM: " + esc(s.ram) + "</div><div>Disk: " + esc(s.disk) + "</div><div>Uptime: " + esc(s.uptime) + "</div></div>" +
      '<p class="note">Alarm: ' + esc(s.alarm) + ". " + esc(s.note) + "</p></article>";
  }

  function renderCve() {
    const meta = currentKevMeta();
    const live = !!state.kevLive;
    let body;
    let filters;
    if (live) {
      const recent = state.kevLive.recent.filter(function (c) {
        if (state.cveFilter === "baru") return daysUntil(c.added) >= -14;
        if (state.cveFilter === "tenggat") return daysUntil(c.due) >= 0;
        return true;
      });
      filters =
        '<button class="btn" type="button" data-cve-filter="semua" aria-pressed="' + (state.cveFilter === "semua" || state.cveFilter === "rce" || state.cveFilter === "disclosure") + '">Semua</button>' +
        '<button class="btn" type="button" data-cve-filter="baru" aria-pressed="' + (state.cveFilter === "baru") + '">Ditambah 14 hari</button>' +
        '<button class="btn" type="button" data-cve-filter="tenggat" aria-pressed="' + (state.cveFilter === "tenggat") + '">Tenggat aktif</button>';
      body = '<p class="note">Menampilkan ' + recent.length + " dari " + state.kevLive.recent.length + ' entri terbaru katalog.</p>' +
        (recent.length ? recent.map(kevCard).join("") : '<div class="fallback">Tidak ada CVE pada filter ini.</div>');
    } else {
      const rows = S.cves.filter(function (c) {
        if (state.cveFilter === "rce" || state.cveFilter === "disclosure") return c.category === state.cveFilter;
        return true;
      });
      filters =
        '<button class="btn" type="button" data-cve-filter="semua" aria-pressed="' + (state.cveFilter === "semua" || state.cveFilter === "baru" || state.cveFilter === "tenggat") + '">Semua</button>' +
        '<button class="btn" type="button" data-cve-filter="rce" aria-pressed="' + (state.cveFilter === "rce") + '">RCE</button>' +
        '<button class="btn" type="button" data-cve-filter="disclosure" aria-pressed="' + (state.cveFilter === "disclosure") + '">Disclosure</button>';
      body = rows.length ? rows.map(cveCard).join("") : '<div class="fallback">Tidak ada CVE pada filter ini.</div>';
    }
    views.cve.innerHTML =
      '<div class="hero"><h2>CVE Urgent</h2>' +
      '<p class="lede">Katalog CISA Known Exploited Vulnerabilities: celah yang dieksploitasi aktif. Status tambalan mengikuti tenggat CISA, lalu wajib diverifikasi di server sendiri. Ini data berkala atau potret waktu ambil, bukan siaran per detik.</p>' +
      "<p>Katalog versi " + esc(meta.catalogVersion) + ", " + Number(meta.count).toLocaleString("id-ID") + " entri, rilis " + esc(meta.dateReleased) + ".</p>" +
      feedStamp(state.feeds.kev, "katalog CISA 31 Desember 2026, potret " + S.fetchedAtLabel) +
      '<p class="note">' + esc(state.feeds.kev.note) + "</p></div>" +
      '<div class="toolbar no-print">' + filters +
        '<button class="btn" type="button" id="btn-cve-refresh">Ambil ulang katalog KEV</button>' +
      "</div>" +
      '<div class="grid">' + body + "</div>" +
      nvdPanel() +
      '<p class="note">' + link(S.sources.cisaKev, "Katalog CISA") + " · " + link(S.sources.nvd, "NVD") + "</p>";
    views.cve.querySelectorAll("[data-cve-filter]").forEach(function (btn) {
      btn.onclick = function () {
        state.cveFilter = btn.getAttribute("data-cve-filter");
        renderCve();
      };
    });
    document.getElementById("btn-cve-refresh").onclick = function () { refreshFeeds(true); };
  }

  function kevCard(c) {
    const overdue = daysUntil(c.due) < 0;
    return '<article class="card"><h3>' + esc(c.id) + " · " + esc(c.product) + "</h3>" +
      '<span class="pill ' + (overdue ? "pill-warn" : "pill-ok") + '">' + (overdue ? "Tenggat CISA lewat" : "Dalam jendela tambalan") + "</span>" +
      "<p>" + esc(c.name) + "</p><p class=\"note\">" + esc(c.summary) + "</p>" +
      "<p>Ditambah " + esc(c.added) + " · tenggat " + esc(c.due) + " · ransomware: " + esc(c.ransom) + "</p>" +
      "<p>" + link("https://nvd.nist.gov/vuln/detail/" + c.id, "NVD") + " · " + link(S.sources.cisaKev, "Katalog CISA") + "</p></article>";
  }

  function cveCard(c) {
    const overdue = daysUntil(c.due) < 0;
    return '<article class="card"><h3>' + esc(c.id) + " · " + esc(c.product) + "</h3>" +
      '<span class="pill ' + (overdue ? "pill-warn" : "pill-ok") + '">' + (overdue ? "Tenggat CISA lewat" : "Dalam jendela tambalan") + "</span>" +
      "<p>" + esc(c.name) + "</p><p class=\"note\">" + esc(c.summary) + "</p>" +
      "<p>Ditambah " + esc(c.added) + " · tenggat " + esc(c.due) + " · ransomware: " + esc(c.ransom) + "</p>" +
      "<p>" + esc(c.patch) + "</p>" +
      "<p>" + link(c.nvd, "NVD") + " · " + link(c.vendorUrl, "Advisory vendor") + "</p></article>";
  }

  function renderJadwal() {
    views.jadwal.innerHTML =
      '<div class="hero"><h2>Jadwal dan Tenggat</h2>' +
      '<p class="lede">Hitung mundur memakai tanggal konsep. Domain cyberz.indo.dev gratis sampai 1 Januari 2028 dan tidak diperpanjang bila berbayar.</p></div>' +
      '<div class="toolbar no-print"><button class="btn" type="button" id="btn-jadwal-urut">' +
        (state.deadlineOrder === "dekat" ? "Urutkan terjauh" : "Urutkan terdekat") +
      "</button></div>" +
      '<div class="grid" id="jadwal-list"></div>';
    const sorted = S.deadlines.slice().sort(function (a, b) {
      return state.deadlineOrder === "dekat" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
    });
    paintDeadlines(sorted);
    document.getElementById("btn-jadwal-urut").onclick = function () {
      state.deadlineOrder = state.deadlineOrder === "dekat" ? "jauh" : "dekat";
      renderJadwal();
      toast(state.deadlineOrder === "dekat" ? "Tenggat diurutkan dari yang terdekat" : "Tenggat diurutkan dari yang terjauh");
    };
  }

  function paintDeadlines(list) {
    const box = document.getElementById("jadwal-list");
    box.innerHTML = list.map(function (d) {
      const left = daysUntil(d.date);
      const label = left > 0 ? left + " hari lagi" : left === 0 ? "Hari ini" : Math.abs(left) + " hari lewat";
      return '<article class="card deadline"><div><h3>' + esc(d.title) + "</h3><p class=\"note\">" + esc(d.detail) + "</p><p>" + esc(formatDate(d.date)) + "</p></div><div class=\"countdown\">" + esc(label) + "</div></article>";
    }).join("");
  }

  function mapSnapshotUrl() {
    const canvas = document.getElementById("attack-canvas");
    if (canvas) {
      try { return canvas.toDataURL("image/png"); } catch (e) { /* ignore */ }
    }
    const off = document.createElement("canvas");
    off.width = 1100;
    off.height = 550;
    const ctx = off.getContext("2d");
    drawWorldBase(ctx, 1100, 550);
    state.mapPairs.forEach(function (pair) {
      const a = project(pair.sla, pair.slo, 1100, 550);
      const b = project(pair.dla, pair.dlo, 1100, 550);
      ctx.strokeStyle = "rgba(180,140,40,0.8)";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + b.x) / 2, Math.min(a.y, b.y) - 36, b.x, b.y);
      ctx.stroke();
    });
    try { return off.toDataURL("image/png"); } catch (e) { return ""; }
  }

  function renderPrintReport() {
    const mapUrl = mapSnapshotUrl();
    const negaraRows = S.checkpoint.topTargets.map(function (r, i) {
      return "<tr><td>" + (i + 1) + "</td><td>" + esc(r.name) + "</td><td>" + esc(pct(r.fraction)) + "</td></tr>";
    }).join("");
    document.getElementById("print-report").innerHTML =
      "<h1>Laporan gabungan Cyberz</h1>" +
      "<p>Data berkala dan potret serangan, plus pantau server. Bukan siaran langsung per detik.</p>" +
      "<p>Potret vendor peta: " + esc(S.fetchedAtLabel) + "</p>" +
      "<p>CISA KEV: " + esc(state.feeds.kev.note) + " " + esc(state.feeds.kev.fetchedAtLabel || S.fetchedAtLabel) + "</p>" +
      "<p>ISC SANS: " + esc(state.feeds.isc.note) + " " + esc(state.feeds.isc.fetchedAtLabel || S.isc.fetchedAtLabel) + "</p>" +
      "<p>NVD: " + esc(state.feeds.nvd.note) + " " + esc(state.feeds.nvd.fetchedAtLabel || S.nvdLatest.fetchedAtLabel) + "</p>" +
      "<section><h2>1. Ringkasan</h2>" +
        "<p>Check Point pada potret: " + S.checkpoint.todayAttacks + " serangan.</p>" +
        "<p>Radware penyerang teratas: " + esc(S.radware.attackers[0].name) + " " + esc(S.radware.attackers[0].share) + ".</p>" +
        "<p>Check Point tujuan teratas: " + esc(S.checkpoint.topTargets[0].name) + ".</p>" +
        "<p>Layanan sehat: " + healthyCount() + "/" + S.servers.length + ". Biaya Oracle " + S.oracleCost.amount + ".</p>" +
        "<p>" + esc(S.cloudflare.liveNote) + "</p>" +
        "<p>Laporan Cloudflare " + esc(S.cloudflare.reportPeriod) + ": " + esc(S.cloudflare.networkAttacks) + " serangan lapisan jaringan.</p>" +
      "</section>" +
      "<section><h2>2. Peta Serangan</h2>" +
        (mapUrl ? '<img alt="Peta serangan potret waktu ambil" src="' + mapUrl + '">' : "<p>Peta potret tidak tersedia.</p>") +
        "<ul>" + state.mapPairs.slice(0, 8).map(function (p) {
          return "<li>" + esc(p.s) + " → " + esc(p.d) + " · " + esc(p.name) + "</li>";
        }).join("") + "</ul>" +
        "<p>Sumber: Check Point Threat Map. Cloudflare Radar: buka tautan resmi bila angka potret tidak tersedia. Peta Fortinet Live: https://fortiguard.fortinet.com/threat-map</p>" +
      "</section>" +
      "<section><h2>3. Negara</h2>" +
        "<p>Radware penyerang: " + S.radware.attackers.map(function (r) { return esc(r.name + " " + r.share); }).join(", ") + ".</p>" +
        "<p>Radware tujuan: " + S.radware.attacked.map(function (r) { return esc(r.name + " " + r.share); }).join(", ") + ".</p>" +
        "<table><thead><tr><th>#</th><th>Tujuan Check Point</th><th>Nilai</th></tr></thead><tbody>" + negaraRows + "</tbody></table>" +
        "<p>Indonesia: Cloudflare Q3 peringkat 3 tujuan 2,93%; Check Point tujuan peringkat 3; Kaspersky OAS 42.198 pada 30 Desember.</p>" +
      "</section>" +
      "<section><h2>4. Jenis Serangan</h2>" +
        "<p>RCE/KEV: " + S.cves.filter(function (c) { return c.category === "rce"; }).map(function (c) { return esc(c.id); }).join(", ") + ".</p>" +
        "<p>Disclosure: " + S.cves.filter(function (c) { return c.category === "disclosure"; }).map(function (c) { return esc(c.id); }).join(", ") + ".</p>" +
        "<p>DoS Radware: " + S.radware.network.map(function (r) { return esc(r.name + " " + r.share); }).join(", ") + ".</p>" +
        "<p>Malware Check Point: " + S.checkpoint.malwareTypes.map(function (r) { return esc(r.name); }).join(", ") + ".</p>" +
      "</section>" +
      "<section><h2>5. Server Kita</h2>" +
        "<table><thead><tr><th>Layanan</th><th>Status</th><th>CPU</th><th>RAM</th><th>Disk</th><th>Uptime</th><th>Alarm</th></tr></thead><tbody>" +
        S.servers.map(function (s) {
          return "<tr><td>" + esc(s.name) + "</td><td>" + esc(s.status) + "</td><td>" + esc(s.cpu) + "</td><td>" + esc(s.ram) + "</td><td>" + esc(s.disk) + "</td><td>" + esc(s.uptime) + "</td><td>" + esc(s.alarm) + "</td></tr>";
        }).join("") + "</tbody></table>" +
      "</section>" +
      "<section><h2>6. CVE Urgent</h2>" +
        "<p>Katalog CISA versi " + esc(currentKevMeta().catalogVersion) + ", " + Number(currentKevMeta().count).toLocaleString("id-ID") + " entri.</p>" +
        "<table><thead><tr><th>CVE</th><th>Produk</th><th>Tenggat</th></tr></thead><tbody>" +
        (state.kevLive ? state.kevLive.recent : S.cves).map(function (c) {
          return "<tr><td>" + esc(c.id) + "</td><td>" + esc(c.product) + "</td><td>" + esc(c.due) + "</td></tr>";
        }).join("") + "</tbody></table>" +
        "<p>NVD terbaru: " + currentNvd().items.map(function (c) { return esc(c.id); }).join(", ") + ".</p>" +
      "</section>" +
      "<section><h2>7. Jadwal dan Tenggat</h2><ul>" +
        S.deadlines.map(function (d) {
          return "<li>" + esc(d.title) + " — " + esc(formatDate(d.date)) + "</li>";
        }).join("") +
      "</ul></section>";
  }

  function clearInactiveViews(active) {
    Object.keys(views).forEach(function (key) {
      const on = key === active;
      views[key].classList.toggle("active", on);
      views[key].hidden = !on;
      if (!on) views[key].innerHTML = "";
    });
  }

  function setView(name) {
    if (state.view === "negara" && name !== "negara") {
      state.countryQuery = "";
      state.countryFocusId = false;
    }
    state.view = name;
    cancelAnimationFrame(state.animId);
    state.animId = 0;
    clearInactiveViews(name);
    document.querySelectorAll(".side-nav button").forEach(function (btn) {
      if (btn.getAttribute("data-view") === name) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    document.getElementById("side-nav").classList.remove("open");
    document.getElementById("btn-menu").setAttribute("aria-expanded", "false");
    renderCurrent();
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    const main = document.querySelector("main");
    if (main) main.scrollTop = 0;
  }

  function renderCurrent() {
    snapshotBanner();
    if (state.view === "ringkasan") renderRingkasan();
    if (state.view === "peta") renderPeta();
    if (state.view === "negara") renderNegara();
    if (state.view === "jenis") renderJenis();
    if (state.view === "server") renderServer();
    if (state.view === "cve") renderCve();
    if (state.view === "jadwal") renderJadwal();
    const active = views[state.view];
    if (active) {
      active.classList.remove("view-enter");
      void active.offsetWidth;
      active.classList.add("view-enter");
    }
  }

  async function fetchJson(url, ms) {
    const ctrl = new AbortController();
    const t = setTimeout(function () { ctrl.abort(); }, ms || 8000);
    try {
      const res = await fetch(url, { signal: ctrl.signal, cache: "no-store" });
      if (res.status === 429) throw new Error("batas laju");
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } finally {
      clearTimeout(t);
    }
  }

  function failReason(err) {
    const msg = String(err && err.message ? err.message : err || "");
    if (/batas laju|429/.test(msg)) return "batas laju tercapai";
    if (/Failed to fetch|NetworkError|CORS|Load failed/i.test(msg) || (err && err.name === "TypeError")) return "CORS atau jaringan menolak";
    if (/abort/i.test(msg) || (err && err.name === "AbortError")) return "waktu habis";
    return msg || "gagal diambil";
  }

  function markFeed(key, ok, note, fetchedAtLabel) {
    const feed = state.feeds[key];
    feed.attemptLabel = nowLabel();
    if (ok) {
      feed.status = "berhasil";
      feed.mode = "berkala";
      feed.fetchedAtLabel = fetchedAtLabel || feed.attemptLabel;
      feed.note = note;
    } else {
      feed.status = "gagal";
      if (feed.mode !== "berkala") feed.mode = "snapshot";
      feed.note = note;
    }
  }

  function parseTopports(raw) {
    const ports = [];
    Object.keys(raw || {}).forEach(function (key) {
      const row = raw[key];
      if (row && typeof row === "object" && row.targetport != null) ports.push(row);
    });
    ports.sort(function (a, b) { return Number(a.rank) - Number(b.rank); });
    return { date: raw && raw.date ? raw.date : "", ports: ports };
  }

  function nvdItem(entry) {
    const cve = entry && entry.cve ? entry.cve : {};
    let summary = "";
    (cve.descriptions || []).forEach(function (d) {
      if (!summary && d.lang === "en") summary = d.value || "";
    });
    let score = null;
    let severity = "";
    const metrics = cve.metrics || {};
    ["cvssMetricV31", "cvssMetricV30", "cvssMetricV2"].forEach(function (key) {
      if (score == null && metrics[key] && metrics[key][0]) {
        const m = metrics[key][0];
        const data = m.cvssData || {};
        score = data.baseScore;
        severity = m.baseSeverity || data.baseSeverity || "";
      }
    });
    return {
      id: cve.id,
      published: cve.published || "",
      score: score,
      severity: severity,
      summary: String(summary).slice(0, 220)
    };
  }

  async function loadKev() {
    const urls = [
      { url: S.sources.cisaKevJson, label: "katalog resmi CISA" },
      { url: S.sources.cisaKevGithub, label: "cermin resmi CISA di GitHub cisagov/kev-data" }
    ];
    let lastErr = null;
    for (let i = 0; i < urls.length; i++) {
      try {
        const data = await fetchJson(urls[i].url, 20000);
        if (!data || !data.catalogVersion || !Array.isArray(data.vulnerabilities)) throw new Error("format katalog tidak dikenali");
        const recent = data.vulnerabilities.slice().sort(function (a, b) {
          return String(b.dateAdded || "").localeCompare(String(a.dateAdded || ""));
        }).slice(0, 40).map(function (v) {
          return {
            id: v.cveID,
            vendor: v.vendorProject || "",
            product: v.product || "",
            name: v.vulnerabilityName || v.cveID,
            added: v.dateAdded || "",
            due: v.dueDate || "",
            ransom: v.knownRansomwareCampaignUse || "Unknown",
            summary: v.shortDescription || ""
          };
        });
        state.kevLive = {
          catalogVersion: data.catalogVersion,
          count: data.count || data.vulnerabilities.length,
          dateReleased: data.dateReleased || "",
          recent: recent
        };
        markFeed("kev", true, "Berhasil dari peramban via " + urls[i].label + ". Versi " + data.catalogVersion + ".", nowLabel());
        return;
      } catch (err) {
        lastErr = err;
      }
    }
    markFeed("kev", false, "Pengambilan katalog gagal (" + failReason(lastErr) + "). Potret cadangan dan tautan resmi ditampilkan.");
  }

  async function loadIsc() {
    try {
      const end = new Date();
      const start = new Date(end.getTime() - 6 * 86400000);
      const portDay = new Date(end.getTime() - 86400000);
      const info = await fetchJson(S.sources.iscInfocon, 12000);
      const daily = await fetchJson("https://isc.sans.edu/api/dailysummary/" + isoDay(start) + "/" + isoDay(end) + "?json", 12000);
      const portsRaw = await fetchJson("https://isc.sans.edu/api/topports/records/8/" + isoDay(portDay) + "?json", 12000);
      if (!Array.isArray(daily) || !daily.length) throw new Error("deret harian kosong");
      const parsed = parseTopports(portsRaw);
      state.iscLive = {
        fetchedAtLabel: nowLabel(),
        infocon: info && info.status ? info.status : "tidak tersedia",
        note: S.isc.note,
        daily: daily.map(function (d) {
          return { date: d.date, records: Number(d.records), sources: Number(d.sources), targets: Number(d.targets) };
        }),
        topportsDate: parsed.date || isoDay(portDay),
        topports: parsed.ports
      };
      markFeed("isc", true, "Berhasil dari peramban. Tren harian ISC SANS dimuat.", state.iscLive.fetchedAtLabel);
    } catch (err) {
      markFeed("isc", false, "Pengambilan ISC gagal (" + failReason(err) + "). Potret cadangan dan tautan resmi ditampilkan.");
    }
  }

  async function loadNvd() {
    try {
      const end = new Date();
      const start = new Date(end.getTime() - 2 * 86400000);
      const base = S.sources.nvdApi + "?pubStartDate=" + encodeURIComponent(nvdWindowStamp(start)) +
        "&pubEndDate=" + encodeURIComponent(nvdWindowStamp(end));
      const meta = await fetchJson(base + "&resultsPerPage=1", 20000);
      const total = Number(meta.totalResults || 0);
      const take = 12;
      const page = total
        ? await fetchJson(base + "&resultsPerPage=" + take + "&startIndex=" + Math.max(0, total - take), 25000)
        : { vulnerabilities: [] };
      const items = (page.vulnerabilities || []).map(nvdItem).filter(function (c) { return c.id; });
      items.sort(function (a, b) { return String(b.published).localeCompare(String(a.published)); });
      state.nvdLive = {
        fetchedAtLabel: nowLabel(),
        windowLabel: "CVE terbit " + isoDay(start) + " sampai " + isoDay(end),
        totalInWindow: total,
        items: items
      };
      markFeed("nvd", true, "Berhasil dari peramban tanpa kunci API. " + total.toLocaleString("id-ID") + " CVE pada jendela 2 hari.", state.nvdLive.fetchedAtLabel);
    } catch (err) {
      markFeed("nvd", false, "Pengambilan NVD gagal (" + failReason(err) + "). Potret cadangan dan tautan resmi ditampilkan.");
    }
  }

  async function refreshFeeds(manual) {
    if (state.feedBusy) return;
    state.feedBusy = true;
    if (manual) toast("Mengambil data berkala…");
    state.feeds.kev.status = "menunggu";
    state.feeds.isc.status = "menunggu";
    state.feeds.nvd.status = "menunggu";
    renderFeedStatus();
    await Promise.all([loadKev(), loadIsc(), loadNvd()]);
    state.feedBusy = false;
    state.lastFeedAt = Date.now();
    state.refreshNote = "CISA KEV: " + state.feeds.kev.note + " ISC SANS: " + state.feeds.isc.note + " NVD: " + state.feeds.nvd.note;
    if (state.view === "ringkasan" || state.view === "jenis" || state.view === "cve") renderCurrent();
    else snapshotBanner();
    renderPrintReport();
    if (manual) toast("Pengambilan berkala selesai");
  }

  async function refreshAll() {
    await refreshFeeds(true);
  }

  document.querySelectorAll(".side-nav button").forEach(function (btn) {
    btn.addEventListener("click", function () { setView(btn.getAttribute("data-view")); });
  });
  document.getElementById("btn-menu").addEventListener("click", function () {
    const nav = document.getElementById("side-nav");
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    this.setAttribute("aria-expanded", String(open));
    if (open) {
      const header = document.querySelector(".app-header");
      nav.style.top = Math.round(header.getBoundingClientRect().bottom + 8) + "px";
    }
  });
  document.getElementById("btn-print").addEventListener("click", function () {
    renderPrintReport();
    window.print();
  });
  window.addEventListener("beforeprint", renderPrintReport);
  document.getElementById("btn-refresh").addEventListener("click", refreshAll);

  clearInactiveViews("ringkasan");
  renderCurrent();
  renderPrintReport();
  refreshFeeds(false);
  setInterval(function () { refreshFeeds(false); }, FEED_INTERVAL_MS);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState !== "visible") return;
    if (!state.lastFeedAt || Date.now() - state.lastFeedAt >= FEED_INTERVAL_MS) refreshFeeds(false);
  });
})();
