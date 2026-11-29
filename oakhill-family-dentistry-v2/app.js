/* ==========================================================================
   Oak Hill Family Dentistry v2 — Nova Flow Interactive Engine
   Native motion + Services Wipe + Team 01/05 Slider +
   3-Step Deep Teal Local Booking Preview + Before/After + Kids + Membership + Insurance
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function escapeHtml(str) {
    return String(str || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  /* ------------------------------------------------------------------------
     1. Sticky Header Scroll State + Lenis + GSAP Entrances
     ------------------------------------------------------------------------ */
  function initScrollAndMotion() {
    const header = document.querySelector(".header");
    if (header && !header.classList.contains("header--solid")) {
      const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    if (prefersReduced || typeof IntersectionObserver !== "function") return;

    // No animation library or continuous animation loop on startup. A short
    // native reveal only runs once, after the critical page has rendered.
    const startMotion = () => {
      const observer = new IntersectionObserver((entries, self) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          self.unobserve(target);
          if (typeof target.animate === "function") {
            target.animate([{ transform: "translateY(12px)" }, { transform: "translateY(0)" }],
              { duration: 360, easing: "cubic-bezier(.2,.7,.2,1)" });
          }
        }
      }, { threshold: 0.12 });
      for (const el of document.querySelectorAll("[data-reveal]")) {
        // The first screen must not shift after the site paints.
        if (el.getBoundingClientRect().top > window.innerHeight) observer.observe(el);
      }
    };
    const deferMotion = () => {
      if (typeof requestIdleCallback === "function") requestIdleCallback(startMotion, { timeout: 1800 });
      else setTimeout(startMotion, 500);
    };
    if (document.readyState === "complete") deferMotion();
    else window.addEventListener("load", deferMotion, { once: true });
  }

  /* ------------------------------------------------------------------------
     2. Shared keyboard-safe mobile drawer & booking overlay
     ------------------------------------------------------------------------ */
  let activeOverlay = null;
  function isVisible(el) {
    return el instanceof HTMLElement && !el.closest("[hidden], [inert]") &&
      el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  }

  function focusable(root) {
    return Array.from(root.querySelectorAll("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]"))
      .filter(el => el.tabIndex >= 0 && isVisible(el));
  }

  function focusSafely(el) {
    if (isVisible(el)) el.focus({ preventScroll: true });
  }

  function closeOverlay(root, restoreFocus = true) {
    if (!activeOverlay || activeOverlay.root !== root) return null;
    const state = activeOverlay;
    activeOverlay = null;
    root.classList.remove("is-open");
    root.inert = true;
    root.setAttribute("aria-hidden", "true");
    if (state.trigger) state.trigger.setAttribute("aria-expanded", "false");
    for (const [element, wasInert] of state.inertStates) element.inert = wasInert;
    root.inert = true;
    document.body.style.overflow = state.overflow;
    if (restoreFocus) focusSafely(state.returnFocus);
    return state.returnFocus;
  }

  function openOverlay(root, trigger) {
    if (activeOverlay?.root === root) return;
    const returnFocus = activeOverlay
      ? closeOverlay(activeOverlay.root, false)
      : (isVisible(trigger) ? trigger : document.activeElement);
    const inertStates = Array.from(document.body.children)
      .filter(el => el !== root && !["SCRIPT", "STYLE"].includes(el.tagName))
      .map(el => [el, el.inert]);
    activeOverlay = { root, trigger, returnFocus, inertStates, overflow: document.body.style.overflow };
    root.inert = false;
    root.removeAttribute("aria-hidden");
    root.classList.add("is-open");
    if (trigger) trigger.setAttribute("aria-expanded", "true");
    for (const [el] of inertStates) el.inert = true;
    document.body.style.overflow = "hidden";
    focusSafely(focusable(root)[0] || root);
  }

  document.addEventListener("keydown", (event) => {
    if (!activeOverlay) return;
    const { root } = activeOverlay;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopImmediatePropagation();
      closeOverlay(root);
    } else if (event.key === "Tab") {
      const stops = focusable(root);
      if (!stops.length) { event.preventDefault(); focusSafely(root); return; }
      const current = document.activeElement;
      const first = stops[0], last = stops[stops.length - 1];
      if (event.shiftKey && (current === first || !root.contains(current))) {
        event.preventDefault();
        focusSafely(last);
      } else if (!event.shiftKey && (current === last || !root.contains(current))) {
        event.preventDefault();
        focusSafely(first);
      }
    }
  }, true);

  document.addEventListener("focusin", (event) => {
    if (activeOverlay && !activeOverlay.root.contains(event.target)) {
      focusSafely(focusable(activeOverlay.root)[0] || activeOverlay.root);
    }
  });

  function initMobileDrawer() {
    const btn = document.querySelector("[data-mobile-open]");
    const drawer = document.getElementById("mobile-drawer");
    const closeBtn = document.querySelector("[data-mobile-close]");
    if (!btn || !drawer) return;
    drawer.inert = true;
    drawer.setAttribute("aria-hidden", "true");
    drawer.tabIndex = -1;
    btn.addEventListener("click", () => openOverlay(drawer, btn));
    if (closeBtn) closeBtn.addEventListener("click", () => closeOverlay(drawer));
    drawer.addEventListener("click", (e) => {
      if (e.target.closest("a") && !e.target.closest("[data-open-booking]")) closeOverlay(drawer);
      if (e.target.closest("[data-open-concierge]")) closeOverlay(drawer);
    });
  }

  /* ------------------------------------------------------------------------
     3. Nova Staggered Services Interactive Active Wipe
     ------------------------------------------------------------------------ */
  function initServicesGrid() {
    const cards = document.querySelectorAll("[data-service-card]");
    if (!cards.length) return;

    cards.forEach((card) => {
      const activate = () => {
        cards.forEach((c) => c.classList.remove("is-active"));
        card.classList.add("is-active");
      };
      card.addEventListener("mouseenter", activate);
      card.addEventListener("focusin", activate);

    });
  }

  /* ------------------------------------------------------------------------
     4. Signature Nova Team Single-Slide Showcase (01 / 05)
     ------------------------------------------------------------------------ */
  const TEAM_SLIDES = [
    {
      prefix: "Dr.",
      name: "Mike Jin, DMD",
      role: "Founder & Lead Family Dentist",
      specs: ["Family & Kids", "3D Implants", "Cosmetics & Crowns"],
      photo: "media/dr-mike-jin.jpg",
      alt: "Dr. Mike Jin, DMD portrait at Oak Hill Family Dentistry",
      bio: "Born in South Korea and raised in Georgia, Dr. Jin studied architecture before earning his DMD from the Dental College of Georgia in 2021. He brings a thoughtful approach to family dentistry and welcomes patients in English and Korean."
    },
    {
      prefix: "Care",
      name: "Preventive Hygiene",
      role: "Illustrative Care Role · Preventive Hygiene",
      specs: ["Adult Prophylaxis", "Periodontal Care", "Digital X-Rays"],
      photo: "media/team-hygienist.jpg",
      alt: "Illustrative concept portrait for preventive hygiene",
      bio: "Routine preventive visits may include cleaning, gum-health checks and guidance to support healthy habits between visits. This profile illustrates a care role, not an actual staff introduction."
    },
    {
      prefix: "Kids",
      name: "Children’s Care",
      role: "Illustrative Care Role · Child-Friendly Dentistry",
      specs: ["Tell-Show-Do", "Sealants & Fluoride", "Nitrous Support"],
      photo: "media/team-pediatric.jpg",
      alt: "Illustrative concept portrait for child-friendly family dentistry",
      bio: "Child-friendly explanations and gradual introductions help younger patients get comfortable with their dental visits. Appropriate comfort options can be discussed with the dentist; this portrait represents a concept role."
    },
    {
      prefix: "3D",
      name: "Implant & Scan Guide",
      role: "Illustrative Care Role · Digital Diagnostics",
      specs: ["3D CBCT Scans", "Clear Aligners", "Restorative Plans"],
      photo: "media/team-implant-coord.jpg",
      alt: "Illustrative concept portrait for digital dental imaging",
      bio: "Digital intraoral scans and 3D imaging, when clinically appropriate, can help the dentist explain options for implants or aligners. This profile illustrates a care role."
    },
    {
      prefix: "Desk",
      name: "Patient Concierge",
      role: "Illustrative Care Role · Patient Support",
      specs: ["PPO & Medicare", "VA Community Care", "Oak Hill Smiles"],
      photo: "media/team-concierge.jpg",
      alt: "Illustrative concept portrait for patient support",
      bio: "A helpful starting point for questions about listed insurance networks, payment options and available membership plans. The office must confirm individual benefits and eligibility."
    }
  ];

  function initTeamSlider() {
    const root = document.getElementById("team-showcase");
    if (!root) return;

    let idx = 0;
    const prefixEl = root.querySelector("[data-team-prefix]");
    const nameEl = root.querySelector("[data-team-name]");
    const roleEl = root.querySelector("[data-team-role]");
    const specsEl = root.querySelector("[data-team-specs]");
    const photoEl = root.querySelector("[data-team-photo]");
    const bioEl = root.querySelector("[data-team-bio]");
    const counterEl = root.querySelector("[data-team-counter]");
    const prevBtn = root.querySelector("[data-team-prev]");
    const nextBtn = root.querySelector("[data-team-next]");

    function render(i) {
      const s = TEAM_SLIDES[i];
      if (!s) return;
      if (prefixEl) prefixEl.textContent = s.prefix;
      if (nameEl) nameEl.textContent = s.name;
      if (roleEl) roleEl.textContent = s.role;
      if (specsEl) specsEl.innerHTML = s.specs.map((item) => `<span>${item}</span>`).join("");
      if (photoEl) {
        if (photoEl.getAttribute("src") !== s.photo) photoEl.src = s.photo;
        photoEl.alt = s.alt;
      }
      if (bioEl) bioEl.textContent = s.bio;
      if (counterEl) counterEl.textContent = `0${i + 1}/0${TEAM_SLIDES.length}`;
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        idx = (idx - 1 + TEAM_SLIDES.length) % TEAM_SLIDES.length;
        render(idx);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        idx = (idx + 1) % TEAM_SLIDES.length;
        render(idx);
      });
    }
    render(0);
  }

  /* ------------------------------------------------------------------------
     5. Local-only appointment demonstration. No data transmission.
     ------------------------------------------------------------------------ */
  const SAMPLE_CONTACT = Object.freeze({
    fullName: "Sample Patient", phone: "770-555-0100", email: "patient@example.com"
  });
  const DEFAULT_VISIT = "Family Cleaning & Exam";
  const URGENT_VISIT = "Emergency / Tooth Pain";

  function formSelection(form) {
    const value = (name, fallback) => {
      const field = form.elements.namedItem(name);
      return field?.value || fallback;
    };
    // Only accept a predefined choice from the control's actual options.
    const allowed = (name, fallback) => {
      const v = value(name, fallback);
      const controls = Array.from(form.querySelectorAll(`[name="${name}"]`));
      const options = controls.flatMap(el => el instanceof HTMLSelectElement
        ? Array.from(el.options).map(option => option.value) : [el.value]);
      return options.includes(v) ? v : fallback;
    };
    return {
      visitType: allowed("visitType", DEFAULT_VISIT),
      preferredDay: allowed("preferredDay", "Monday (9 AM – 6 PM)"),
      preferredTime: allowed("preferredTime", "Any available time"),
      language: allowed("language", "English")
    };
  }

  function choose(form, name, value) {
    if (!value) return;
    const options = Array.from(form.querySelectorAll(`[name="${name}"]`));
    if (options[0] instanceof HTMLSelectElement) {
      if (Array.from(options[0].options).some(o => o.value === value)) options[0].value = value;
    } else {
      const radio = options.find(o => o.value === value);
      if (radio) radio.checked = true;
    }
  }

  function updateUrgent(form) {
    const urgent = formSelection(form).visitType === URGENT_VISIT;
    form.querySelectorAll("[data-booking-urgent]").forEach(el => { el.hidden = !urgent; });
  }

  function sampleIsIntact(form) {
    const fields = Array.from(form.querySelectorAll("[data-demo-contact]"));
    return fields.length === Object.keys(SAMPLE_CONTACT).length &&
      fields.every(field => field.readOnly && SAMPLE_CONTACT[field.name] === field.value);
  }

  function restoreSample(form) {
    for (const field of form.querySelectorAll("[data-demo-contact]")) {
      if (Object.hasOwn(SAMPLE_CONTACT, field.name)) {
        field.value = SAMPLE_CONTACT[field.name];
        field.readOnly = true;
      }
    }
    form.querySelectorAll("[data-sample-guard]").forEach(el => { el.hidden = true; });
  }

  function guardSample(form) {
    if (sampleIsIntact(form)) return true;
    const guard = form.querySelector("[data-sample-guard]");
    if (guard) {
      guard.hidden = false;
      focusSafely(guard.querySelector("button"));
    }
    return false;
  }

  function receiptReference(selection) {
    const chars = JSON.stringify(selection);
    let hash = 2166136261;
    for (const ch of chars) {
      hash ^= ch.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return "DEMO-" + (hash >>> 0).toString(16).toUpperCase().padStart(8, "0");
  }

  function renderReceipt(container, selection, onEdit, isModal = false) {
    const ref = receiptReference(selection);
    const snapshot = [
      ["Visit type", selection.visitType],
      ["Preferred day", selection.preferredDay],
      ["Preferred time", selection.preferredTime],
      ["Language", selection.language],
      ["Contact", `${SAMPLE_CONTACT.fullName} · ${SAMPLE_CONTACT.phone}`],
      ["Preview reference", ref]
    ];
    const summary = ["Oak Hill Family Dentistry — Design Preview", ...snapshot.map(([k, v]) => `${k}: ${v}`),
      "No appointment has been scheduled, and nothing has been sent."].join("\n");
    container.innerHTML = `
      <div data-booking-receipt>
        <span class="caption-dot">Appointment request · Design preview</span>
        <h3 data-receipt-heading tabindex="-1" style="margin:10px 0;font-size:clamp(1.5rem,4vw,2rem);">Your request preview is ready.</h3>
        <p style="margin:8px 0 16px;">Here’s how an appointment request would look. <strong>No appointment has been scheduled, and nothing has been sent.</strong></p>
        <dl style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0 20px;">
          ${snapshot.map(([k, v]) => `<div><dt style="font-size:.8rem;">${escapeHtml(k)}</dt><dd style="margin:3px 0 0;font-weight:600;overflow-wrap:anywhere;">${escapeHtml(v)}</dd></div>`).join("")}
        </dl>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a class="paren-pill ${isModal ? "paren-pill--light" : ""}" href="https://www.oakhillfamilydmd.com/book-an-appointment/" target="_blank" rel="noopener">Open official practice booking</a>
          <button class="paren-pill" type="button" data-edit-request ${isModal ? 'style="border-color:var(--cream);color:var(--cream);"' : ""}>Edit request</button>
          <button class="paren-pill" type="button" data-copy-v2 ${isModal ? 'style="border-color:var(--cream);color:var(--cream);"' : ""}>Copy example</button>
        </div>
        <p style="margin:16px 0 0;font-size:.88rem;">For urgent concerns or real scheduling, call <a href="tel:7702518767" style="text-decoration:underline;color:inherit;">770-251-8767</a>.</p>
      </div>`;
    container.querySelector("[data-edit-request]").addEventListener("click", onEdit);
    const copy = container.querySelector("[data-copy-v2]");
    if (!navigator.clipboard?.writeText) copy.hidden = true;
    else copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(summary); copy.textContent = "Copied"; }
      catch { copy.textContent = "Copy unavailable"; }
    });
    container.hidden = false;
    container.style.display = "";
  }

  function initBooking() {
    const modal = document.getElementById("booking-modal");
    const inlineForm = document.querySelector("[data-inline-booking]");
    const form = modal?.querySelector("[data-modal-form]");

    function activateForm(el) {
      restoreSample(el);
      updateUrgent(el);
      el.addEventListener("change", () => updateUrgent(el));
      el.querySelectorAll("[data-restore-sample]").forEach(btn => btn.addEventListener("click", () => {
        restoreSample(el);
        focusSafely(el.querySelector("[data-demo-contact]"));
      }));
    }

    // Book.html has no modal. Initialize its form independently.
    if (inlineForm) {
      const out = inlineForm.parentElement.querySelector("[data-inline-confirm]");
      if (out) {
        inlineForm.addEventListener("submit", (e) => {
          e.preventDefault();
          if (!guardSample(inlineForm)) return;
          renderReceipt(out, formSelection(inlineForm), () => {
            out.hidden = true;
            out.style.display = "none";
            inlineForm.hidden = false;
            inlineForm.style.display = "flex";
            focusSafely(inlineForm.querySelector("[name=visitType]"));
          });
          inlineForm.hidden = true;
          inlineForm.style.display = "none";
          focusSafely(out.querySelector("[data-receipt-heading]"));
        });
        activateForm(inlineForm);
        const submit = inlineForm.querySelector('button[type="submit"]');
        if (submit) submit.disabled = false;
      }
    }

    if (modal && form) {
      const closeBtn = modal.querySelector("[data-modal-close]");
      const stepNodes = modal.querySelectorAll("[data-step-node]");
      const panes = modal.querySelectorAll("[data-step-pane]");
      const nextBtn = modal.querySelector("[data-step-next]");
      const backBtn = modal.querySelector("[data-step-back]");
      const confirmBox = modal.querySelector("[data-modal-confirm]");
      const submit = form.querySelector('button[type="submit"]');
      let step = 1;

      function goToStep(n, focus = true) {
        step = n;
        panes.forEach(p => {
          const shown = Number(p.getAttribute("data-step-pane")) === step;
          p.classList.toggle("is-active", shown);
          p.hidden = !shown;
          p.inert = !shown;
          if (shown && focus) focusSafely(p.querySelector("[data-step-heading]") || p.querySelector("[data-receipt-heading]") || p);
        });
        stepNodes.forEach(node => {
          const idx = Number(node.getAttribute("data-step-node"));
          node.classList.toggle("is-active", idx === step);
          node.classList.toggle("is-done", idx < step);
          if (idx === step) node.setAttribute("aria-current", "step");
          else node.removeAttribute("aria-current");
        });
      }

      window.openBookingModal = (presetService, presetLang, trigger) => {
        form.reset();
        restoreSample(form);
        choose(form, "visitType", presetService);
        choose(form, "language", presetLang);
        updateUrgent(form);
        goToStep(1, false);
        openOverlay(modal, trigger);
        if (presetService === URGENT_VISIT) focusSafely(form.querySelector("[data-booking-urgent] a"));
      };

      modal.inert = true;
      modal.tabIndex = -1;
      modal.setAttribute("aria-hidden", "true");
      closeBtn?.addEventListener("click", () => closeOverlay(modal));
      modal.addEventListener("click", e => { if (e.target === modal) closeOverlay(modal); });
      nextBtn?.addEventListener("click", () => goToStep(2));
      backBtn?.addEventListener("click", () => goToStep(1));

      form.addEventListener("submit", e => {
        e.preventDefault();
        if (step === 1) { goToStep(2); return; }
        if (step !== 2 || !guardSample(form) || !confirmBox) return;
        renderReceipt(confirmBox, formSelection(form), () => goToStep(1), true);
        goToStep(3);
      });
      activateForm(form);
      goToStep(1, false);
      if (submit) submit.disabled = false;
    } else {
      window.openBookingModal = (presetService, presetLang) => {
        if (!inlineForm) { location.href = "book.html#booking-demo"; return; }
        inlineForm.hidden = false;
        inlineForm.style.display = "flex";
        const out = inlineForm.parentElement.querySelector("[data-inline-confirm]");
        if (out) { out.hidden = true; out.style.display = "none"; }
        choose(inlineForm, "visitType", presetService);
        choose(inlineForm, "language", presetLang);
        updateUrgent(inlineForm);
        inlineForm.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
        focusSafely(inlineForm.querySelector("[name=visitType]"));
      };
    }
    document.addEventListener("click", e => {
      const source = e.target.closest("[data-open-booking]");
      if (!source) return;
      e.preventDefault();
      window.openBookingModal(source.getAttribute("data-service") || "", source.getAttribute("data-lang") || "", source);
    });
  }

  /* ------------------------------------------------------------------------
     6. Before & After Clinical Drag-Compare + Kids Brave Certificate PNG
     ------------------------------------------------------------------------ */
  const CLINICAL_CASES = {
    case1: {
      before: "media/case1-before.jpg",
      after: "media/case1-after.jpg",
      title: "Conservative Front-Tooth Restoration (Crowns & Veneers)",
      caption:
        "In this documented case, Dr. Jin replaced an older crown and used crowns on teeth #8–#9 and veneers on #7 and #10 to improve the patient's smile. Every case is unique; results vary.",
      hasBridgeToggle: false
    },
    case2: {
      before: "media/case2-before.jpg",
      after: "media/case2-after.jpg",
      title: "Youth Front-Tooth Replacement (3D-Printed Maryland Bridge)",
      caption:
        "In this documented case, Dr. Jin made a custom 3D-printed Maryland bridge after a young patient lost a front tooth in a skateboarding accident. Individual results and treatment options vary.",
      hasBridgeToggle: true
    }
  };

  function initBeforeAfterGallery() {
    document.querySelectorAll("[data-ba-gallery]").forEach((gallery) => {
      const stage = gallery.querySelector("[data-ba-stage]");
      const range = gallery.querySelector("[data-ba-range]");
      const beforeImg = gallery.querySelector("[data-ba-before-img]");
      const afterImg = gallery.querySelector("[data-ba-after-img]");
      const titleEl = gallery.querySelector("[data-ba-title]");
      const capEl = gallery.querySelector("[data-ba-caption]");
      const caseBtns = gallery.querySelectorAll("[data-ba-case]");
      const bridgeBtn = gallery.querySelector("[data-ba-bridge-btn]");
      const bridgeImg = gallery.querySelector("[data-ba-bridge-img]");

      if (!stage || !range || !beforeImg || !afterImg) return;
      let showingBridge = false;

      const setPos = (val) => stage.style.setProperty("--pos", `${val}%`);
      const selectCase = (key) => {
        const data = CLINICAL_CASES[key];
        if (!data) return;
        showingBridge = false;
        if (beforeImg.getAttribute("src") !== data.before) beforeImg.src = data.before;
        if (afterImg.getAttribute("src") !== data.after) afterImg.src = data.after;
        if (titleEl) titleEl.textContent = data.title;
        if (capEl) capEl.textContent = data.caption;
        caseBtns.forEach(b => {
          const active = b.getAttribute("data-ba-case") === key;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        if (bridgeBtn) {
          bridgeBtn.style.display = data.hasBridgeToggle ? "inline-flex" : "none";
          bridgeBtn.textContent = "Inspect 3D-Printed Bridge";
          bridgeBtn.setAttribute("aria-pressed", "false");
        }
        if (bridgeImg) bridgeImg.style.display = "none";
        range.value = "50";
        setPos(50);
      };

      range.addEventListener("input", (e) => setPos(e.target.value));
      caseBtns.forEach((b) => b.addEventListener("click", () => selectCase(b.getAttribute("data-ba-case"))));
      if (bridgeBtn && bridgeImg) {
        bridgeBtn.addEventListener("click", () => {
          showingBridge = !showingBridge;
          bridgeImg.style.display = showingBridge ? "block" : "none";
          bridgeBtn.textContent = showingBridge ? "Hide 3D Bridge Detail" : "Inspect 3D-Printed Bridge";
          bridgeBtn.setAttribute("aria-pressed", String(showingBridge));
        });
      }
      selectCase("case1");
    });
  }

  const KID_MILESTONES = [
    {
      title: "1. Front Giggle — Living-Room Welcome",
      story: "A friendly welcome and a comfortable waiting area can help children settle in before their visit."
    },
    {
      title: "2. Sparkle Canine — Tell, Show & Do",
      story: "Young patients can learn what the dental mirror and other tools do through age-appropriate explanations, when suitable."
    },
    {
      title: "3. Crunchy Molar — Family Support",
      story: "Parents and caregivers can ask the team how to support their child during a visit."
    },
    {
      title: "4. Sunny Smile — Comfort Options",
      story: "The dentist can discuss suitable comfort options, including nitrous oxide for eligible children."
    },
    {
      title: "5. Super Star — Protective Cavity Shields",
      story: "Sealants and fluoride may help protect teeth. The child membership lists preventive care including fluoride; ask about individual recommendations and coverage."
    }
  ];

  function drawBraveCertificate() {
    const name = "Brave Explorer";
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 850;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#F6F4EF";
    ctx.fillRect(0, 0, 1200, 850);
    ctx.strokeStyle = "#004A59";
    ctx.lineWidth = 10;
    ctx.strokeRect(32, 32, 1136, 786);
    ctx.strokeStyle = "#8CA39A";
    ctx.lineWidth = 3;
    ctx.strokeRect(52, 52, 1096, 746);

    ctx.textAlign = "center";
    ctx.fillStyle = "#59594C";
    ctx.font = '600 22px "DM Sans", sans-serif';
    ctx.fillText("OAK HILL FAMILY DENTISTRY  ·  NEWNAN, GEORGIA", 600, 170);

    ctx.fillStyle = "#004A59";
    ctx.font = 'italic 400 72px "Instrument Serif", Georgia, serif';
    ctx.fillText("Brave Smile Explorer", 600, 275);

    ctx.fillStyle = "#4A5C60";
    ctx.font = '400 26px "DM Sans", sans-serif';
    ctx.fillText("Proudly presented to", 600, 355);

    ctx.fillStyle = "#004A59";
    ctx.font = 'italic 400 78px "Instrument Serif", Georgia, serif';
    ctx.fillText(name, 600, 455);

    ctx.strokeStyle = "#8CA39A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(310, 480);
    ctx.lineTo(890, 480);
    ctx.stroke();

    ctx.fillStyle = "#12282D";
    ctx.font = '400 24px "DM Sans", sans-serif';
    ctx.fillText("For completing five smile activities in this interactive design preview.", 600, 555);
    ctx.fillStyle = "#004A59";
    ctx.font = "38px serif";
    ctx.fillText("★   ★   ★   ★   ★", 600, 635);
    ctx.fillStyle = "#59594C";
    ctx.font = '500 18px "DM Sans", sans-serif';
    ctx.fillText("65 Oak Hill Blvd, Newnan, GA 30265  ·  770-251-8767", 600, 730);
    return c.toDataURL("image/png");
  }

  function initKidsInteractive() {
    const root = document.getElementById("kids-adventure");
    if (!root) return;
    const buttons = root.querySelectorAll("[data-smile-index]");
    const storyTitle = root.querySelector("[data-kid-story-title]");
    const storyText = root.querySelector("[data-kid-story-text]");
    const countBadge = root.querySelector("[data-kid-count]");
    const celebration = root.querySelector("[data-kid-celebration]");
    const resetBtn = root.querySelector("[data-kid-reset]");
    const certBox = root.querySelector("[data-cert-box]");
    const certToggle = root.querySelector("[data-cert-toggle]");
    const certBtn = root.querySelector("[data-kid-cert-btn]");
    const certPreview = root.querySelector("[data-cert-preview]");

    const shined = new Set();
    const update = (idx) => {
      const m = KID_MILESTONES[idx];
      if (m && storyTitle && storyText) {
        storyTitle.textContent = m.title;
        storyText.textContent = m.story;
      }
      if (countBadge) countBadge.textContent = `${shined.size} of 5 smiles shined`;
      const unlocked = shined.size === 5;
      if (celebration) celebration.classList.toggle("is-visible", unlocked);
      if (certBox && unlocked) certBox.classList.add("is-visible");
    };

    buttons.forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.getAttribute("data-smile-index"));
        shined.add(i);
        b.classList.add("is-shined", "is-popping");
        b.setAttribute("aria-pressed", "true");
        setTimeout(() => b.classList.remove("is-popping"), 500);
        update(i);
      })
    );

    if (certToggle && certBox) certToggle.addEventListener("click", () => certBox.classList.toggle("is-visible"));
    if (certBtn) {
      certBtn.addEventListener("click", () => {
        const url = drawBraveCertificate();
        if (certPreview) {
          certPreview.src = url;
          certPreview.classList.add("is-visible");
        }
        const a = document.createElement("a");
        a.href = url;
        a.download = "Oak-Hill-Brave-Smile-Certificate.png";
        document.body.appendChild(a);
        a.click();
        a.remove();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        shined.clear();
        buttons.forEach((b) => {
          b.classList.remove("is-shined");
          b.setAttribute("aria-pressed", "false");
        });
        if (certBox) certBox.classList.remove("is-visible");
        if (certPreview) certPreview.classList.remove("is-visible");
        update(0);
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Oak Hill Smiles Calculator & Listed Insurance Directory
     ------------------------------------------------------------------------ */
  function initMembershipAndInsurance() {
    const calc = document.getElementById("membership-calc");
    if (calc) {
      const state = { adult: 2, child: 2, perio: 0 };
      const PRICES = { adult: 399, child: 299, perio: 299 };
      const totalEl = calc.querySelector("[data-calc-total]");
      const update = () => {
        const total = state.adult * PRICES.adult + state.child * PRICES.child + state.perio * PRICES.perio;
        Object.keys(state).forEach((k) => {
          const n = calc.querySelector(`[data-count="${k}"]`);
          if (n) n.textContent = state[k];
        });
        if (totalEl) {
          totalEl.textContent = `$${total.toLocaleString("en-US")}/yr`;
          totalEl.setAttribute("aria-live", "polite");
        }
        calc.querySelectorAll("[data-step]").forEach(btn => {
          const plan = btn.getAttribute("data-plan");
          const delta = Number(btn.getAttribute("data-step"));
          btn.disabled = !Object.hasOwn(state, plan) || state[plan] + delta < 0 || state[plan] + delta > 8;
        });
      };

      calc.querySelectorAll("[data-step]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const p = btn.getAttribute("data-plan");
          if (!Object.hasOwn(state, p)) return;
          state[p] = Math.max(0, Math.min(8, state[p] + Number(btn.getAttribute("data-step"))));
          update();
        })
      );
      update();
    }

    const input = document.getElementById("insurer-search");
    const list = document.getElementById("insurer-list");
    const status = document.getElementById("insurer-status");
    if (input && list) {
      // Directory of networks listed by the practice; not a live eligibility check.
      const PLANS = [
        { name: "Medicare Advantage (many plans)", priority: true },
        { name: "Veterans Affairs Community Care Network (VACCN)", priority: true },
        { name: "Anthem / BCBS (participating plans, including Georgia)", priority: true },
        { name: "Aetna" },
        { name: "Always Care (Unum / Starmount)" },
        { name: "Ameritas" },
        { name: "Connection Dental" },
        { name: "Cigna" },
        { name: "DNOA (BCBS of TX / IL / NM / OK / MT / Dearborn National)" },
        { name: "GEHA" },
        { name: "GeoBlue" },
        { name: "Guardian" },
        { name: "Humana" },
        { name: "Lincoln Financial" },
        { name: "MetLife" },
        { name: "Principal" },
        { name: "United Concordia" },
        { name: "UnitedHealthcare (UHC)" },
        { name: "Altus Dental, Inc." },
        { name: "Best Life and Health Insurance Co." },
        { name: "Careington International Corporation" },
        { name: "Capital BlueCross" },
        { name: "Community Care of Oklahoma Medicare Advantage" },
        { name: "DenteMax & Associated Brands" },
        { name: "Dominion National & Sub-networks" },
        { name: "FCE Benefit Administrators" },
        { name: "Foundation for Medical Care" },
        { name: "Kaiser Permanente" },
        { name: "Luminare Health (Coresource / Trustmark)" },
        { name: "Med-Pay Inc." },
        { name: "Merchants Benefit Administration" },
        { name: "National Rural Electric Cooperative Assoc (NRECA)" },
        { name: "NovaNet Inc. & associated carriers" },
        { name: "Pequot Plus Health Benefit Services" },
        { name: "Personify Health" },
        { name: "Point C (Mid America Benefits)" },
        { name: "Preferred Health Professionals" },
        { name: "Solstice Benefits, Inc." },
        { name: "Starmount" },
        { name: "Sun Life Financial Inc." },
        { name: "TransWestern Insurance Administrators" },
        { name: "TriStar Benefit Administrators" },
        { name: "United Medical Resources (UMR)" }
      ];

      const render = (q) => {
        const term = (q || "").trim().toLowerCase();
        const hits = term ? PLANS.filter(p => p.name.toLowerCase().includes(term)) : PLANS;
        const fragment = document.createDocumentFragment();
        for (const p of hits) {
          const chip = document.createElement("span");
          chip.className = "insurer-chip" + (p.priority || term ? " is-highlight" : "");
          chip.textContent = p.name;
          fragment.appendChild(chip);
        }
        if (!hits.length) {
          const empty = document.createElement("span");
          empty.className = "insurer-chip";
          empty.textContent = "No listed match — call 770-251-8767 to confirm your specific coverage.";
          fragment.appendChild(empty);
        }
        list.replaceChildren(fragment);
        if (status) {
          status.textContent = term
            ? (hits.length ? `Showing ${hits.length} listed match${hits.length === 1 ? "" : "es"}. Confirm your exact plan with the office.` : "No listed matches. Call the office to confirm your exact coverage.")
            : `Showing ${PLANS.length} listed networks and categories. Confirm your plan benefits with the office.`;
        }
      };

      if (status) { status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite"); }
      input.addEventListener("input", (e) => render(e.target.value));
      render("");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initScrollAndMotion();
    initMobileDrawer();
    initServicesGrid();
    initTeamSlider();
    initBooking();
    initBeforeAfterGallery();
    initKidsInteractive();
    initMembershipAndInsurance();
  });
})();
