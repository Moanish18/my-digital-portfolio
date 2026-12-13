/* Portfolio renderer. All content comes from window.PORTFOLIO (data.js). */
(function () {
  "use strict";
  const D = window.PORTFOLIO;
  if (!D) { console.error("data.js missing"); return; }

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parseMonth = s => { const m = /^([A-Z][a-z]{2}) (\d{4})/.exec(s || ""); return m ? { y: +m[2], m: MONTHS.indexOf(m[1]) } : null; };

  /* Personal projects that are not on LinkedIn */
  const EXTRA_PROJECTS = [{
    title: "Skyline Tycoon – Idle Tycoon Browser Game",
    start: "Nov 2026", end: "Nov 2026", org: "Personal",
    skills: "JavaScript, Canvas, PWA",
    link: "https://moanish18.github.io/skyline-tycoon/",
    description: "An idle tycoon game built from scratch out of curiosity: could I make my own version of the idle games I love?\nWhat's inside:\n• 25 floors to build, from a lemonade stand to a universe forge\n• 6 characters to unlock, each with different perks\n• A \"Rebrand\" prestige system that resets your empire for permanent Fame\n• Offline earnings, combo tapping and bonus drones to catch\n• An animated skyline with a day/night cycle\n• Achievements, sound effects and save export\nWhat I learned:\nIdle games look simple, but the maths underneath is wild. Exponential costs, income multipliers and prestige loops all have to stay in balance. I also learned how canvas animation, offline-first web apps, save systems and GitHub Pages hosting fit together. It is pure HTML, CSS and JavaScript with zero dependencies."
  }];
  const PROJECTS = D.projects.concat(EXTRA_PROJECTS);
  const ORG_SHORT = { "Dyau Pte Ltd": "Dyau", "Mandai Wildlife Group": "Mandai", "Temasek Polytechnic": "Temasek Poly", "Personal": "Personal" };

  /* ───────── Rich text from LinkedIn descriptions ───────── */
  function rich(text) {
    const lines = String(text || "").split("\n").map(l => l.trim()).filter(Boolean);
    let html = "", list = [];
    const flush = () => { if (list.length) { html += "<ul>" + list.map(li => "<li>" + esc(li) + "</li>").join("") + "</ul>"; list = []; } };
    for (const l of lines) {
      if (/^[•\-–]\s*/.test(l)) { list.push(l.replace(/^[•\-–]\s*/, "")); continue; }
      const isHead = (l.length < 48 && !/[.!?]$/.test(l)) || (/:$/.test(l) && l.length < 70);
      if (isHead && /^(\p{Extended_Pictographic}|[A-Z])/u.test(l)) {
        // short un-punctuated lines inside a list block are list items, otherwise sub-heads
        if (list.length && !/:$/.test(l) && !/^\p{Extended_Pictographic}/u.test(l)) { list.push(l); continue; }
        flush(); html += "<h5>" + esc(l.replace(/:$/, "")) + "</h5>"; continue;
      }
      flush(); html += "<p>" + esc(l) + "</p>";
    }
    flush();
    return html;
  }

  /* ───────── Small things ───────── */
  if (D.updated) {
    const dt = new Date(D.updated + "T00:00:00");
    $$("[data-updated]").forEach(el => el.textContent = MONTHS[dt.getMonth()] + " " + dt.getFullYear());
  }
  if ($("#langs") && D.profile.languages && D.profile.languages.length) {
    $("#langs").innerHTML = D.profile.languages.map(l => esc(l.language) + "<br><span>" + esc(l.proficiency) + "</span>").join("<br>");
  }

  // National Service countdown (7 Jan 2027, Singapore time)
  (function () {
    const days = Math.ceil((new Date("2027-01-07T00:00:00+08:00") - new Date()) / 86400000);
    const t = days > 1 ? days + " days to enlistment" : days === 1 ? "Enlisting tomorrow" : days === 0 ? "Enlisting today" : "Currently serving National Service";
    $$("[data-ns]").forEach(el => el.textContent = t);
  })();

  // Progress bar + active nav link
  const progress = $("#progress");
  const navLinks = $$("nav.top .links a");
  const sections = navLinks.map(a => $(a.getAttribute("href"))).filter(Boolean);
  function onScroll() {
    const h = document.documentElement;
    progress.style.width = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) * 100) + "%";
    let cur = null;
    for (const s of sections) if (s.getBoundingClientRect().top < 140) cur = s;
    navLinks.forEach(a => a.classList.toggle("active", cur && a.getAttribute("href") === "#" + cur.id));
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  // Reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.06 });
  $$(".reveal").forEach(el => io.observe(el));

  /* ───────── Stats band ───────── */
  const issuers = {};
  D.certs.forEach(c => { issuers[c.i] = (issuers[c.i] || 0) + 1; });
  const STATS = {
    certs: D.certs.length,
    issuers: Object.keys(issuers).length,
    projects: PROJECTS.length,
    roles: D.experience.length,
    skills: D.skills.length,
    followers: D.profile.followers || 0
  };
  function countUp(el, to) {
    if (reduced) { el.textContent = to.toLocaleString("en-SG"); return; }
    const t0 = performance.now(), dur = 1400;
    (function step(t) {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e).toLocaleString("en-SG");
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  $$("[data-count]").forEach(el => {
    const to = STATS[el.dataset.count];
    if (to == null) return;
    el.textContent = to.toLocaleString("en-SG");
    const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { countUp(el, to); o.disconnect(); } }, { threshold: 0.5 });
    o.observe(el);
  });

  /* ───────── Projects list ───────── */
  const pList = $("#projList"), pFilters = $("#projFilters");
  const orgs = ["All"].concat(Array.from(new Set(PROJECTS.map(p => p.org))));
  let curOrg = "All";
  if (pFilters) orgs.forEach(o => {
    const n = o === "All" ? PROJECTS.length : PROJECTS.filter(p => p.org === o).length;
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.setAttribute("aria-pressed", o === "All");
    b.innerHTML = esc(ORG_SHORT[o] || o) + "<b>" + n + "</b>";
    b.onclick = () => { curOrg = o; $$(".chip", pFilters).forEach(x => x.setAttribute("aria-pressed", x === b)); renderProjects(); };
    pFilters.appendChild(b);
  });
  function renderProjects() {
    const list = PROJECTS.filter(p => curOrg === "All" || p.org === curOrg);
    pList.innerHTML = list.map((p, i) => {
      const id = "p-" + slug(p.title);
      const when = p.start === p.end ? p.start : p.start + " – " + p.end;
      const tags = (p.skills || "").split(/,| and /).map(s => s.replace(/\+\d+ skills?/, "").trim()).filter(Boolean);
      return `<div class="prow" id="${id}">
        <button type="button" aria-expanded="false" aria-controls="${id}-b">
          <span class="pn">${String(i + 1).padStart(2, "0")} /</span>
          <span><span class="pt">${esc(p.title)}</span><span class="po">${esc(p.org)}</span></span>
          <span class="pm">${esc(when)}</span>
          <span class="px" aria-hidden="true">+</span>
        </button>
        <div class="pbody rich" id="${id}-b">${rich(p.description)}
          ${tags.length ? `<div class="ptags">${tags.map(t => "<span>" + esc(t) + "</span>").join("")}</div>` : ""}
          ${p.link ? `<p style="margin-top:16px"><a class="more" style="font-family:var(--mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--accent)" href="${esc(p.link)}" target="_blank" rel="noopener">Open project ↗</a></p>` : ""}
        </div></div>`;
    }).join("");
    $$(".prow > button", pList).forEach(b => b.onclick = () => toggleRow(b.parentElement));
  }
  function toggleRow(row, force) {
    const open = force != null ? force : !row.classList.contains("open");
    row.classList.toggle("open", open);
    row.querySelector("button").setAttribute("aria-expanded", open);
  }
  function openProject(id) {
    if (!pList) { location.href = "archive.html#" + id; return; }
    let row = document.getElementById(id);
    if (!row) { curOrg = "All"; $$(".chip", pFilters).forEach((x, i) => x.setAttribute("aria-pressed", i === 0)); renderProjects(); row = document.getElementById(id); }
    if (!row) return;
    toggleRow(row, true);
    row.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }
  if (pList) {
    renderProjects();
    if (/^#p-/.test(location.hash)) setTimeout(() => openProject(location.hash.slice(1)), 350);
  }
  $$("[data-open]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); openProject(a.dataset.open); }));

  /* ───────── Experience ───────── */
  if ($("#xpList")) {
  const AWARDS = { "Alphaeus Pte Ltd": "★ Operational Excellence Award", "Mandai Wildlife Group": "★ Letter of recommendation from supervisor" };
  const awarded = new Set();
  $("#xpList").innerHTML = D.experience.map((x, i) => {
    const now = /present/i.test(x.end);
    const award = AWARDS[x.company] && !awarded.has(x.company) ? (awarded.add(x.company), AWARDS[x.company]) : "";
    const company = x.company.replace("Distrubutions", "Distributions");
    return `<article class="xp${i === 0 ? " open" : ""}">
      <div class="when">${esc(x.start)} — ${now ? '<b class="now" style="font-weight:400">Present</b>' : esc(x.end)}<span>${esc(x.duration)} · ${esc(x.employment_type)}</span></div>
      <div>
        <h3>${esc(x.title)}</h3>
        <div class="co">${esc(company)} <i>· ${esc(x.location)}</i></div>
        <div class="clip rich">${rich(x.description)}</div>
        <button class="toggle" type="button">${i === 0 ? "Show less −" : "Read more +"}</button>
        ${award ? `<div><span class="award">${award}</span></div>` : ""}
      </div></article>`;
  }).join("");
  $$("#xpList .xp").forEach(a => {
    const b = a.querySelector(".toggle");
    b.onclick = () => { a.classList.toggle("open"); b.textContent = a.classList.contains("open") ? "Show less −" : "Read more +"; };
  });
  }

  /* ───────── Credentials: issuer bars ───────── */
  const issuerSorted = Object.entries(issuers).sort((a, b) => b[1] - a[1]);
  const top = issuerSorted.slice(0, 12), rest = issuerSorted.slice(12);
  const maxI = top[0][1];
  const PAGE = 24; let shown = PAGE; let renderCerts = () => {};
  const short = n => n.replace("Amazon Web Services (AWS)", "AWS").replace("The Linux Foundation", "Linux Foundation").replace("Google Cloud Skills Boost", "Google Cloud");
  // animate bars when visible
  const barIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { $$("i[data-w]", e.target).forEach(i => i.style.width = i.dataset.w + "%"); barIO.unobserve(e.target); }
  }), { threshold: 0.3 });
  if ($("#issuerBars")) {
  $("#issuerCount").textContent = issuerSorted.length + " issuers";
  $("#issuerBars").innerHTML = top.map(([n, c]) =>
    `<div class="row" data-issuer="${esc(n)}" role="button" tabindex="0" title="Show ${esc(n)} credentials"><span>${esc(short(n))}</span><span class="b"><i data-w="${(c / maxI * 100).toFixed(1)}"></i></span><em>${c}</em></div>`).join("") +
    `<div class="row" style="cursor:default"><span>${rest.length} others</span><span class="b"><i data-w="${(rest.reduce((s, r) => s + r[1], 0) / maxI * 100).toFixed(1)}" style="background:var(--ink-dim)"></i></span><em>${rest.reduce((s, r) => s + r[1], 0)}</em></div>`;
  $$("#issuerBars .row[data-issuer]").forEach(r => {
    const go = () => { $("#exIssuer").value = r.dataset.issuer; $("#exSearch").value = ""; $("#exYear").value = ""; shown = PAGE; renderCerts(); $("#explorer").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); };
    r.onclick = go; r.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
  });
  barIO.observe($("#issuerBars"));
  }
  $$("#neoCard, .neo").forEach(el => barIO.observe(el));

  /* ───────── Credentials: per-month chart ───────── */
  (function chart() {
    const svg = $("#certChart");
    if (!svg) return;
    const pts = D.certs.map(c => parseMonth(c.d)).filter(Boolean);
    const key = p => p.y * 12 + p.m;
    const lo = Math.min(...pts.map(key)), hi = Math.max(...pts.map(key));
    const counts = new Array(hi - lo + 1).fill(0);
    pts.forEach(p => counts[key(p) - lo]++);
    const W = 1000, H = 190, padB = 22, n = counts.length, bw = W / n, mx = Math.max(...counts);
    const label = k => MONTHS[k % 12] + " " + Math.floor(k / 12);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    let out = "";
    counts.forEach((c, i) => {
      const h = c ? Math.max(2, (c / mx) * (H - padB - 8)) : 0;
      out += `<rect class="bar${c >= mx * 0.45 ? " hot" : ""}" x="${(i * bw + 1).toFixed(2)}" y="${(H - padB - h).toFixed(2)}" width="${Math.max(1, bw - 2).toFixed(2)}" height="${h.toFixed(2)}" data-i="${i}"><title>${label(lo + i)}: ${c}</title></rect>`;
      if ((lo + i) % 12 === 0) out += `<text x="${(i * bw + 2).toFixed(1)}" y="${H - 6}">${Math.floor((lo + i) / 12)}</text>`;
    });
    svg.innerHTML = out;
    const peak = counts.indexOf(mx);
    $("#chartRange").textContent = label(lo) + " → " + label(hi);
    const note = $("#chartNote"), base = `Busiest month: ${label(lo + peak)}, with ${mx} credentials. Hover a bar for details.`;
    note.textContent = base;
    svg.addEventListener("mousemove", e => { const i = e.target.dataset && e.target.dataset.i; if (i != null) note.textContent = `${label(lo + +i)}: ${counts[i]} credential${counts[i] === 1 ? "" : "s"}`; });
    svg.addEventListener("mouseleave", () => note.textContent = base);
  })();

  /* ───────── Credentials: explorer ───────── */
  if ($("#exSearch")) {
  const exS = $("#exSearch"), exI = $("#exIssuer"), exY = $("#exYear");
  issuerSorted.forEach(([n, c]) => exI.insertAdjacentHTML("beforeend", `<option value="${esc(n)}">${esc(n)} (${c})</option>`));
  Array.from(new Set(D.certs.map(c => (parseMonth(c.d) || {}).y).filter(Boolean))).sort((a, b) => b - a)
    .forEach(y => exY.insertAdjacentHTML("beforeend", `<option value="${y}">${y}</option>`));
  const hl = (s, q) => { const e = esc(s); if (!q) return e; const re = new RegExp("(^|[^a-z0-9])(" + esc(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"); return e.replace(re, "$1<mark>$2</mark>"); };
  renderCerts = function () {
    const q = exS.value.trim(), iss = exI.value, yr = exY.value;
    const re = q ? new RegExp("(^|[^a-z0-9])" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") : null;
    const list = D.certs.filter(c =>
      (!iss || c.i === iss) && (!yr || (c.d || "").endsWith(yr)) &&
      (!re || re.test(c.n) || re.test(c.i)));
    $("#exMeta").textContent = `Showing ${Math.min(shown, list.length)} of ${list.length}` + (list.length !== D.certs.length ? ` (filtered from ${D.certs.length})` : "");
    $("#exList").innerHTML = list.length ? list.slice(0, shown).map(c =>
      `<div class="cert"><div class="cn">${hl(c.n, q)}</div><div class="cm"><b>${esc(short(c.i))}</b><span>${esc(c.d)}${c.x ? " · exp " + esc(c.x) : ""}</span></div></div>`).join("")
      : `<div class="empty">No credentials match “${esc(q)}”.</div>`;
    $("#exMore").style.display = list.length > shown ? "" : "none";
    $("#exMore").textContent = `Show ${Math.min(PAGE * 2, list.length - shown)} more`;
  };
  let t; exS.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { shown = PAGE; renderCerts(); }, 120); });
  exI.onchange = exY.onchange = () => { shown = PAGE; renderCerts(); };
  $("#exMore").onclick = () => { shown += PAGE * 2; renderCerts(); };
  renderCerts();
  }

  /* ───────── Skills grouped ───────── */
  if ($("#skillGroups")) {
  const GROUPS = [
    ["Hands-on & Operations", /solder|assembler|electronic|boat/i],
    ["Automation & Microsoft", /automation|rpa|power automate|power apps|copilot|ai builder|office 365|microsoft 365/i],
    ["Infrastructure & Security", /security|cyber|hacking|linux|network troub|windows|command|desktop|service desk|it infra|technical support|hardware|system config|troubleshoot|information technology|computer literacy|computer ethics/i],
    ["AI & Machine Learning", /intelligence|machine|learning|neural|nlp|natural language|generative|llm|chatgpt|prompt|rag\)|retrieval|vision|tensorflow|sentiment|cnn|algorithm|ai /i],
    ["Data & Analytics", /data|sql|analy|visuali|excel|power bi|relational|mongodb/i],
    ["Software & Cloud", /software|python|java|typescript|react|web|full-stack|flutter|firebase|docker|cloud|amazon|ci\/cd|programming|oop|design patterns|tkinter|api|testing|quality|stlc|salesforce\.com dev/i],
    ["Business & Delivery", /business|project|agile|jira|salesforce|leadership|communication|research|writing|career|priority|fundrais|office admin|video/i]
  ];

  const grouped = GROUPS.map(g => [g[0], []]); const other = [];
  D.skills.forEach(s => { const gi = GROUPS.findIndex(g => g[1].test(s + " ")); (gi >= 0 ? grouped[gi][1] : other).push(s); });
  const ORDER = ["AI & Machine Learning", "Software & Cloud", "Data & Analytics", "Automation & Microsoft", "Infrastructure & Security", "Business & Delivery", "Hands-on & Operations"];
  grouped.sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]));
  if (other.length) grouped.push(["Other", other]);
  $("#skillGroups").innerHTML = grouped.filter(g => g[1].length).map(([n, l]) =>
    `<div><h4>${esc(n)} · ${l.length}</h4><div class="tags">${l.map(s => "<span>" + esc(s) + "</span>").join("")}</div></div>`).join("");
  }

  /* ───────── Writing ───────── */
  const PICKS = [
    [/Cypher/, "Zero to three Neo4j certifications in three weeks"],
    [/I got bored, so I built a game/, "I got bored, so I built a game"],
    [/Design & Artificial Intelligence at SUTD/, "The next step: Design & AI at SUTD"],
    [/personal digital portfolio/, "Launching this portfolio, and the people behind it"]
  ];
  if ($("#posts")) $("#posts").innerHTML = PICKS.map(([re, title]) => {
    const p = D.posts.find(x => x.type !== "repost" && re.test(x.text));
    if (!p) return "";
    const body = p.text.split("\n").filter(l => l && !/^#|lnkd\.in|^https?:|moanish18\.github\.io|^Skyline Tycoon$|^Moanish Ashok Kumar —/.test(l));
    let ex = ""; for (const l of body.slice(1)) { if ((ex + " " + l).length > 330) break; ex += (ex ? " " : "") + l; }
    return `<article class="post"><div class="pk"><span>LinkedIn post</span><b>${esc(p.when)}</b></div>
      <h3>${esc(title)}</h3><p>${esc(ex || body[0])}</p>
      <div class="pf"><span>♥ ${p.reactions || 0} reactions</span><span>💬 ${p.comments || 0} comments</span></div></article>`;
  }).join("");

  /* ───────── Education ───────── */
  if ($("#eduList")) {
  const eduHTML = [];
  eduHTML.push(`<div class="edu"><div class="y">Incoming</div><div><div class="s">Singapore University of Technology &amp; Design <em>· SUTD</em></div><div class="d">Design &amp; Artificial Intelligence · after National Service</div></div><div class="st gold">★ Offer accepted</div></div>`);
  D.education.forEach(e => {
    const now = /present/i.test(e.end);
    const isMIT = /Massachusetts/.test(e.school);
    const school = isMIT ? "MITx MicroMasters® <em>· Massachusetts Institute of Technology</em>" : esc(e.school);
    const degree = isMIT ? "Statistics &amp; Data Science · graduate-level online credential from MIT IDSS" : esc(e.degree.replace("Inteligence", "Intelligence").replace(", HIGH SCHOOL/SECONDARY DIPLOMAS AND CERTIFICATES", ""));
    const acts = (e.activities || []).map(a => a.replace(/^\d+\.\s*/, "").replace(/\s*\p{Extended_Pictographic}/gu, "").trim());
    eduHTML.push(`<div class="edu"><div class="y">${esc(e.start)} — ${esc(e.end)}</div><div><div class="s">${school}</div><div class="d">${degree}</div>
      ${acts.length ? `<details><summary>${acts.length} activities &amp; societies +</summary><div class="tags">${acts.map(a => "<span>" + esc(a) + "</span>").join("")}</div></details>` : ""}
      </div><div class="st${now ? " gold" : ""}">${now ? "In progress" : isMIT ? "" : "Completed"}</div></div>`);
  });
  eduHTML.push(`<div class="edu"><div class="y">2013 — 2018</div><div><div class="s">Zhonghua Primary School</div><div class="d">PSLE · Scouts · Volleyball · Track · Football</div></div><div class="st">Completed</div></div>`);
  $("#eduList").innerHTML = eduHTML.join("");
  }

  /* ───────── Hero network background ───────── */
  $$("canvas.net").forEach(function heroNet(c) {
    const ctx = c.getContext("2d");
    let W, H, dpr, pts = [], running = true, raf;
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.max(26, Math.min(70, W * H / 22000)));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: Math.random() < .12 ? 2.6 : 1.4 }));
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      const L = 150;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
          if (d < L) { ctx.strokeStyle = `rgba(232,93,44,${(1 - d / L) * .35})`; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
      }
      for (const p of pts) { ctx.fillStyle = p.r > 2 ? "#e85d2c" : "rgba(244,237,224,.55)"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
    }
    function tick() {
      for (const p of pts) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
      draw(); if (running) raf = requestAnimationFrame(tick);
    }
    size();
    if (reduced) { draw(); return; }
    tick();
    new IntersectionObserver(es => { running = es[0].isIntersecting; if (running) { cancelAnimationFrame(raf); tick(); } }).observe(c);
    window.addEventListener("resize", () => { size(); if (!running) draw(); });
  });

  /* ───────── Career knowledge graph ───────── */
  (function careerGraph() {
    const cv = $("#careerGraph");
    if (!cv) return;
    const ctx = cv.getContext("2d"), tip = $("#tip");
    const TYPES = {
      me:      { label: "Me", color: "#e85d2c" },
      org:     { label: "Organisations", color: "#f4ede0" },
      project: { label: "Projects", color: "#f0a060" },
      tech:    { label: "Technologies", color: "#c89a3c" }
    };
    const TECH = [
      ["Neo4j & graphs", /neo4j|graph[- ]analytics|graphs\b|knowledge graph|graph features/i],
      ["Python", /python|pandas|scikit|tensorflow|xgboost|streamlit/i],
      ["Machine learning", /machine.learning|neural|classifier|regression|cnn|deep learning|xgboost|catboost|model/i],
      ["GenAI & LLMs", /gpt|llm|language model|generative|chatgpt|copilot|claude|gemini|assistant|ai agent|prompt/i],
      ["AWS", /aws|lambda|rekognition|dynamodb|amazon/i],
      ["RPA", /\brpa\b|robotic process|uipath|power automate|automated bots/i],
      ["Docker", /docker|containeri/i],
      ["Java & Spring", /\bjava\b|spring boot/i],
      ["Oracle DB", /oracle/i],
      ["Microsoft 365", /microsoft 365|sharepoint|teams|power platform|ai builder|copilot|outlook/i],
      ["Web & mobile", /react|next\.js|flutter|html|website|microsite|web app|node\.js|javascript/i],
      ["Design thinking", /design thinking|journey|miro|lean|5s|storyboard|observation|workshop/i],
      ["Data & BI", /excel|dashboard|pivot|power bi|data analysis|eda|visuali/i],
      ["Salesforce & Jira", /salesforce|jira/i],
      ["Networking & IT", /network|wi-fi|desktop|powershell|troubleshoot/i],
      ["Video & comms", /video|newsletter|communication plan|digital signage|av systems/i]
    ];
    const nodes = [], links = [], byId = {};
    const add = (id, type, label, extra) => { if (byId[id]) return byId[id]; const n = Object.assign({ id, type, label, x: 0, y: 0, vx: 0, vy: 0 }, extra || {}); nodes.push(n); byId[id] = n; return n; };
    const link = (a, b) => { if (a && b && a !== b && !links.some(l => (l.s === a && l.t === b) || (l.s === b && l.t === a))) links.push({ s: a, t: b }); };
    const me = add("me", "me", "Moanish");
    const orgShort = o => o.replace(" Pte Ltd", "").replace("Distrubutions", "Distributions").replace(" Wildlife Group", "").replace("Singapore River Cruise", "River Cruise");
    const techFor = text => TECH.filter(t => t[1].test(text)).map(t => add("t:" + t[0], "tech", t[0]));
    D.experience.forEach(x => {
      const o = add("o:" + x.company, "org", orgShort(x.company), { sub: x.title + " · " + x.start + " – " + x.end });
      link(me, o);
      if (/Dyau|Accenture|MIRAE|Alphaeus/.test(x.company)) techFor(x.title + " " + x.description).forEach(t => link(o, t));
    });
    D.education.slice(0, 2).forEach(e => link(me, add("o:" + e.school, "org", /Massachusetts/.test(e.school) ? "MIT (MicroMasters)" : e.school, { sub: e.degree })));
    PROJECTS.forEach(p => {
      const org = byId["o:" + p.org] || (p.org === "Personal" ? link(me, add("o:Personal", "org", "Personal", { sub: "Side projects" })) || byId["o:Personal"] : null);
      const short = p.title.split(/\s[–-]\s|:\s/)[0].replace(/^AI&Ethics Case Study$/, "Microsoft Tay ethics study");
      const n = add("p:" + slug(p.title), "project", short.length > 40 ? short.slice(0, 38) + "…" : short, { sub: p.org + " · " + p.start, target: "p-" + slug(p.title) });
      link(org, n);
      techFor(p.title + " " + p.skills + " " + p.description).forEach(t => link(n, t));
    });
    nodes.forEach(n => n.deg = 0); links.forEach(l => { l.s.deg++; l.t.deg++; });
    const R = n => n.type === "me" ? 15 : n.type === "org" ? 8 + Math.min(6, n.deg * .35) : n.type === "tech" ? 5 + Math.min(7, n.deg * .45) : 4.2;

    let W, H, dpr, alpha = 1, hover = null, drag = null, raf, visible = false;
    const hidden = new Set();
    let REP = .024, SPR = .022, GX = .003, GY = .0065, SCALE = 1, TOP = 80;
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      SCALE = Math.max(.45, Math.min(1, W / 1100));
      TOP = ($("#legend").offsetHeight || 30) + 50;
    }
    function seed() {
      nodes.forEach((n, i) => {
        const a = i * 2.399963, r = n.type === "me" ? 0 : n.type === "org" ? 120 : n.type === "tech" ? 200 : 260;
        n.x = W / 2 + Math.cos(a) * r * (0.8 + Math.random() * .4); n.y = H / 2 + Math.sin(a) * r * (0.6 + Math.random() * .3); n.vx = n.vy = 0;
      });
      me.x = W / 2; me.y = H / 2; alpha = 1;
    }
    const vis = n => !hidden.has(n.type);
    function physics() {
      const k = Math.sqrt((W * H) / nodes.length) * .62;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]; if (!vis(a)) continue;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]; if (!vis(b)) continue;
          let dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy || .01;
          if (d2 > 90000) continue;
          const f = (k * k) / d2 * REP; dx *= f; dy *= f;
          a.vx += dx; a.vy += dy; b.vx -= dx; b.vy -= dy;
        }
      }
      for (const l of links) {
        if (!vis(l.s) || !vis(l.t)) continue;
        const dx = l.t.x - l.s.x, dy = l.t.y - l.s.y, d = Math.hypot(dx, dy) || .01;
        const rest = (l.s.type === "me" || l.t.type === "me" ? 120 : (l.s.type === "tech" || l.t.type === "tech") ? 95 : 55) * SCALE;
        const f = (d - rest) / d * SPR;
        l.s.vx += dx * f; l.s.vy += dy * f; l.t.vx -= dx * f; l.t.vy -= dy * f;
      }
      for (const n of nodes) {
        if (!vis(n)) continue;
        n.vx += (W / 2 - n.x) * GX; n.vy += (H / 2 - n.y) * GY;
        if (n === drag || n === me) { n.vx = n.vy = 0; if (n === me && !drag) { n.x += (W / 2 - n.x) * .1; n.y += (H / 2 - n.y) * .1; } continue; }
        n.vx *= .82; n.vy *= .82;
        n.x += n.vx * alpha * 4; n.y += n.vy * alpha * 4;
        const mx = W < 600 ? 28 : 70, top = TOP;
        if (n.x < mx) n.vx += (mx - n.x) * .1; if (n.x > W - mx) n.vx -= (n.x - W + mx) * .1;
        if (n.y < top) n.vy += (top - n.y) * .1; if (n.y > H - 30) n.vy -= (n.y - H + 30) * .1;
        n.x = Math.max(mx * .4, Math.min(W - mx * .4, n.x)); n.y = Math.max(top - 6, Math.min(H - 14, n.y));
      }
      alpha = Math.max(0.02, alpha * .992);
    }
    function neighbours(n) { const s = new Set([n]); links.forEach(l => { if (l.s === n) s.add(l.t); if (l.t === n) s.add(l.s); }); return s; }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      const nb = hover ? neighbours(hover) : null;
      for (const l of links) {
        if (!vis(l.s) || !vis(l.t)) continue;
        const on = nb && nb.has(l.s) && nb.has(l.t) && (l.s === hover || l.t === hover);
        ctx.strokeStyle = on ? "rgba(232,93,44,.9)" : nb ? "rgba(138,130,112,.06)" : "rgba(138,130,112,.18)";
        ctx.lineWidth = on ? 1.4 : .7;
        ctx.beginPath(); ctx.moveTo(l.s.x, l.s.y); ctx.lineTo(l.t.x, l.t.y); ctx.stroke();
      }
      for (const n of nodes) {
        if (!vis(n)) continue;
        const dim = nb && !nb.has(n), r = R(n);
        ctx.globalAlpha = dim ? .15 : 1;
        if (n.type === "me" || n === hover) { ctx.fillStyle = "rgba(232,93,44,.18)"; ctx.beginPath(); ctx.arc(n.x, n.y, r + 8, 0, 6.283); ctx.fill(); }
        ctx.fillStyle = TYPES[n.type].color;
        ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 6.283); ctx.fill();
        if (n.type === "org") { ctx.strokeStyle = "#0c0b09"; ctx.lineWidth = 2; ctx.stroke(); }
        const showLabel = n.type !== "project" || (nb && nb.has(n));
        if (showLabel) {
          const fs = W < 600 ? 1 : 0;
          ctx.font = (n.type === "me" ? "500 13px " : n.type === "org" ? (12 - fs) + "px " : (11 - fs * 1.5) + "px ") + (n.type === "project" ? "Fraunces, serif" : "'JetBrains Mono', monospace");
          ctx.fillStyle = n.type === "tech" ? "#c89a3c" : n.type === "project" ? "#f0a060" : "#f4ede0";
          ctx.textAlign = "center";
          const txt = n.type === "tech" || n.type === "me" ? n.label.toUpperCase() : n.label;
          const tw = ctx.measureText(txt).width / 2 + 4;
          ctx.fillText(txt, Math.max(tw, Math.min(W - tw, n.x)), n.y - r - 7);
        }
      }
      ctx.globalAlpha = 1;
    }
    function loop() { physics(); draw(); if (visible) raf = requestAnimationFrame(loop); }
    function pick(x, y) { let best = null, bd = 1e9; for (const n of nodes) { if (!vis(n)) continue; const d = Math.hypot(n.x - x, n.y - y); if (d < R(n) + 8 && d < bd) { bd = d; best = n; } } return best; }
    const pos = e => { const r = cv.getBoundingClientRect(); const p = e.touches ? e.touches[0] : e; return [p.clientX - r.left, p.clientY - r.top]; };
    function showTip(n, x, y) {
      if (!n) { tip.style.opacity = 0; return; }
      const deg = neighbours(n).size - 1;
      tip.innerHTML = `<div class="t">${TYPES[n.type].label.replace(/s$/, "")}</div>${esc(n.label)}${n.sub ? `<div class="c">${esc(n.sub)}</div>` : ""}<div class="c">${deg} connection${deg === 1 ? "" : "s"}${n.target ? " · click to open" : ""}</div>`;
      tip.style.opacity = 1;
      const tx = Math.min(x + 16, W - 290), ty = Math.max(10, y - 20);
      tip.style.left = tx + "px"; tip.style.top = ty + "px";
    }
    let downAt = null;
    cv.addEventListener("mousemove", e => {
      const [x, y] = pos(e);
      if (drag) { drag.x = x; drag.y = y; alpha = Math.max(alpha, .3); return; }
      hover = pick(x, y); cv.style.cursor = hover ? (hover.target ? "pointer" : "grab") : "default"; showTip(hover, x, y);
    });
    cv.addEventListener("mouseleave", () => { hover = null; drag = null; showTip(null); cv.classList.remove("dragging"); });
    cv.addEventListener("mousedown", e => { const [x, y] = pos(e); downAt = [x, y]; drag = pick(x, y); if (drag) cv.classList.add("dragging"); });
    window.addEventListener("mouseup", e => {
      if (drag && downAt) { const [x, y] = pos(e); if (Math.hypot(x - downAt[0], y - downAt[1]) < 4 && drag.target) openProject(drag.target); }
      drag = null; downAt = null; cv.classList.remove("dragging");
    });
    cv.addEventListener("touchstart", e => { const [x, y] = pos(e); const n = pick(x, y); hover = n; showTip(n, x, y); }, { passive: true });

    // legend toggles
    $("#legend").innerHTML = Object.entries(TYPES).filter(([k]) => k !== "me").map(([k, v]) =>
      `<button type="button" class="legend-chip" aria-pressed="true" data-type="${k}"><i style="background:${v.color}"></i>${v.label} · ${nodes.filter(n => n.type === k).length}</button>`).join("");
    $$("#legend .legend-chip").forEach(b => b.onclick = () => {
      const k = b.dataset.type, on = b.getAttribute("aria-pressed") === "true";
      b.setAttribute("aria-pressed", !on); on ? hidden.add(k) : hidden.delete(k); alpha = .6;
    });
    $("#graphReset").onclick = () => { seed(); };
    $("#graphStats").textContent = `${nodes.length} nodes · ${links.length} relationships · built live from my LinkedIn data`;

    size(); seed();
    for (let i = 0; i < 260; i++) physics(); // settle before first paint
    draw();
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !reduced) { cancelAnimationFrame(raf); loop(); } else if (reduced) draw(); }).observe(cv);
    if (reduced) { cv.addEventListener("mousemove", draw); }
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { const ow = W, oh = H; size(); nodes.forEach(n => { n.x *= W / ow; n.y *= H / oh; }); draw(); }, 150); });
  })();

  onScroll();
})();
