/* DOOMSDAY PRO — countdown, release config, scroll effects */
(() => {
  "use strict";
  // ===== EDIT THESE =====
  const RELEASE = {
    india:    { label: "INDIA",     iso: "2026-12-17T09:00:00+05:30", text: "17 Dec 2026, 9:00 AM IST" },
    worldwide:{ label: "WORLDWIDE", iso: "2026-12-18T00:00:00-05:00", text: "Friday, 18 December 2026" }
  };
  const LINKS = {
    trailer: "https://www.youtube.com/results?search_query=Avengers+Doomsday+Final+Trailer",
    tickets: "https://in.bookmyshow.com/movies/hyderabad/avengers-doomsday/ET00439706"
  };
  // ======================

  document.querySelectorAll("[data-trailer]").forEach(a => { a.href = LINKS.trailer; a.target = "_blank"; a.rel = "noopener"; });
  document.querySelectorAll("[data-tickets]").forEach(a => { a.href = LINKS.tickets; a.target = "_blank"; a.rel = "noopener"; });

  let region = "india";
  const docks = document.querySelectorAll(".pro-dock");
  const pad = n => String(n).padStart(2, "0");

  function render() {
    const target = new Date(RELEASE[region].iso).getTime();
    const diff = target - Date.now();
    docks.forEach(dock => {
      dock.classList.toggle("is-live", diff <= 0);
      const label = dock.querySelector("[data-region-label]");
      if (label) label.textContent = RELEASE[region].label + " · " + RELEASE[region].text;
      dock.querySelectorAll(".pro-toggle button").forEach(b => b.setAttribute("aria-pressed", b.dataset.region === region));
      if (diff <= 0) return;
      const s = Math.floor(diff / 1000);
      const vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.entries(vals).forEach(([k, v]) => {
        const el = dock.querySelector(`[data-unit="${k}"]`);
        const txt = k === "d" ? String(v) : pad(v);
        if (el && el.textContent !== txt) {
          el.textContent = txt;
          if (!matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); }
        }
      });
    });
  }
  document.addEventListener("click", e => {
    const b = e.target.closest(".pro-toggle button");
    if (b) { region = b.dataset.region; render(); }
  });
  render();
  setInterval(render, 1000);

  // Scroll progress
  const bar = document.querySelector(".pro-progress");
  addEventListener("scroll", () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + "%";
  }, { passive: true });

  // Reveal release block once
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: .15 }) : null;
  document.querySelectorAll(".pro-reveal").forEach(el => io ? io.observe(el) : el.classList.add("in"));

  // ===== INTRO COUNTDOWN + TICK-TOCK =====
  const intro = document.getElementById("intro");
  if (intro) {
    const target = new Date(RELEASE.india.iso).getTime();
    const soundBtn = document.getElementById("introSound");
    const enterBtn = document.getElementById("introEnter");
    let ctx = null, on = false, flip = false, last = -1, open = true;
    document.body.classList.add("intro-open");

    function click(freq, gain, len) {
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = "square"; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * .45, t + len);
      f.type = "bandpass"; f.frequency.value = freq * 1.6; f.Q.value = 3;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(f); f.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + len + .02);
    }
    function tickTock() { flip = !flip; flip ? click(1500, .35, .07) : click(950, .45, .09); }

    function update() {
      const diff = target - Date.now();
      const live = diff <= 0;
      intro.classList.toggle("is-live", live);
      const s = Math.max(0, Math.floor(diff / 1000));
      if (s === last) return; last = s;
      const v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      for (const k in v) { const el = intro.querySelector(`[data-i="${k}"]`); if (el) el.textContent = k === "d" ? String(v[k]) : pad(v[k]); }
      intro.classList.remove("pulse"); void intro.offsetWidth; intro.classList.add("pulse");
      if (on && ctx && open && !live) tickTock();
    }
    update(); setInterval(update, 250);

    soundBtn.addEventListener("click", () => {
      if (!on) {
        try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); on = true; tickTock(); } catch (e) { return; }
      } else on = false;
      soundBtn.setAttribute("aria-pressed", on);
      soundBtn.textContent = on ? "Sound on" : "Turn sound on";
      soundBtn.classList.toggle("solid", on);
    });
    function enter() {
      if (!open) return; open = false; on = false;
      intro.classList.add("leaving");
      setTimeout(() => { intro.remove(); document.body.classList.remove("intro-open"); }, 1100);
    }
    enterBtn.addEventListener("click", enter);
    addEventListener("keydown", e => { if (open && e.key === "Escape") enter(); });
    enterBtn.focus({ preventScroll: true });
  }
})();
