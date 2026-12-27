"use strict";

const $ = (s) => document.querySelector(s);
const css = getComputedStyle(document.documentElement);
const INK = css.getPropertyValue("--ink").trim();
const ACCENT = css.getPropertyValue("--accent").trim();
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------
   Augmented Athlete: a simulated squat, noisy joints, a real filter
   ------------------------------------------------------------------ */
(() => {
  const DT = 1 / 60, REP = 3.4, SPAN = 360; // seconds per rep, samples in the trace (6 s)
  const LINKS = [["toe", "ankle"], ["ankle", "knee"], ["knee", "hip"], ["hip", "shoulder"], ["shoulder", "head"], ["shoulder", "elbow"], ["elbow", "hand"]];
  const JOINTS = ["toe", "ankle", "knee", "hip", "shoulder", "head", "elbow", "hand"];
  const rad = (d) => (d * Math.PI) / 180;
  const step = (p, len, deg) => ({ x: p.x + len * Math.sin(rad(deg)), y: p.y - len * Math.cos(rad(deg)) });

  // Ground-truth side-view pose for a squat depth of 0 (standing) to 1 (bottom).
  function pose(d) {
    const ankle = { x: 0, y: 0 };
    const knee = step(ankle, 78, 4 + 28 * d);
    const hip = step(knee, 80, -3 - 82 * d);
    const shoulder = step(hip, 92, 4 + 36 * d);
    const lean = 4 + 36 * d;
    return { toe: { x: 34, y: 8 }, ankle, knee, hip, shoulder, head: step(shoulder, 34, lean * 0.4), elbow: step(shoulder, 38, 178 + 14 * d), hand: { x: shoulder.x + 12, y: shoulder.y - 2 } };
  }

  // Constant-velocity Kalman filter for one coordinate. State: position, velocity.
  class Kalman {
    constructor(z) { this.p = z; this.v = 0; this.a = 100; this.b = 0; this.c = 1e4; }
    next(z, r) {
      const q = 420 * 420; // expected acceleration variance of a joint
      this.p += this.v * DT;
      this.a += DT * (2 * this.b + DT * this.c) + (q * DT ** 4) / 4;
      this.b += DT * this.c + (q * DT ** 3) / 2;
      this.c += q * DT ** 2;
      const s = this.a + r, k1 = this.a / s, k2 = this.b / s, e = z - this.p;
      this.p += k1 * e; this.v += k2 * e;
      this.c -= k2 * this.b; this.b *= 1 - k1; this.a *= 1 - k1;
      return this.p;
    }
  }

  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const flexion = (j) => {
    const a = Math.atan2(j.ankle.y - j.knee.y, j.ankle.x - j.knee.x), b = Math.atan2(j.hip.y - j.knee.y, j.hip.x - j.knee.x);
    const deg = Math.abs(((a - b) * 180) / Math.PI);
    return 180 - (deg > 180 ? 360 - deg : deg);
  };

  let t = 0, reps = 0, noise = 7, raw, fil, filters = null, hist = [];
  function tick() {
    const before = Math.floor(t / REP);
    t += DT;
    if (Math.floor(t / REP) > before) reps++;
    const truth = pose((1 - Math.cos((2 * Math.PI * t) / REP)) / 2);
    filters ||= Object.fromEntries(JOINTS.map((n) => [n, [new Kalman(truth[n].x), new Kalman(truth[n].y)]]));
    raw = {}; fil = {};
    let er = 0, ef = 0;
    for (const n of JOINTS) {
      raw[n] = { x: truth[n].x + gauss() * noise, y: truth[n].y + gauss() * noise };
      const r = Math.max(noise * noise, 0.05);
      fil[n] = { x: filters[n][0].next(raw[n].x, r), y: filters[n][1].next(raw[n].y, r) };
      er += Math.hypot(raw[n].x - truth[n].x, raw[n].y - truth[n].y);
      ef += Math.hypot(fil[n].x - truth[n].x, fil[n].y - truth[n].y);
    }
    hist.push({ raw: flexion(raw), fil: flexion(fil), er: er / JOINTS.length, ef: ef / JOINTS.length });
    if (hist.length > SPAN) hist.shift();
  }

  const fig = $("#pose-figure"), tr = $("#pose-trace");
  const fit = (c) => {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    g.lineCap = g.lineJoin = "round";
    return [g, w, h];
  };

  function drawFigure() {
    const [g, w, h] = fit(fig), k = Math.min(w / 300, h / 340);
    const X = (p) => w / 2 + (p.x + 6) * k, Y = (p) => h - 34 * k + p.y * k;
    g.strokeStyle = INK; g.globalAlpha = 0.14; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, h - 24 * k); g.lineTo(w, h - 24 * k); g.stroke();
    const bones = (j) => { g.beginPath(); for (const [a, b] of LINKS) { g.moveTo(X(j[a]), Y(j[a])); g.lineTo(X(j[b]), Y(j[b])); } g.stroke(); };
    g.globalAlpha = 0.34; g.lineWidth = 1; bones(raw);
    // barbell, end on
    g.globalAlpha = 0.5; g.beginPath(); g.arc(X(fil.hand), Y(fil.hand), 34 * k, 0, 7); g.stroke();
    g.globalAlpha = 1; g.lineWidth = 3; bones(fil);
    g.fillStyle = ACCENT;
    for (const n of JOINTS) { g.beginPath(); g.arc(X(fil[n]), Y(fil[n]), n === "head" ? 9 * k : 4.5, 0, 7); g.fill(); }
  }

  function drawTrace() {
    const [g, w, h] = fit(tr), max = 150, pad = 14;
    const y = (v) => h - pad - (Math.min(v, max) / max) * (h - 2 * pad), x = (i) => (i / (SPAN - 1)) * (w - 16);
    g.strokeStyle = INK; g.lineWidth = 1; g.globalAlpha = 0.14;
    for (const v of [0, 60, 120]) { g.beginPath(); g.moveTo(0, y(v)); g.lineTo(w, y(v)); g.stroke(); }
    const line = (key) => { g.beginPath(); hist.forEach((s, i) => g[i ? "lineTo" : "moveTo"](x(i), y(s[key]))); g.stroke(); };
    g.globalAlpha = 0.34; line("raw");
    g.globalAlpha = 1; g.lineWidth = 2; line("fil");
    const last = hist.length - 1;
    g.fillStyle = ACCENT; g.beginPath(); g.arc(x(last), y(hist[last].fil), 4.5, 0, 7); g.fill();
  }

  const avg = (key) => { const s = hist.slice(-120); return s.reduce((a, b) => a + b[key], 0) / s.length; };
  function readouts() {
    $("#r-knee").textContent = `${Math.round(hist[hist.length - 1].fil)}°`;
    $("#r-reps").textContent = reps;
    $("#r-raw").textContent = `${avg("er").toFixed(1)} px`;
    $("#r-fil").textContent = `${avg("ef").toFixed(1)} px`;
  }
  const draw = () => { drawFigure(); drawTrace(); readouts(); };

  // Start with a full trace, part-way down a rep, so the first frame already says something.
  while (hist.length < SPAN || t % REP < REP * 0.3) tick();
  reps = 0;

  let playing = !reduceMotion, visible = true, raf = 0, prev = 0, debt = 0, frame = 0;
  const btn = $("#pose-play");
  function loop(now) {
    raf = 0;
    if (!playing || !visible) return;
    debt = Math.min(debt + (now - (prev || now)) / 1000, 0.1); prev = now;
    while (debt >= DT) { tick(); debt -= DT; }
    drawFigure(); drawTrace();
    if (frame++ % 6 === 0) readouts();
    raf = requestAnimationFrame(loop);
  }
  const run = () => { btn.textContent = playing ? "Pause" : "Play"; if (!raf && playing && visible) { prev = 0; raf = requestAnimationFrame(loop); } };
  btn.addEventListener("click", () => { playing = !playing; run(); });
  $("#noise").addEventListener("input", (e) => {
    noise = +e.target.value; $("#noise-out").textContent = `${noise} px`;
    if (!playing) { const n = reps; for (let i = 0; i < 2 * SPAN; i++) tick(); reps = n; draw(); } // refresh the paused view
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe($("#pose"));
  new ResizeObserver(draw).observe(fig);
  draw(); run();
})();

/* ------------------------------------------------------------------
   Clearance: tilt to gradient, checked against AS 1428.1 (1:14)
   ------------------------------------------------------------------ */
(() => {
  const X0 = 40, X1 = 760, Y0 = 210, LIMIT = 14;
  const rise = (run) => (X1 - X0) / run;
  $("#ramp-limit").setAttribute("d", `M${X0} ${Y0} L${X1} ${Y0 - rise(LIMIT)}`);
  $("#ramp-limit-label").setAttribute("y", Y0 - rise(LIMIT) + 24);
  const input = $("#angle");
  const update = () => {
    const deg = +input.value, run = 1 / Math.tan((deg * Math.PI) / 180), y = Y0 - rise(run);
    $("#ramp-line").setAttribute("d", `M${X0} ${Y0} L${X1} ${y}`);
    $("#ramp-phone").setAttribute("transform", `translate(${(X0 + X1) / 2} ${(Y0 + y) / 2}) rotate(${-deg})`);
    $("#angle-out").textContent = `${deg.toFixed(1)}°`;
    // Failing ramps get a decimal, rounded down, so they never display as 1:14.
    $("#ramp-ratio").textContent = `1:${run >= LIMIT ? Math.round(run) : Math.floor(run * 10) / 10}`;
    $("#ramp-verdict").textContent = run >= LIMIT ? "Within the standard" : "Too steep";
  };
  input.addEventListener("input", update); update();
})();

/* ------------------------------------------------------------------
   Top Rated, Really?: weighted rating on MovieLens 1M totals.
   These rows contain the top five for every slider position.
   ------------------------------------------------------------------ */
(() => {
  const MEAN = 3.581564, STEPS = [0, 1, 2, 5, 10, 25, 50, 100, 300];
  const FILMS = [ // title, number of ratings, sum of stars
    ["Star Wars: A New Hope (1977)", 2991, 13321], ["Raiders of the Lost Ark (1981)", 2514, 11257], ["Schindler’s List (1993)", 2304, 10392],
    ["The Shawshank Redemption (1994)", 2227, 10143], ["The Godfather (1972)", 2223, 10059], ["The Usual Suspects (1995)", 1783, 8054],
    ["The Wrong Trousers (1993)", 882, 3976], ["A Close Shave (1995)", 657, 2970], ["Seven Samurai (1954)", 628, 2864], ["Sanjuro (1962)", 69, 318],
    ["The Apple (1998)", 9, 42], ["Lamerica (1994)", 8, 38], ["I Am Cuba (1964)", 5, 24], ["The Gate of Heavenly Peace (1995)", 3, 15],
    ["Smashing Time (1967)", 2, 10], ["The Baby (1973)", 1, 5], ["Brother of Sleep (1995)", 1, 5], ["Bittersweet Motel (2000)", 1, 5],
  ];
  const input = $("#prior"), body = $("#rank-body");
  const update = () => {
    const m = STEPS[+input.value];
    const top = FILMS.map(([title, n, sum]) => ({ title, n, score: (sum + m * MEAN) / (n + m) })).sort((a, b) => b.score - a.score || b.n - a.n).slice(0, 5);
    body.replaceChildren(...top.map((f, i) => {
      const tr = document.createElement("tr");
      [i + 1, f.title, f.n.toLocaleString("en-AU"), f.score.toFixed(2)].forEach((v, c) => { const td = tr.insertCell(); td.textContent = v; if (c > 1) td.className = "n"; });
      return tr;
    }));
    $("#prior-out").textContent = m;
    input.setAttribute("aria-valuetext", `${m} average votes`);
    const thin = top.filter((f) => f.n < 10).length;
    $("#rank-note").textContent = thin ? `${thin} of 5 have fewer than 10 ratings` : "All five are widely rated";
  };
  input.addEventListener("input", update); update();
})();

/* ------------------------------------------------------------------
   Grocery Agent: the project's restock rule on its sample orders.
   An item is due once the days since the last order reach the
   average gap between past orders.
   ------------------------------------------------------------------ */
(() => {
  const ITEMS = [ // item, most-ordered brand, average gap in days, days since last order on 29 Mar 2025
    ["Coffee", "Starbucks", 14, 14], ["Milk", "Organic Valley", 11, 7], ["Yogurt", "Chobani", 22.5, 11],
    ["Bread", "Dave’s Killer Bread", 21, 7], ["Almond milk", "Silk", 118 / 7, 0],
  ];
  const input = $("#days"), body = $("#restock-body");
  const rows = ITEMS.map(([item, brand]) => {
    const tr = body.insertRow(), bar = document.createElement("i"), level = document.createElement("span");
    tr.insertCell().textContent = item; tr.insertCell().textContent = brand;
    level.className = "level"; level.append(bar); tr.insertCell().append(level);
    return { bar, status: tr.insertCell() };
  });
  const update = () => {
    const ahead = +input.value;
    let due = 0;
    ITEMS.forEach(([, , gap, since], i) => {
      const left = Math.max(0, Math.ceil(gap - since - ahead));
      if (!left) due++;
      rows[i].bar.style.width = `${Math.max(0, 1 - (since + ahead) / gap) * 100}%`;
      rows[i].status.textContent = left ? `${left} ${left === 1 ? "day" : "days"}` : "Restock";
      rows[i].status.className = left ? "n" : "n due";
    });
    $("#days-out").textContent = ahead;
    $("#restock-note").textContent = `${due} of ${ITEMS.length} due for restock`;
  };
  input.addEventListener("input", update); update();
})();

/* ------------------------------------------------------------------ page */
document.querySelectorAll(".copy").forEach((b) => b.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(b.dataset.cite); b.textContent = "Copied"; } catch { b.textContent = "Couldn’t copy"; }
  setTimeout(() => (b.textContent = "Copy citation"), 1800);
}));

const navLinks = [...document.querySelectorAll(".rail-nav a")];
const targets = navLinks.map((a) => $(a.getAttribute("href")));
const mark = () => {
  let on = 0;
  targets.forEach((s, i) => { if (s.getBoundingClientRect().top < 120) on = i; });
  if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) on = targets.length - 1;
  navLinks.forEach((a, i) => (i === on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
};
addEventListener("scroll", mark, { passive: true });
mark();

// Links to the old page's sections still land somewhere sensible.
const MOVED = { "#journey": "#experience", "#projects": "#work", "#contact": "#skills" };
if (MOVED[location.hash]) location.replace(MOVED[location.hash]);
