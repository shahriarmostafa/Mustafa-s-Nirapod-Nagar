/* ============================================================
   Nirapod — interaction logic
   Page switching, journey states, risk levels, demo toggles
   ============================================================ */

/* ---------- Page loader ----------
   Fetches each page's HTML fragment from pages/ and injects them
   into #pages-container, then navigates to 'home'.
   Requires a local dev server (e.g. VS Code Live Server) —
   fetch() does not work over the file:// protocol in Chrome.
*/
const PAGE_FILES = [
  'home', 'startwalk', 'activewalk', 'summary', 'circle', 'addperson',
  'concern', 'anon', 'status', 'alerts', 'verifytask', 'guardian',
  'missing', 'support', 'feed', 'profile', 'reputation'
];

async function loadPages() {
  const container = document.getElementById('pages-container');
  const results = await Promise.all(
    PAGE_FILES.map(name => fetch(`pages/${name}.html`).then(r => r.text()))
  );
  container.innerHTML = results.join('\n');
  go('home');
}

document.addEventListener('DOMContentLoaded', loadPages);

// Pages that show the full-brand home header vs a back-title header
const TITLES = {
  home:       null, // brand header
  startwalk:  ["Safe Walk", "Start a shared journey"],
  activewalk: ["Live Journey", "You are being watched over"],
  summary:    ["Journey Complete", "Arrived safely"],
  circle:     ["Guardian Circle", "Your trusted people"],
  addperson:  ["Add Trusted Person", "Build your circle"],
  concern:    ["Community Concern", "Verification before publicity"],
  anon:       ["Anonymous Report", "Witness protection mode"],
  status:     ["Report Status", "Tracking · identity protected"],
  alerts:     ["Respond", "Ambassador alerts nearby"],
  verifytask: ["Verification Task", "Help · verify · escalate"],
  guardian:   ["Community Guardian", "Reliability layer"],
  missing:    ["Missing Person", "Rapid response"],
  support:    ["Platform Support", "Professional help"],
  feed:       ["Community Feed", "Moderated & protective"],
  profile:    ["My Profile", "Account & settings"],
  reputation: ["Ambassador Profile", "Reputation & badges"],
  privacy:    ["Privacy & Safety", "Your controls"]
};

// Which bottom-nav tab lights up for each page
const NAV_FOR = {
  home: "home", feed: "feed", alerts: "alerts", verifytask: "alerts",
  profile: "profile", reputation: "profile", privacy: "profile",
  circle: "profile", guardian: "profile"
};

let history = ["home"];

function go(page) {
  // privacy reuses profile page section if not built separately
  const targetId = "page-" + page;
  let el = document.getElementById(targetId);
  if (!el) { page = "profile"; el = document.getElementById("page-profile"); }

  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  el.classList.add("active");

  // header swap
  const home = document.getElementById("headerHome");
  const pg = document.getElementById("headerPage");
  const bar = document.getElementById("topbar");
  if (TITLES[page]) {
    home.style.display = "none";
    pg.style.display = "flex";
    bar.classList.add("flat");
    document.getElementById("pageTitle").textContent = TITLES[page][0];
    document.getElementById("pageSub").textContent = TITLES[page][1];
  } else {
    home.style.display = "flex";
    pg.style.display = "none";
    bar.classList.remove("flat");
  }

  // bottom nav highlight
  const nav = NAV_FOR[page] || null;
  document.querySelectorAll(".nav-item[data-nav]").forEach(b =>
    b.classList.toggle("active", b.dataset.nav === nav)
  );

  // history
  if (history[history.length - 1] !== page) history.push(page);

  // scroll to top
  document.getElementById("scroller").scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

function back() {
  if (history.length > 1) history.pop();
  const prev = history[history.length - 1] || "home";
  // go() would re-push; pop it first
  history.pop();
  go(prev);
}

/* ---------- Risk level handling (Safe Walk) ---------- */
const RISK = {
  safe:   { cls: "rb-safe",   icon: "bi-shield-check",            title: "Status: Safe",        sub: "Sharing live with 8 people · You're being looked after" },
  uncomf: { cls: "rb-uncomf", icon: "bi-exclamation-circle",      title: "Status: Uncomfortable", sub: "Nearby ambassadors gently notified to keep watch" },
  scared: { cls: "rb-scared", icon: "bi-emoji-frown",             title: "Status: Scared",      sub: "Available ambassadors alerted · circle notified" },
  danger: { cls: "rb-danger", icon: "bi-exclamation-octagon-fill",title: "Emergency: Danger",   sub: "Emergency broadcast sent · help is being dispatched" }
};

function setRisk(level) {
  const r = RISK[level];
  const banner = document.getElementById("riskBanner");
  banner.className = "risk-banner " + r.cls;
  banner.querySelector(".rb-ico i").className = "bi " + r.icon;
  document.getElementById("rbTitle").textContent = r.title;
  document.getElementById("rbSub").textContent = r.sub;

  const dBtn = document.getElementById("dangerBtn");
  dBtn.classList.toggle("alarm", level === "danger");

  const msg = {
    safe: "Marked Safe — thank you",
    uncomf: "Nearby ambassadors notified to watch",
    scared: "Available ambassadors alerted",
    danger: "🚨 Emergency alert sent — stay where it's safe"
  };
  toast(msg[level]);
}

function arrived() {
  document.getElementById("dangerBtn").classList.remove("alarm");
  toast("Journey closed — you're safe");
  setTimeout(() => go("summary"), 500);
}

/* ---------- Demo toggles & selectors ---------- */
function tog(el) { el.classList.toggle("on"); }

function selCat(el) {
  const parent = el.parentElement;
  parent.querySelectorAll(".cat-opt").forEach(o => o.classList.remove("sel"));
  el.classList.add("sel");
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
}

/* ---------- Live clock ---------- */
function tick() {
  const d = new Date();
  let h = d.getHours(), m = d.getMinutes();
  const ampm = h >= 12 ? "" : "";
  h = h % 12 || 12;
  document.getElementById("clock").textContent = h + ":" + (m < 10 ? "0" + m : m);
}
tick();
setInterval(tick, 30000);
