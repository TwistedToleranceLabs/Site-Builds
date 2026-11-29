/* ==========================================================================
   Oak Hill Family Dentistry v2 — Bespoke Architectural Precision Scan Studio
   Zero WebGL: SVG + CSS architectural blueprint vector overlay tailored to
   Dr. Mike Jin's architectural background and Nova's structural discipline.
   ========================================================================== */

(() => {
  const MODE_DATA = {
    cbct: {
      badge: "3D CBCT Diagnostics",
      title: "Three-dimensional imaging for treatment planning",
      sweepColor: "rgba(140, 163, 154, 0.55)",
      caption: "Illustrates how selected imaging can aid assessment of bone and nearby structures.",
      showAligner: false
    },
    scanner: {
      badge: "3D Optical Intraoral Scanner",
      title: "Digital impressions for personalized clear-aligner planning",
      sweepColor: "rgba(246, 244, 239, 0.55)",
      caption: "Move the slider to explore an illustrative example of tooth movement. Treatment duration and results vary.",
      showAligner: true
    },
    glo: {
      badge: "GLO Light Whitening ($449)",
      title: "Professional in-office whitening",
      sweepColor: "rgba(255, 228, 178, 0.62)",
      caption: "Illustrates guided-light whitening. Candidacy, sensitivity and results vary.",
      showAligner: false
    },
    sedation: {
      badge: "Nitrous & Oral Sedation",
      title: "Comfort options for eligible patients",
      sweepColor: "rgba(176, 210, 196, 0.52)",
      caption: "Nitrous oxide or oral conscious sedation may be considered after an individual evaluation.",
      showAligner: false
    }
  };

  // Base dental arch positions for 12 visible upper anterior/premolar tooth vectors
  const ARCH_TEETH = [
    { x: 112, y: 215, rot0: -26, dx0: -10, dy0: 8, rot1: -14, h: 30, w: 20 },
    { x: 138, y: 184, rot0: -18, dx0: -6, dy0: -6, rot1: -9, h: 32, w: 22 },
    { x: 168, y: 158, rot0: 14, dx0: 5, dy0: 7, rot1: -5, h: 35, w: 24 },
    { x: 202, y: 138, rot0: -16, dx0: -4, dy0: -8, rot1: -2, h: 37, w: 26 },
    { x: 238, y: 125, rot0: 19, dx0: 6, dy0: 6, rot1: -1, h: 40, w: 28 },
    { x: 277, y: 119, rot0: -12, dx0: -5, dy0: -5, rot1: 0, h: 42, w: 30 },
    { x: 323, y: 119, rot0: 15, dx0: 5, dy0: 6, rot1: 0, h: 42, w: 30 },
    { x: 362, y: 125, rot0: -18, dx0: -6, dy0: -5, rot1: 1, h: 40, w: 28 },
    { x: 398, y: 138, rot0: 14, dx0: 5, dy0: 8, rot1: 2, h: 37, w: 26 },
    { x: 432, y: 158, rot0: -15, dx0: -5, dy0: -7, rot1: 5, h: 35, w: 24 },
    { x: 462, y: 184, rot0: 18, dx0: 7, dy0: 6, rot1: 9, h: 32, w: 22 },
    { x: 488, y: 215, rot0: 25, dx0: 9, dy0: -7, rot1: 14, h: 30, w: 20 }
  ];

  function initScanStudio() {
    const stage = document.getElementById("arch-scan-stage");
    const svg = document.getElementById("arch-scan-svg");
    if (!stage || !svg || stage.dataset.initialized) return;
    stage.dataset.initialized = "true";

    const badgeEl = document.getElementById("tech-hud-badge");
    const titleEl = document.getElementById("tech-hud-title");
    const captionEl = document.getElementById("scan-stage-note");
    const metricEl = document.getElementById("scan-symmetry-metric");
    const alignSlider = document.getElementById("aligner-progress");
    const alignLabel = document.getElementById("aligner-month-label");
    const modeButtons = document.querySelectorAll("[data-tech-mode]");
    const hotspots = stage.querySelectorAll("[data-scan-hotspot]");

    const teethGroup = svg.querySelector("[data-arch-teeth]");
    const cbctGroup = svg.querySelector("[data-layer='cbct']");
    const scannerGroup = svg.querySelector("[data-layer='scanner']");
    const gloGroup = svg.querySelector("[data-layer='glo']");
    const sedationGroup = svg.querySelector("[data-layer='sedation']");

    if (!teethGroup) return;
    // Build SVG tooth vectors once.
    const toothNodes = ARCH_TEETH.map((t) => {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("x", String(-t.w / 2));
      rect.setAttribute("y", String(-t.h / 2));
      rect.setAttribute("width", String(t.w));
      rect.setAttribute("height", String(t.h));
      rect.setAttribute("rx", String(Math.round(t.w * 0.36)));
      rect.setAttribute("class", "scan-tooth-shape");

      const rootLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
      rootLine.setAttribute("x1", "0");
      rootLine.setAttribute("y1", String(-t.h / 2 + 4));
      rootLine.setAttribute("x2", "0");
      rootLine.setAttribute("y2", String(t.h / 2 - 4));
      rootLine.setAttribute("class", "scan-tooth-axis");

      g.appendChild(rect);
      g.appendChild(rootLine);
      teethGroup.appendChild(g);
      return { g, spec: t };
    });

    function renderTeeth(progressPct) {
      const k = Math.max(0, Math.min(1, progressPct / 100));
      const inv = 1 - k;
      toothNodes.forEach(({ g, spec }) => {
        const x = spec.x + spec.dx0 * inv;
        const y = spec.y + spec.dy0 * inv;
        const rot = spec.rot1 + (spec.rot0 - spec.rot1) * inv;
        g.setAttribute("transform", `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`);
      });

      const description = k < 0.08 ? "Illustrative starting position" :
        k < 0.92 ? "Illustrative movement in progress" : "Illustrative end position";
      if (metricEl) metricEl.textContent = "Illustrative model";
      if (alignLabel) alignLabel.textContent = description;
      alignSlider?.setAttribute("aria-valuetext", description);
    }

    // Avoid running decorative animations while offscreen or when a visitor
    // has asked for reduced motion. Tooth movement only responds to input.
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const beam = stage.querySelector(".scan-beam");
    const rings = stage.querySelectorAll(".sedation-ring");
    let onScreen = false;
    function updateMotion() {
      const allow = onScreen && !motionPreference.matches && !document.hidden;
      if (beam) beam.style.animationPlayState = allow ? "running" : "paused";
      rings.forEach(ring => {
        ring.style.animationPlayState = allow && stage.dataset.mode === "sedation" ? "running" : "paused";
      });
    }
    updateMotion();
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        onScreen = entries.some(entry => entry.isIntersecting);
        updateMotion();
      }, { threshold: 0.05 });
      observer.observe(stage);
    }
    motionPreference.addEventListener?.("change", updateMotion);
    document.addEventListener("visibilitychange", updateMotion);

    function setMode(mode) {
      if (!Object.prototype.hasOwnProperty.call(MODE_DATA, mode)) mode = "cbct";
      const cfg = MODE_DATA[mode];
      stage.dataset.mode = mode;
      stage.style.setProperty("--scan-accent", cfg.sweepColor);

      if (badgeEl) badgeEl.textContent = cfg.badge;
      if (titleEl) titleEl.textContent = cfg.title;
      if (captionEl) captionEl.textContent = cfg.caption;

      if (cbctGroup) cbctGroup.style.opacity = mode === "cbct" ? "1" : "0.18";
      if (scannerGroup) scannerGroup.style.opacity = mode === "scanner" ? "1" : "0.22";
      if (gloGroup) gloGroup.style.opacity = mode === "glo" ? "1" : "0";
      if (sedationGroup) sedationGroup.style.opacity = mode === "sedation" ? "1" : "0";

      modeButtons.forEach((btn) => {
        const active = btn.getAttribute("data-tech-mode") === mode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      hotspots.forEach((spot) => {
        const active = spot.getAttribute("data-scan-hotspot") === mode;
        spot.classList.toggle("is-active", active);
        spot.setAttribute("aria-pressed", String(active));
      });
      updateMotion();
    }

    modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-tech-mode") || "cbct";
        setMode(mode);
        // Retain the visitor's chosen illustrated position when modes change.
      });
    });

    hotspots.forEach((spot) => {
      spot.addEventListener("click", () => {
        const mode = spot.getAttribute("data-scan-hotspot") || "cbct";
        setMode(mode);
      });
    });

    if (alignSlider) {
      let nextFrame = null;
      alignSlider.addEventListener("input", () => {
        if (stage.dataset.mode !== "scanner") setMode("scanner");
        if (nextFrame === null) {
          nextFrame = requestAnimationFrame(() => {
            nextFrame = null;
            renderTeeth(Number(alignSlider.value));
          });
        }
      });
    }

    renderTeeth(alignSlider ? Number(alignSlider.value) : 0);
    setMode("cbct");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initScanStudio, { once: true });
  else initScanStudio();
})();
