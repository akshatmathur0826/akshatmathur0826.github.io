"use strict";

const GH = "https://github.com/akshatmathur0826";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

/* ------------------------------------------------------------------ data */
const PROJECTS = [
  {
    slug: "augmented-athlete", emoji: "🏋️", title: "Augmented Athlete", kicker: "Computer vision · ML",
    accent: "#38bdf8", filters: ["cv", "ml"], repo: "fatigueDetectionInSportPlayers",
    desc: "Detects fatigue in real time during strength training from 3D pose tracking, with an animated avatar coach that talks you through each set.",
    tags: ["Python", "OAK-D", "DepthAI", "MediaPipe", "scikit-learn", "OpenCV"],
    how: [
      "An OAK-D Pro Wide stereo camera streams colour and depth; MediaPipe Pose finds the body landmarks in each frame.",
      "Landmarks are lifted to 3D using Kalman-filtered depth, then joint modules track shoulder, elbow, trunk and squat (knee, hip) angles.",
      "Reps are segmented automatically and a fatigue score is computed from the last three completed reps.",
      "An avatar coach adapts its posture and breathing to your fatigue, with a pacing bell and an optional health bar.",
      "Runs at 45–60 FPS; Kalman filtering of the depth data cut live-feedback jitter by 23%.",
      "Evaluated in a 16-participant study comparing three feedback conditions (baseline, health bar, adaptive avatar), scoring 77 on the System Usability Scale.",
      "Published at ACM Augmented Humans 2026 and ACM VRST 2026.",
    ],
    extraLinks: [["Augmented Humans paper", "https://doi.org/10.1145/3795011.3797352"], ["VRST paper", "https://doi.org/10.1145/3822517.3849957"]],
  },
  {
    slug: "clearance", emoji: "♿", title: "Clearance", kicker: "Mobile · team project",
    accent: "#34d399", filters: ["mobile"], repo: "clearance",
    desc: "Measure building entrances with your phone (ramp gradient, AR doorway width) and share real accessibility numbers on a map.",
    tags: ["React Native", "Expo", "TypeScript", "Firebase", "ARKit / ARCore"],
    how: [
      "Ramp gradient: averages the accelerometer for two seconds once the phone settles, calibrated against its own flat reading.",
      "Doorway width: two taps on the live AR camera view (ARKit / ARCore).",
      "Offline first: a reading that can't upload within 8 seconds is queued on the phone and synced later.",
      "Readings build up per entrance; two independent confirmations mark a venue as verified.",
      "Team of four for COMP5216 Mobile Computing (Firebase Auth + Firestore, Expo Router).",
    ],
  },
  {
    slug: "recsys", emoji: "🎬", title: "Top Rated, Really?", kicker: "Recommender systems",
    accent: "#f472b6", filters: ["ml", "data", "web"], repo: "recsys", live: "https://recsys-topaz.vercel.app",
    desc: "Popularity vs content-based vs ML recommenders, compared in notebooks and explorable in a deployed interactive web app.",
    tags: ["Python", "Jupyter", "React", "Vite"],
    how: [
      "Three approaches built step by step in notebooks: a popularity baseline, a content-based recommender and an ML model.",
      "Asks whether “top rated” is actually a good recommendation, compared with personalised approaches.",
      "A React + Vite web app lets you explore the recommendations interactively, deployed on Vercel.",
      "Used in a recommender systems workshop I co-delivered to 20 students for the Sydney University Data Society.",
    ],
  },
  {
    slug: "grocery-agent", emoji: "🛒", title: "Grocery Agent", kicker: "LLM agent",
    accent: "#fbbf24", filters: ["ml", "web"], repo: "groceryAgent",
    desc: "Reads handwritten grocery lists with Gemini OCR, predicts when you'll run out of essentials and remembers your favourite brands.",
    tags: ["Python", "Flask", "LangChain", "Gemini"],
    how: [
      "Upload a photo of a handwritten or printed list; Gemini 1.5 Flash transcribes it (multimodal OCR).",
      "Natural-language search resolves several items at once (“milk, eggs and bread”) with fuzzy matching.",
      "Learns from order history to predict restocks and suggest your most-ordered brand.",
      "Flask web app with a LangChain agent and a persistent basket.",
    ],
  },
  {
    slug: "eatezy", emoji: "🍔", title: "EatEzy", kicker: "Full stack",
    accent: "#fb7185", filters: ["web", "data"], repo: "eatezy", live: "https://eatezy.vercel.app",
    desc: "Restaurant ordering platform: customer app, restaurant dashboard and a Dockerised Spring Boot REST backend.",
    tags: ["React", "Java", "Spring Boot", "PostgreSQL", "Docker"],
    how: [
      "Food-court ordering: browse malls → restaurants → menus, then place an order.",
      "A separate restaurant app manages incoming orders.",
      "Spring Boot REST API (controllers, services, JPA repositories) on PostgreSQL, containerised with Docker.",
    ],
    extraLinks: [["Restaurant app", `${GH}/eatezyrestouser`], ["Backend", `${GH}/eatezyBackend`]],
  },
  {
    slug: "dataviz", emoji: "📊", title: "Data Visualization", kicker: "Frontend",
    accent: "#a78bfa", filters: ["web", "data"], repo: "Data-Visualization-using-ReactJS", live: "https://data-visualization-using-react-js1.vercel.app/",
    desc: "Interactive charts and dashboards built in React for exploring datasets visually.",
    tags: ["React", "JavaScript", "Charts"],
    how: [
      "React components render datasets as interactive charts and dashboards.",
      "One of my early frontend projects, deployed on Vercel.",
    ],
  },
];

const SKILLS = {
  "Languages": { Python: ["Augmented Athlete", "Grocery Agent", "Top Rated, Really?"], TypeScript: ["Clearance"], JavaScript: ["EatEzy", "Data Visualization", "Top Rated, Really?"], Java: ["EatEzy"], SQL: ["EatEzy"] },
  "Data & ML": { "scikit-learn": ["Augmented Athlete"], pandas: ["Augmented Athlete"], MediaPipe: ["Augmented Athlete"], OpenCV: ["Augmented Athlete"], Jupyter: ["Top Rated, Really?"], LangChain: ["Grocery Agent"], Gemini: ["Grocery Agent"], PostgreSQL: ["EatEzy"] },
  "Web & mobile": { React: ["EatEzy", "Data Visualization", "Top Rated, Really?"], "React Native / Expo": ["Clearance"], Firebase: ["Clearance"], "ARKit / ARCore": ["Clearance"], Flask: ["Grocery Agent"], "Spring Boot": ["EatEzy"] },
  "Tools & hardware": { Git: ["every project"], Docker: ["EatEzy"], Vercel: ["Top Rated, Really?", "EatEzy", "Data Visualization"], "OAK-D / DepthAI": ["Augmented Athlete"] },
};

const JOURNEY = [
  { type: "edu", when: "Jul 2018 – Jun 2022", title: "Bachelor of Technology, Computer Science and Engineering", org: "SRM Institute of Science and Technology, Chennai",
    points: ["Four-year CS degree covering algorithms, systems and software engineering."] },
  { type: "work", when: "Jan 2022 – Jul 2022", title: "Technology Analyst Intern", org: "Morgan Stanley",
    points: ["Automated the creation of fund subscription documents."],
    tech: ["C#", "ASP.NET", "Angular", "SQL Server"] },
  { type: "work", when: "Jul 2022 – Dec 2023", title: "Software Engineer I", org: "Verizon",
    points: ["Built full-stack internal platforms, including an analytics platform and NLP-powered search."],
    tech: ["React", "TypeScript", "Python", "spaCy", "GraphQL", "Elasticsearch", "PostgreSQL", "Node.js"] },
  { type: "award", when: "2022 – 2024", title: "3× Verizon Spotlight Award", org: "Verizon",
    points: ["Recognised three times for cross-functional collaboration and delivering business-critical software."] },
  { type: "work", when: "Jan 2024 – Jul 2025", title: "Software Engineer II", org: "Verizon",
    points: ["Built a server lifecycle-management platform and automation tooling, and reviewed code for other developers."],
    tech: ["React", "TypeScript", "Python", "Ansible", "Jenkins", "Jest", "LLMs"] },
  { type: "award", when: "Jun 2025", title: "AWS Certified Cloud Practitioner", org: "Amazon Web Services", points: [] },
  { type: "award", when: "Jul 2025", title: "Vice-Chancellor's International Scholarship", org: "University of Sydney",
    points: ["Awarded for outstanding academic achievement."] },
  { type: "edu", when: "Aug 2025 – Jul 2027", title: "Master of Computer Science (Data Science & AI)", org: "University of Sydney",
    points: ["Coursework includes data structures and algorithms, database management systems, data engineering and mobile computing."] },
  { type: "research", when: "Sep 2025 – present", title: "Research Intern: real-time fatigue detection", org: "University of Sydney", project: "augmented-athlete",
    points: ["Built a real-time pipeline in Python, OpenCV and MediaPipe Pose that computes joint kinematics from RGB-D camera input, running at 45–60 FPS.",
             "Set up a dual-view camera rig to track trunk lean and flexion, evaluating 6+ kinematic indicators against each person's baseline.",
             "Applied Kalman filtering to depth data, reducing live-feedback jitter by 23%.",
             "Ran a usability study with 16 participants, scoring 77 on the System Usability Scale (strong usability)."],
    tech: ["Python", "OpenCV", "NumPy", "MediaPipe", "DepthAI", "Kalman filtering"] },
  { type: "award", when: "Mar 2026 – present", title: "Technology Subcommittee, SUDATA", org: "Sydney University Data Society", project: "recsys",
    points: ["Co-developed and delivered a recommender systems workshop for 20 students.",
             "Owned the society website's events page and members-only admin page end to end, including role-based access control."] },
  { type: "research", when: "Mar 2026", title: "Two papers at ACM Augmented Humans 2026", org: "Okinawa, Japan", project: "augmented-athlete",
    links: [["Augmented Athlete (DOI)", "https://doi.org/10.1145/3795011.3797352"], ["Personality Matters (DOI)", "https://doi.org/10.1145/3795011.3797362"]],
    points: ["First author of Augmented Athlete, which I presented at the conference.", "Co-author of a study on avatar personas for Japanese language learning."] },
  { type: "research", when: "Nov 2026", title: "Paper at ACM VRST 2026", org: "ACM Symposium on Virtual Reality Software and Technology",
    links: [["A Self-mirroring Avatar (DOI)", "https://doi.org/10.1145/3822517.3849957"]],
    points: ["First author of a paper on a self-mirroring avatar for real-time fatigue detection and feedback."] },
];
const PUBS = [
  { title: "A Self-mirroring Avatar for Real-Time Vision-Based Fatigue Detection and Feedback in Strength Training",
    authors: "Akshat Mathur, Katia Bourahmoune, Karlos Ishac", venue: "ACM VRST 2026", year: "2026", role: "First author",
    doi: "10.1145/3822517.3849957", project: "augmented-athlete" },
  { title: "Augmented Athlete: Real-Time Fatigue Detection and Embodied Avatar Coaching in Strength Training",
    authors: "Akshat Mathur, Katia Bourahmoune, Karlos Ishac", venue: "ACM Augmented Humans 2026", year: "2026", role: "First author · Presented",
    doi: "10.1145/3795011.3797352", project: "augmented-athlete" },
  { title: "Personality Matters: Evaluating Avatar Personas as Social Interfaces for Japanese Language Learning",
    authors: "Wenxi Ma, Zhenyu Li, Akshat Mathur, Katia Bourahmoune, Karlos Ishac", venue: "ACM Augmented Humans 2026", year: "2026", role: "Co-author",
    doi: "10.1145/3795011.3797362" },
];
const JTYPE = { work: ["💼", "Work", "#38bdf8"], edu: ["🎓", "Education", "#a78bfa"], research: ["🔬", "Research", "#34d399"], award: ["🏅", "Awards & community", "#fbbf24"] };

/* ------------------------------------------------------------------ helpers */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const h = (tag, props = {}, ...kids) => {
  const el = Object.assign(document.createElement(tag), props);
  kids.flat().forEach((k) => el.append(k));
  return el;
};

/* ------------------------------------------------------------------ theme */
$("#theme-toggle").addEventListener("click", toggleTheme);
function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("theme", next);
}

/* ------------------------------------------------------------------ typed text */
(() => {
  const phrases = ["ship full-stack products, end to end", "turn depth cameras into real-time coaches", "take ML from prototype to publication", "build platforms enterprise teams rely on"];
  const el = $("#typed");
  if (reduceMotion) return;
  let i = 0, j = phrases[0].length, deleting = true;
  const tick = () => {
    const p = phrases[i];
    j += deleting ? -1 : 1;
    el.textContent = p.slice(0, j);
    let delay = deleting ? 35 : 70;
    if (!deleting && j === p.length) { deleting = true; delay = 1800; }
    else if (deleting && j === 0) { deleting = false; i = (i + 1) % phrases.length; delay = 300; }
    setTimeout(tick, delay);
  };
  setTimeout(tick, 2200);
})();

/* ------------------------------------------------------------------ hero network canvas */
(() => {
  const canvas = $("#net"), ctx = canvas.getContext("2d");
  const hero = $(".hero");
  let w, hgt, pts = [], mouse = { x: -9999, y: -9999 }, running = true, dpr = Math.min(devicePixelRatio || 1, 2);
  const resize = () => {
    w = hero.clientWidth; hgt = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = hgt * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(110, Math.floor((w * hgt) / 14000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * hgt, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  };
  const color = () => getComputedStyle(document.documentElement).getPropertyValue("--net").trim();
  const draw = () => {
    if (!running) return;
    const c = color();
    ctx.clearRect(0, 0, w, hgt);
    for (const p of pts) {
      if (!reduceMotion) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > hgt) p.vy *= -1;
      const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (dm < 160 && !reduceMotion) { p.x += (mouse.x - p.x) * 0.004; p.y += (mouse.y - p.y) * 0.004; }
    }
    for (let a = 0; a < pts.length; a++) {
      const p = pts[a];
      for (let b = a + 1; b < pts.length; b++) {
        const q = pts[b], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 120) { ctx.strokeStyle = `rgba(${c},${0.16 * (1 - d / 120)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
      const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (dm < 170) { ctx.strokeStyle = `rgba(${c},${0.45 * (1 - dm / 170)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      ctx.fillStyle = `rgba(${c},${dm < 170 ? 0.9 : 0.5})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, dm < 170 ? 2.4 : 1.6, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(draw);
  };
  hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  hero.addEventListener("pointerleave", () => (mouse = { x: -9999, y: -9999 }));
  new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting; if (running && !was) draw(); }).observe(hero);
  addEventListener("resize", resize);
  resize(); draw();
})();

/* ------------------------------------------------------------------ projects */
const grid = $("#project-grid");
PROJECTS.forEach((p) => {
  const card = h("button", { className: "card reveal", type: "button", ariaLabel: `${p.title}: open details` });
  card.dataset.slug = p.slug;
  card.dataset.filters = p.filters.join(" ");
  card.style.setProperty("--accent", p.accent);
  card.append(
    h("div", { className: "card-top" }, h("span", { className: "card-emoji", textContent: p.emoji }),
      h("div", {}, h("p", { className: "kicker", textContent: p.kicker }), h("h3", { textContent: p.title }))),
    h("p", { textContent: p.desc }),
    h("div", { className: "tags" }, p.tags.slice(0, 4).map((t) => h("span", { className: "tag", textContent: t }))),
    h("div", { className: "card-foot" }, h("span", { textContent: p.live ? "Code + demo" : "Code" }),
      h("span", { className: "open", textContent: "Details →" })),
  );
  card.addEventListener("click", () => openProject(p.slug));
  if (finePointer && !reduceMotion) {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", `${x * 100}%`); card.style.setProperty("--my", `${y * 100}%`);
      card.style.transform = `rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 12}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => (card.style.transform = ""));
  }
  grid.append(card);
});

function applyFilter(f) {
  $$(".chip:not(.jchip)").forEach((c) => c.classList.toggle("active", c.dataset.filter === f));
  $$(".card").forEach((c) => {
    const show = f === "all" || c.dataset.filters.split(" ").includes(f);
    c.classList.toggle("hidden", !show);
    if (show) { c.classList.remove("fade-in"); void c.offsetWidth; c.classList.add("fade-in", "in"); }
  });
}
$$(".chip:not(.jchip)").forEach((c) => c.addEventListener("click", () => applyFilter(c.dataset.filter)));
$$(".focus-card").forEach((c) => c.addEventListener("click", () => { applyFilter(c.dataset.filter); $("#projects").scrollIntoView(); }));

/* ------------------------------------------------------------------ modal */
const modal = $("#modal");
function setTab(name) {
  $$(".tab").forEach((t) => { const on = t.dataset.tab === name; t.classList.toggle("active", on); t.setAttribute("aria-selected", on); });
  $("#panel-how").hidden = name !== "how";
  $("#panel-demo").hidden = name !== "demo";
  if (name === "demo") { const f = $("#demo-iframe"); if (f.src !== modal.dataset.live) f.src = modal.dataset.live; }
}
$$(".tab").forEach((t) => t.addEventListener("click", () => setTab(t.dataset.tab)));

function openProject(slug) {
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) return;
  $(".modal-inner").style.setProperty("--accent", p.accent);
  $("#modal-emoji").textContent = p.emoji;
  $("#modal-kicker").textContent = p.kicker;
  $("#modal-kicker").style.color = p.accent;
  $("#modal-title").textContent = p.title;
  $("#modal-desc").textContent = p.desc;
  $("#modal-how").replaceChildren(...p.how.map((x) => h("li", { textContent: x })));
  $("#modal-tags").replaceChildren(...p.tags.map((t) => { const s = h("span", { className: "tag", textContent: t }); s.style.setProperty("--accent", p.accent); return s; }));
  const links = [h("a", { className: "btn primary", href: `${GH}/${p.repo}`, target: "_blank", rel: "noopener", textContent: "View code" })];
  if (p.live) links.push(h("a", { className: "btn ghost", href: p.live, target: "_blank", rel: "noopener", textContent: "Open live demo ↗" }));
  (p.extraLinks || []).forEach(([label, url]) => links.push(h("a", { className: "btn ghost", href: url, target: "_blank", rel: "noopener", textContent: label })));
  $("#modal-links").replaceChildren(...links);
  $("#demo-tab").hidden = !p.live;
  modal.dataset.live = p.live || "";
  $("#demo-url").textContent = p.live || "";
  $("#demo-iframe").removeAttribute("src");
  setTab("how");
  history.replaceState(null, "", `#${slug}`);
  modal.showModal();
}
function closeModal() { modal.close(); }
$("#modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
modal.addEventListener("close", () => { $("#demo-iframe").removeAttribute("src"); history.replaceState(null, "", location.pathname); });

/* ------------------------------------------------------------------ skills */
const skillsGrid = $("#skills-grid");
Object.entries(SKILLS).forEach(([group, items]) => {
  skillsGrid.append(h("div", { className: "skill-group reveal" }, h("h3", { textContent: group }),
    h("div", { className: "skill-list" }, Object.entries(items).map(([name, used]) =>
      h("span", { className: "skill", tabIndex: 0, textContent: name }, h("span", { className: "tip", role: "tooltip", textContent: `Used in: ${used.join(", ")}` }))))));
});

/* ------------------------------------------------------------------ publications */
const pubList = $("#pubs");
PUBS.forEach((p) => {
  const authors = h("p", { className: "pub-authors" });
  p.authors.split(", ").forEach((a, i, arr) => {
    authors.append(a === "Akshat Mathur" ? h("b", { textContent: a }) : a);
    if (i < arr.length - 1) authors.append(", ");
  });
  pubList.append(h("li", { className: "pub reveal" },
    h("div", { className: "pub-meta" }, h("span", { className: "pub-venue", textContent: p.venue }), h("span", { className: "pub-role", textContent: p.role })),
    h("a", { className: "pub-title", href: `https://doi.org/${p.doi}`, target: "_blank", rel: "noopener", textContent: p.title }),
    authors,
    h("div", { className: "pub-links" },
      h("a", { className: "tl-link", href: `https://doi.org/${p.doi}`, target: "_blank", rel: "noopener", textContent: "Read paper ↗" }),
      h("button", { className: "tl-link", type: "button", textContent: "Copy citation", onclick: (e) => {
        const cite = `${p.authors}. ${p.year}. ${p.title}. In ${p.venue.replace("ACM ", "Proceedings of ACM ")}. https://doi.org/${p.doi}`;
        navigator.clipboard?.writeText(cite).then(() => { e.target.textContent = "Copied ✓"; setTimeout(() => (e.target.textContent = "Copy citation"), 1600); });
      } }),
      p.project ? h("button", { className: "tl-link", type: "button", textContent: "See the project →", onclick: () => openProject(p.project) }) : "")));
});

/* ------------------------------------------------------------------ journey */
const tl = $("#timeline");
[...JOURNEY].reverse().forEach((j, i) => {
  const [icon, label, color] = JTYPE[j.type];
  const hasMore = j.points.length || j.tech || j.links || j.project;
  const body = h("div", { className: "tl-body", id: `tl-body-${i}` },
    j.points.length ? h("ul", {}, j.points.map((p) => h("li", { textContent: p }))) : "",
    j.tech ? h("div", { className: "tags" }, j.tech.map((t) => h("span", { className: "tag", textContent: t }))) : "",
    (j.links || []).map(([label, url]) => h("a", { className: "tl-link", href: url, target: "_blank", rel: "noopener", textContent: `${label} ↗` })),
    j.project ? h("button", { className: "tl-link", type: "button", textContent: "See the related project →", onclick: () => openProject(j.project) }) : "");
  const head = h("button", { className: "tl-head", type: "button", ariaExpanded: "false" },
    h("span", { className: "tl-meta" }, h("span", { className: "tl-type", textContent: `${icon} ${label}` }), h("span", { className: "tl-year", textContent: j.when })),
    h("span", { className: "tl-title", textContent: j.title }),
    h("span", { className: "tl-org", textContent: j.org }),
    hasMore ? h("span", { className: "tl-toggle", ariaHidden: "true", textContent: "+" }) : "");
  head.setAttribute("aria-controls", body.id);
  const item = h("li", { className: "tl-item reveal" }, head, body);
  item.dataset.type = j.type;
  item.style.setProperty("--jc", color);
  if (hasMore) head.addEventListener("click", () => {
    const open = item.classList.toggle("open");
    head.setAttribute("aria-expanded", open);
  });
  tl.append(item);
});
$$(".jchip").forEach((c) => c.addEventListener("click", () => {
  const f = c.dataset.jfilter;
  $$(".jchip").forEach((x) => x.classList.toggle("active", x === c));
  $$(".tl-item").forEach((it) => it.classList.toggle("hidden", f !== "all" && it.dataset.type !== f));
  onScroll();
}));

/* ------------------------------------------------------------------ scroll effects */
const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
$$(".reveal").forEach((el) => io.observe(el));

const navLinks = $$(".nav-links a");
const sections = navLinks.map((a) => $(a.getAttribute("href")));
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $(".progress").style.width = `${(scrollY / max) * 100}%`;
  let current = null;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
  navLinks.forEach((a, i) => a.classList.toggle("active", i === current));
  const r = tl.getBoundingClientRect();
  tl.style.setProperty("--tl", Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / r.height)));
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// counters
const counters = $$("[data-count]");
new IntersectionObserver(([e], obs) => {
  if (!e.isIntersecting) return;
  counters.forEach((el) => {
    const target = +el.dataset.count, start = performance.now();
    const step = (now) => { const k = Math.min(1, (now - start) / 1200); el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    reduceMotion ? (el.textContent = target) : requestAnimationFrame(step);
  });
  obs.disconnect();
}).observe($(".hero-stats"));

// cursor glow + magnetic buttons
if (finePointer && !reduceMotion) {
  const glow = $(".cursor-glow");
  addEventListener("pointermove", (e) => { glow.style.left = `${e.clientX}px`; glow.style.top = `${e.clientY}px`; });
  $$(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`; });
    b.addEventListener("pointerleave", () => (b.style.transform = ""));
  });
}

/* ------------------------------------------------------------------ command palette */
const palette = $("#palette"), pInput = $("#palette-input"), pList = $("#palette-list");
const COMMANDS = [
  ...["about", "journey", "publications", "projects", "skills", "contact"].map((id) => ({ label: id[0].toUpperCase() + id.slice(1), hint: "Section", run: () => $(`#${id}`).scrollIntoView() })),
  ...PROJECTS.map((p) => ({ label: `${p.emoji} ${p.title}`, hint: "Project", run: () => openProject(p.slug) })),
  ...PROJECTS.filter((p) => p.live).map((p) => ({ label: `Try ${p.title} live`, hint: "Demo", run: () => { openProject(p.slug); setTab("demo"); } })),
  { label: "Toggle light / dark theme", hint: "Action", run: toggleTheme },
  { label: "Open GitHub profile", hint: "Link", run: () => window.open(GH, "_blank", "noopener") },
  { label: "Open LinkedIn", hint: "Link", run: () => window.open("https://www.linkedin.com/in/akshat-mathur26/", "_blank", "noopener") },
];
let sel = 0, shown = COMMANDS;
function renderPalette() {
  const q = pInput.value.toLowerCase().trim();
  shown = COMMANDS.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
  sel = Math.min(sel, Math.max(0, shown.length - 1));
  pList.replaceChildren(...shown.map((c, i) => {
    const li = h("li", { role: "option", className: i === sel ? "sel" : "" }, h("span", { textContent: c.label }), h("small", { textContent: c.hint }));
    li.addEventListener("click", () => runCommand(c));
    li.addEventListener("pointermove", () => { if (sel !== i) { sel = i; renderPalette(); } });
    return li;
  }));
}
function runCommand(c) { palette.close(); c.run(); }
function openPalette() { if (modal.open) modal.close(); pInput.value = ""; sel = 0; renderPalette(); palette.showModal(); pInput.focus(); }
$("#open-palette").addEventListener("click", openPalette);
pInput.addEventListener("input", () => { sel = 0; renderPalette(); });
pInput.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { sel = (sel + 1) % shown.length; renderPalette(); e.preventDefault(); }
  if (e.key === "ArrowUp") { sel = (sel - 1 + shown.length) % shown.length; renderPalette(); e.preventDefault(); }
  if (e.key === "Enter" && shown[sel]) runCommand(shown[sel]);
});
palette.addEventListener("click", (e) => { if (e.target === palette) palette.close(); });
addEventListener("keydown", (e) => {
  const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); palette.open ? palette.close() : openPalette(); }
});
if (!/Mac|iPhone|iPad/.test(navigator.platform)) $("#open-palette kbd").textContent = "Ctrl K";

/* ------------------------------------------------------------------ deep link */
const openFromHash = () => {
  const slug = location.hash.slice(1);
  if (PROJECTS.some((p) => p.slug === slug)) { if (palette.open) palette.close(); openProject(slug); }
};
addEventListener("hashchange", openFromHash);
openFromHash();
