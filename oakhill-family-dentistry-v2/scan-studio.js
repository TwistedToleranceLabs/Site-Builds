/* ==========================================================================
   Oak Hill Family Dentistry v2 — Bespoke Architectural Precision Scan Studio
   Zero WebGL: SVG + CSS architectural blueprint vector overlay tailored to
   Dr. Mike Jin's architectural background and Nova's structural discipline.
   ========================================================================== */

(() => {
  const MODE_DATA = {
    cbct: {
      badge: "3D CBCT Diagnostics",
      title: "360° Cone-Beam Bone & Nerve Mapping ($49 Implant Consult)",
      sweepColor: "rgba(140, 163, 154, 0.55)",
      caption: "Low-dose panoramic cone-beam slice plotting exact implant axis & sinus clearance.",
      showAligner: false
    },
    scanner: {
      badge: "3D Optical Intraoral Scanner",
      title: "Putty-Free Digital Impressions for SureSmile & OrthoFX",
      sweepColor: "rgba(246, 244, 239, 0.55)",
      caption: "Scrub Month 1 → Month 6 below to watch optical alignment lock into symmetry.",
      showAligner: true
    },
    glo: {
      badge: "GLO Light Whitening ($449)",
      title: "Warming Guided-Light Whitening Built for Sensitive Enamel",
      sweepColor: "rgba(255, 228, 178, 0.62)",
      caption: "Closed-mouth thermal optical delivery brightens shades evenly with minimal zing.",
      showAligner: false
    },
    sedation: {
      badge: "Nitrous & Oral Sedation",
      title: "Calm Breathing Rhythm for Nervous Children & Adults",
      sweepColor: "rgba(176, 210, 196, 0.52)",
      caption: "Gentle monitored comfort pairing Tell-Show-Do pacing with nitrous or oral sedation.",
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
    if (!stage || !svg) return;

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

    // Build SVG tooth vectors once cleanly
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

      const symmetry = Math.round(74 + k * 25);
      if (metricEl) metricEl.textContent = `${symmetry}% Arch Symmetry`;

      if (alignLabel) {
        if (k < 0.22) alignLabel.textContent = "Month 1 · Initial Crowding Map";
        else if (k < 0.55) alignLabel.textContent = "Month 3 · Gentle Arch Expansion";
        else if (k < 0.85) alignLabel.textContent = "Month 5 · Fine Bite Refinement";
        else alignLabel.textContent = "Month 6 · Balanced Smile Arch";
      }
    }

    function setMode(mode) {
      const cfg = MODE_DATA[mode] || MODE_DATA.cbct;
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
        spot.classList.toggle("is-active", spot.getAttribute("data-scan-hotspot") === mode);
      });
    }

    modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-tech-mode") || "cbct";
        setMode(mode);
        if (mode === "scanner" && alignSlider) {
          alignSlider.value = "100";
          renderTeeth(100);
        }
      });
    });

    hotspots.forEach((spot) => {
      spot.addEventListener("click", () => {
        const mode = spot.getAttribute("data-scan-hotspot") || "cbct";
        setMode(mode);
      });
    });

    if (alignSlider) {
      alignSlider.addEventListener("input", () => {
        const val = Number(alignSlider.value);
        renderTeeth(val);
        if (stage.dataset.mode !== "scanner") {
          setMode("scanner");
        }
      });
    }

    renderTeeth(alignSlider ? Number(alignSlider.value) : 100);
    setMode("cbct");
  }

  document.addEventListener("DOMContentLoaded", initScanStudio);
})();
