import { animate, inView, stagger } from "./motion.min.js";

/* ---------- header: shadow on scroll + hide going down, show going up ---------- */
const hdr = document.querySelector(".hdr");
let lastY = window.scrollY;
const onScroll = () => {
  if (!hdr) return;
  const y = window.scrollY;
  hdr.classList.toggle("scrolled", y > 24);
  const menuOpen = document.querySelector(".mnav.open");
  if (y > 120 && y > lastY && !menuOpen) hdr.classList.add("hide");
  else if (y < lastY || y < 80) hdr.classList.remove("hide");
  lastY = y;
};
onScroll(); addEventListener("scroll", onScroll, { passive: true });

/* ---------- mobile menu ---------- */
const burger = document.querySelector(".burger");
const mnav = document.querySelector(".mnav");
if (burger && mnav) {
  const toggle = (on) => {
    mnav.classList.toggle("open", on);
    document.body.style.overflow = on ? "hidden" : "";
  };
  burger.addEventListener("click", () => toggle(!mnav.classList.contains("open")));
  mnav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => toggle(false)));
}

/* ---------- reveal (native IntersectionObserver — fires for elements
   already in view on load AND on scroll-enter, so above-the-fold
   .phead content never stays hidden) ---------- */
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
if (!reduce) {
  const revIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target; revIO.unobserve(el);
      const x = el.classList.contains("rv-l");
      animate(el, {
        opacity: [0, 1],
        transform: [x ? "translateX(-30px)" : "translateY(26px)", x ? "translateX(0px)" : "translateY(0px)"]
      }, { duration: .75, easing: [.2, .7, .2, 1] });
    }
  }, { rootMargin: "0px 0px -8% 0px" });

  // individual .rv, plus any .rv-l that isn't inside a staggered group
  document.querySelectorAll(".rv").forEach(el => revIO.observe(el));
  document.querySelectorAll(".rv-l").forEach(el => { if (!el.closest("[data-stagger]")) revIO.observe(el); });

  // staggered groups reveal their .rv-l children together
  document.querySelectorAll("[data-stagger]").forEach(group => {
    const gIO = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        gIO.unobserve(e.target);
        animate(e.target.querySelectorAll(".rv-l"),
          { opacity: [0, 1], transform: ["translateX(-30px)", "translateX(0px)"] },
          { duration: .7, delay: stagger(.08), easing: [.2, .7, .2, 1] });
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    gIO.observe(group);
  });
}

/* ---------- hero load-in (headline rise + content fade) ---------- */
if (!reduce) {
  const lines = document.querySelectorAll(".hero .display .ln > span");
  if (lines.length) animate(lines, { transform: ["translateY(105%)", "translateY(0%)"] },
    { duration: 1, delay: stagger(.11, { start: .15 }), easing: [.16, 1, .3, 1] });
  const hrv = document.querySelectorAll(".hero .hrv");
  if (hrv.length) animate(hrv, { opacity: [0, 1], transform: ["translateY(18px)", "translateY(0px)"] },
    { duration: .8, delay: stagger(.09, { start: .35 }), easing: [.2, .7, .2, 1] });
} else {
  document.querySelectorAll(".hero .hrv").forEach(e => { e.style.opacity = 1; e.style.transform = "none"; });
}

/* ---------- hero photo parallax (pointer + scroll) ---------- */
const heroMedia = document.querySelector(".hero-media[data-parallax]");
const heroEl = document.querySelector(".hero");
if (heroMedia && heroEl && !reduce) {
  let px = 0, py = 0, sy = 0, ticking = false;
  const apply = () => { heroMedia.style.transform = `translate3d(${px}px,${(py + sy).toFixed(2)}px,0)`; ticking = false; };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(apply); } };
  heroEl.addEventListener("pointermove", e => {
    const r = heroEl.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width - .5) * -18;
    py = ((e.clientY - r.top) / r.height - .5) * -10;
    req();
  }, { passive: true });
  addEventListener("scroll", () => { sy = Math.min(window.scrollY * .12, 46); req(); }, { passive: true });
}

/* ---------- tier cards: cursor spotlight ---------- */
document.querySelectorAll(".tier").forEach(t => {
  t.addEventListener("pointermove", e => {
    const r = t.getBoundingClientRect();
    t.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
    t.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
  }, { passive: true });
});

/* ---------- before/after sliders — ALL SYNCED to one clock; auto-demo as the
   section enters, then hand control to the visitor once it's scrolled into view ---------- */
const baReduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
let baAuto = false, baStart = null, baHandedOff = false;
const handOff = () => { baHandedOff = true; baAuto = false; };   // person now controls the sliders
const baList = [...document.querySelectorAll(".ba")].map(ba => {
  const after = ba.querySelector(".after");
  const handle = ba.querySelector(".handle");
  const grip = ba.querySelector(".grip");
  if (!after || !handle || !grip) return null;
  const setP = (p) => {
    p = Math.max(2, Math.min(98, p));
    after.style.clipPath = `inset(0 0 0 ${p}%)`;
    handle.style.left = p + "%"; grip.style.left = p + "%";
  };
  const s = { ba, setP, drag: false };
  const setX = (clientX) => { const r = ba.getBoundingClientRect(); setP(((clientX - r.left) / r.width) * 100); };
  const down = () => { handOff(); s.drag = true; };
  const up = () => s.drag = false;
  const move = (e) => { if (!s.drag) return; setX(e.touches ? e.touches[0].clientX : e.clientX); };
  grip.addEventListener("mousedown", down); grip.addEventListener("touchstart", down, { passive: true });
  addEventListener("mouseup", up); addEventListener("touchend", up);
  addEventListener("mousemove", move); addEventListener("touchmove", move, { passive: true });
  ba.addEventListener("click", (e) => { if (e.target === grip) return; handOff(); setX(e.clientX); });
  return s;
}).filter(Boolean);

const baTick = (ts) => {
  if (!baAuto) return;
  if (baStart === null) baStart = ts;
  const p = 50 + 38 * Math.sin(((ts - baStart) / 1000) * 0.9);   // one clock → every slider shows the SAME position (synced)
  baList.forEach(s => s.setP(p));
  requestAnimationFrame(baTick);
};
if (baList.length && !baReduce) {
  const startAuto = () => { if (baAuto || baHandedOff) return; baAuto = true; baStart = null; requestAnimationFrame(baTick); };
  const row = baList[0].ba.parentElement;
  const check = () => {
    const r = row.getBoundingClientRect();
    const vh = window.innerHeight;
    const outOfView = r.bottom < 0 || r.top > vh;
    if (outOfView) {
      if (baList.some(s => s.drag)) return;         // don't re-arm mid-drag
      if (baHandedOff || baAuto) {                  // RE-ARM once fully off screen (either direction)
        baHandedOff = false; baAuto = false; baStart = null;
        baList.forEach(s => s.setP(50));            // reset to center so the next visit replays fresh
      }
      return;
    }
    if (baHandedOff) return;                          // already settled for this pass
    startAuto();                                      // section in view → synced auto-demo (restarts from t=0)
    // Settle only once the section actually fills the middle of the window. This keeps the
    // "stops when you reach it" feel on scroll-down, but gives a runway to REPLAY when you
    // scroll back up and it re-enters from the top edge (was handing off instantly before).
    if (r.top < vh * 0.55 && r.bottom > vh * 0.45) handOff();
  };
  check();
  addEventListener("scroll", check, { passive: true });
  addEventListener("resize", check, { passive: true });
}

/* ---------- booking form (phase 1: mailto to CJ) ---------- */
const form = document.querySelector("#bookform");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const body = [
      `New booking request from cretailing.com`, ``,
      `Name: ${d.get("name") || ""}`,
      `Phone: ${d.get("phone") || ""}`,
      `Email: ${d.get("email") || ""}`,
      `Vehicle: ${d.get("vehicle") || ""}`,
      `Package: ${d.get("tier") || ""}`,
      `Service address / ZIP: ${d.get("address") || ""}`,
      `Preferred date: ${d.get("date") || ""}`,
      ``, `Notes: ${d.get("notes") || ""}`
    ].join("\n");
    window.location.href =
      `mailto:cspillars1@gmail.com?subject=${encodeURIComponent("New Detail Booking — " + (d.get("name") || ""))}&body=${encodeURIComponent(body)}`;
    form.style.display = "none";
    document.querySelector(".formok")?.classList.add("show");
  });
}

/* ---------- year ---------- */
document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

/* ---------- toy car corner loop: rotate to the next car each round trip ---------- */
(() => {
  const car = document.querySelector(".toycar");
  const lane = document.querySelector(".toycar-lane");
  if (!car || !lane) return;
  /* relocate the lane INTO the header pill (between the nav links and the phone/CTA),
     so the car is a child of the header and rides its scroll hide/show natively.
     Doing it here keeps all 20 pages in sync from one place. */
  const pill = document.querySelector(".hdr-pill");
  const navcta = pill && pill.querySelector(".nav-cta");
  if (pill && navcta && lane.parentElement !== pill) pill.insertBefore(lane, navcta);
  const N = 8;
  for (let i = 1; i <= N; i++) { const im = new Image(); im.src = `img/toys/car-${i}.png`; }
  /* drive the car across its own lane width (the header gap), turning around at each end */
  const setTravel = () => {
    const laneW = lane.getBoundingClientRect().width;
    const carW = car.getBoundingClientRect().width || 60;
    if (laneW <= 0) return;
    const travel = Math.max(40, Math.round(laneW - carW - 6));
    const nv = travel + "px";
    if (car.style.getPropertyValue("--toy-travel") === nv) return;
    car.style.setProperty("--toy-travel", nv);
    /* hard-restart the animation so the keyframe re-resolves with the new travel
       (a running CSS animation won't reliably pick up a changed custom property) */
    car.style.animation = "none";
    void car.offsetWidth;
    car.style.animation = "";
  };
  let idx = 1;
  car.addEventListener("animationiteration", () => {
    idx = (idx % N) + 1;
    car.src = `img/toys/car-${idx}.png`;
    setTravel();               // re-measure each lap (self-correcting)
  });
  requestAnimationFrame(setTravel);
  addEventListener("load", setTravel);
  addEventListener("resize", setTravel, { passive: true });
})();

/* ============================================================
   EXTRA LIFE — micro-interactions. Cobalt-anchored, guarded by
   prefers-reduced-motion; pointer effects gated on (pointer:fine).
   Does NOT touch the toy car (.toycar) or before/after sliders (.ba).
   ============================================================ */
const finePointer = matchMedia("(pointer:fine)").matches;

/* --- cursor spotlight (soft cobalt glow trailing the mouse) --- */
if (!reduce && finePointer) {
  const glow = document.createElement("div");
  glow.className = "cursorglow";
  document.body.appendChild(glow);
  let gx = innerWidth / 2, gy = innerHeight * 0.4, tx = gx, ty = gy, shown = false;
  addEventListener("pointermove", (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!shown) { shown = true; glow.style.opacity = "1"; }
  }, { passive: true });
  const spin = () => {
    gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
    glow.style.transform = `translate(${gx}px, ${gy}px)`;
    requestAnimationFrame(spin);
  };
  requestAnimationFrame(spin);

  /* --- magnetic buttons (pull toward cursor) --- */
  document.querySelectorAll(".btn").forEach((btn) => {
    const S = 16;
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      const mx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
      const my = (e.clientY - r.top - r.height / 2) / (r.height / 2);
      btn.style.transform = `translate(${mx * S}px, ${my * S * 0.55 - 2}px)`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  });

  /* --- 3D card tilt + lift (pricing tiers, steps, media) --- */
  document.querySelectorAll(".tier, .step, .split-media").forEach((card) => {
    card.classList.add("lift3d");
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-py * 5}deg) rotateY(${px * 6}deg) translateY(-5px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}

/* --- count-up stats in the hero (runs on load, above the fold) --- */
if (!reduce) {
  document.querySelectorAll(".hero-meta .m b").forEach((el) => {
    const m = el.textContent.match(/^(\D*)(\d+)(\D*)$/);
    if (!m) return;
    const pre = m[1], target = +m[2], post = m[3];
    const dur = 1100, start = performance.now() + 300;
    const step = (now) => {
      let p = (now - start) / dur;
      if (p < 0) p = 0; if (p > 1) p = 1;
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(e * target) + post;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/* --- scroll-velocity marquee: the keyword strip skews with scroll speed --- */
if (!reduce) {
  const strip = document.querySelector(".strip");
  if (strip) {
    let last = scrollY, sk = 0, raf = null;
    const decay = () => {
      sk *= 0.86;
      strip.style.transform = `skewX(${sk}deg)`;
      if (Math.abs(sk) > 0.05) raf = requestAnimationFrame(decay);
      else { strip.style.transform = ""; raf = null; }
    };
    addEventListener("scroll", () => {
      const v = scrollY - last; last = scrollY;
      sk = Math.max(-5, Math.min(5, v * 0.22));
      if (!raf) raf = requestAnimationFrame(decay);
    }, { passive: true });
  }
}
