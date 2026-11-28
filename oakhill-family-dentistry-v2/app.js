/* ==========================================================================
   Oak Hill Family Dentistry v2 — Nova Flow Interactive Engine
   Lenis + GSAP ScrollTrigger + Services Wipe + Team 01/05 Slider +
   3-Step Deep Teal Lambda Booking Modal + Before/After + Kids + Membership + Insurance
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BOOKING_API_URL = "https://g3rxwuwlkzxxknvkm77t3wsqb40xnhyv.lambda-url.us-east-2.on.aws/";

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

    if (prefersReduced) return;

    if (window.Lenis) {
      const lenis = new window.Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });
      if (window.gsap && window.ScrollTrigger) {
        lenis.on("scroll", window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => lenis.raf(time * 1000));
        window.gsap.ticker.lagSmoothing(0);
      }
    }

    if (window.gsap && window.ScrollTrigger) {
      const { gsap, ScrollTrigger } = window;
      gsap.registerPlugin(ScrollTrigger);

      const heroImg = document.querySelector(".nova-hero-media img");
      if (heroImg) {
        gsap.fromTo(heroImg, { scale: 1.08 }, { scale: 1, duration: 1.25, ease: "power2.out" });
      }

      const introThumb = document.querySelector(".intro-thumb img");
      if (introThumb) {
        gsap.from(introThumb, {
          scale: 0.9,
          duration: 0.9,
          ease: "power2.out",
          scrollTrigger: { trigger: ".intro-thumb", start: "top 88%", once: true }
        });
      }

      gsap.utils.toArray("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 20,
          duration: 0.65,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: { trigger: el, start: "top 92%", once: true }
        });
      });

      const oakley = document.getElementById("oakley-buddy");
      const kidsTrail = document.getElementById("kids-adventure");
      if (oakley && kidsTrail) {
        gsap.to(oakley, {
          x: () => Math.max(0, kidsTrail.clientWidth - 125),
          y: -8,
          rotation: 7,
          ease: "none",
          scrollTrigger: {
            trigger: kidsTrail,
            start: "top 85%",
            end: "bottom 25%",
            scrub: 0.7
          }
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     2. Mobile Full-Screen Overlay Drawer
     ------------------------------------------------------------------------ */
  function initMobileDrawer() {
    const btn = document.querySelector("[data-mobile-open]");
    const drawer = document.getElementById("mobile-drawer");
    const closeBtn = document.querySelector("[data-mobile-close]");
    if (!btn || !drawer) return;

    const setOpen = (open) => {
      drawer.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };

    btn.addEventListener("click", () => setOpen(true));
    if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
    drawer.addEventListener("click", (e) => {
      if (e.target.closest("a") || e.target.closest("[data-open-booking]") || e.target.closest("[data-open-concierge]")) {
        setOpen(false);
      }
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
      card.addEventListener("click", (e) => {
        const preset = card.getAttribute("data-service-preset");
        if (e.target.closest("[data-open-booking]") || card.classList.contains("is-active")) {
          if (window.openBookingModal && preset) window.openBookingModal(preset);
        } else {
          activate();
        }
      });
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
      bio: "Born in South Korea and raised in Georgia, Dr. Jin studied architecture before graduating from the Dental College of Georgia (2021). Fluent in English and Korean, he leads calm, zero-upsell care in Newnan."
    },
    {
      prefix: "Care",
      name: "Preventive Hygiene",
      role: "Gentle Cleanings & Gum Wellness (Concept Role)",
      specs: ["Adult Prophylaxis", "Periodontal Care", "Digital X-Rays"],
      photo: "media/team-hygienist.jpg",
      alt: "Concept portrait representing Oak Hill preventive dental hygienist",
      bio: "Unhurried preventive visits designed to keep gums healthy, polish away stains gently, and teach children lifelong brushing confidence."
    },
    {
      prefix: "Kids",
      name: "Pediatric & Comfort",
      role: "Child-Friendly Care Specialist (Concept Role)",
      specs: ["Tell-Show-Do", "Sealants & Fluoride", "Nitrous Support"],
      photo: "media/team-pediatric.jpg",
      alt: "Concept portrait representing Oak Hill pediatric comfort specialist",
      bio: "Turns first checkups into calm milestones using kid-friendly language, parent chairside welcome, and gentle relaxation support."
    },
    {
      prefix: "3D",
      name: "Implant & Scan Guide",
      role: "Digital Diagnostics Coordinator (Concept Role)",
      specs: ["3D CBCT Scans", "SureSmile Aligners", "Restorative Plans"],
      photo: "media/team-implant-coord.jpg",
      alt: "Concept portrait representing 3D dental imaging coordinator",
      bio: "Captures putty-free 3D intraoral scans and 3D CBCT evaluations so patients see clear visuals before deciding on implants or aligners."
    },
    {
      prefix: "Desk",
      name: "Patient Concierge",
      role: "Insurance, VA & Scheduling (Concept Role)",
      specs: ["PPO & Medicare", "VA Community Care", "Oak Hill Smiles"],
      photo: "media/team-concierge.jpg",
      alt: "Concept portrait representing Oak Hill patient concierge",
      bio: "Verifies PPO, Medicare Advantage, VACCN, and uninsured membership savings upfront — in English or with Korean forms."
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
        photoEl.src = s.photo;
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
     5. Nova 3-Step Deep Teal Booking Modal -> Live AWS Lambda POST
     ------------------------------------------------------------------------ */
  function initMultiStepBookingModal() {
    const modal = document.getElementById("booking-modal");
    if (!modal) return;

    const closeBtn = modal.querySelector("[data-modal-close]");
    const stepNodes = modal.querySelectorAll("[data-step-node]");
    const panes = modal.querySelectorAll("[data-step-pane]");
    const nextBtn = modal.querySelector("[data-step-next]");
    const backBtn = modal.querySelector("[data-step-back]");
    const form = modal.querySelector("[data-modal-form]");
    const confirmBox = modal.querySelector("[data-modal-confirm]");

    let step = 1;

    function goToStep(n) {
      step = n;
      panes.forEach((p) => p.classList.toggle("is-active", Number(p.getAttribute("data-step-pane")) === step));
      stepNodes.forEach((node) => {
        const idx = Number(node.getAttribute("data-step-node"));
        node.classList.toggle("is-active", idx === step);
        node.classList.toggle("is-done", idx < step);
      });
    }

    window.openBookingModal = (presetService, presetLang) => {
      if (presetService) {
        const radio = modal.querySelector(`input[name="visitType"][value="${presetService}"]`);
        if (radio) radio.checked = true;
      }
      if (presetLang) {
        const sel = modal.querySelector('select[name="language"]');
        if (sel) sel.value = presetLang;
      }
      goToStep(1);
      modal.classList.add("is-open");
      document.body.style.overflow = "hidden";
    };

    const closeModal = () => {
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
    };

    document.querySelectorAll("[data-open-booking]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        window.openBookingModal(
          btn.getAttribute("data-service") || "",
          btn.getAttribute("data-lang") || ""
        );
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    if (nextBtn) nextBtn.addEventListener("click", () => goToStep(2));
    if (backBtn) backBtn.addEventListener("click", () => goToStep(1));

    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        const fd = new FormData(form);
        const submitBtn = form.querySelector('button[type="submit"]');
        const origText = submitBtn ? submitBtn.textContent : "Submit Request";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Submitting...";
        }

        const payload = {
          fullName: String(fd.get("fullName") || "Patient").trim(),
          phone: String(fd.get("phone") || "").trim(),
          email: String(fd.get("email") || "").trim(),
          visitType: String(fd.get("visitType") || "Family Cleaning & Exam"),
          preferredDay: String(fd.get("preferredDay") || "Monday (9 AM – 6 PM)"),
          language: String(fd.get("language") || "English"),
          notes: String(fd.get("notes") || "").trim(),
          pageSource: `v2:${window.location.pathname || "/index.html"}`
        };

        let receipt = null;
        try {
          const res = await fetch(BOOKING_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          if (res.ok) receipt = await res.json();
        } catch {
          receipt = null;
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origText;
          }
        }

        const summaryText = `Reference: ${receipt?.ref || "LOCAL"}\nOak Hill Family Dentistry (v2)\nName: ${payload.fullName}\nPhone: ${payload.phone}\nEmail: ${payload.email || "None"}\nVisit: ${payload.visitType}\nDay: ${payload.preferredDay}\nLanguage: ${payload.language}`;

        if (confirmBox) {
          confirmBox.innerHTML = `
            <span class="caption-dot" style="color:var(--muted-on-teal);">Confirmed</span>
            <h3 style="margin-top:10px;font-size:2rem;color:var(--white);">
              Request Received — <span class="serif-italic">#${escapeHtml(receipt?.ref || "LOCAL-SUMMARY")}</span>
            </h3>
            <p style="margin:10px 0 0;color:var(--muted-on-teal);">
              Thank you, ${escapeHtml(payload.fullName)}. ${escapeHtml(payload.visitType)} &middot; ${escapeHtml(payload.preferredDay)} (${escapeHtml(payload.language)}).
            </p>
            <p style="margin:8px 0 18px;font-size:0.88rem;color:var(--muted-on-teal);">
              Confirmed for our Newnan front desk. Our team follows up during Mon–Thu hours — call 770-251-8767 anytime for immediate assistance.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <button class="paren-pill paren-pill--light" type="button" data-copy-v2>Copy Receipt</button>
              <a class="paren-pill" style="border-color:var(--cream);" href="tel:7702518767">Call 770-251-8767</a>
            </div>
          `;
          const copyBtn = confirmBox.querySelector("[data-copy-v2]");
          if (copyBtn && navigator.clipboard) {
            copyBtn.addEventListener("click", () => {
              navigator.clipboard.writeText(summaryText).then(() => {
                copyBtn.textContent = "Copied!";
              });
            });
          }
        }
        goToStep(3);
      });
    }

    // Inline page booking forms (book.html)
    document.querySelectorAll("[data-inline-booking]").forEach((inlineForm) => {
      inlineForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!inlineForm.checkValidity()) {
          inlineForm.reportValidity();
          return;
        }
        const fd = new FormData(inlineForm);
        const submitBtn = inlineForm.querySelector('button[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Submitting...";
        }
        const payload = {
          fullName: String(fd.get("fullName") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          email: String(fd.get("email") || "").trim(),
          visitType: String(fd.get("visitType") || "Family Cleaning & Exam"),
          preferredDay: String(fd.get("preferredDay") || "Monday (9 AM – 6 PM)"),
          language: String(fd.get("language") || "English"),
          notes: String(fd.get("notes") || "").trim(),
          pageSource: "v2:/book.html"
        };
        let receipt = null;
        try {
          const r = await fetch(BOOKING_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          if (r.ok) receipt = await r.json();
        } catch {
          receipt = null;
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "( Submit Request )";
          }
        }
        const out = inlineForm.parentElement.querySelector("[data-inline-confirm]");
        if (out) {
          out.innerHTML = `<strong>Request Received — Reference #${escapeHtml(
            receipt?.ref || "LOCAL"
          )}</strong><p style="margin:6px 0 0;">${escapeHtml(payload.fullName)} · ${escapeHtml(
            payload.visitType
          )} · ${escapeHtml(payload.preferredDay)}</p>`;
          out.style.display = "block";
        }
      });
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
        "Dr. Mike Jin replaced an older protruding crown and balanced four malaligned upper front teeth using minimally prepared crowns on #8–#9 and ceramic veneers on #7 and #10.",
      hasBridgeToggle: false
    },
    case2: {
      before: "media/case2-before.jpg",
      after: "media/case2-after.jpg",
      title: "Youth Front-Tooth Replacement (3D-Printed Maryland Bridge)",
      caption:
        "To restore a front tooth lost in a skateboarding accident without grinding healthy adjacent teeth, Dr. Jin fabricated a custom 3D-printed Maryland bridge preserving space for a future implant.",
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
        beforeImg.src = data.before;
        afterImg.src = data.after;
        if (titleEl) titleEl.textContent = data.title;
        if (capEl) capEl.textContent = data.caption;
        caseBtns.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-ba-case") === key));
        if (bridgeBtn) {
          bridgeBtn.style.display = data.hasBridgeToggle ? "inline-flex" : "none";
          bridgeBtn.textContent = "Inspect 3D-Printed Bridge";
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
        });
      }
      selectCase("case1");
    });
  }

  const KID_MILESTONES = [
    {
      title: "1. Front Giggle — Living-Room Welcome",
      story: "Kids start in our cozy sage living room with pink children's chairs and natural daylight — zero harsh buzzers."
    },
    {
      title: "2. Sparkle Canine — Tell, Show & Do",
      story: "Curious little hands touch the tiny tooth mirror and 'Mr. Thirsty' straw before anything starts."
    },
    {
      title: "3. Crunchy Molar — Parents Always Welcome",
      story: "Moms and dads stay right beside the chair so children feel safe and proud."
    },
    {
      title: "4. Sunny Smile — Calm Laughing Air",
      story: "Gentle nitrous oxide helps nervous kids relax comfortably without feeling rushed."
    },
    {
      title: "5. Super Star — Protective Cavity Shields",
      story: "Painless sealants & fluoride keep growing teeth strong — covered in our $299/yr Child Plan!"
    }
  ];

  function drawBraveCertificate(childName) {
    const name = (childName || "").trim() || "Brave Explorer";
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
    ctx.fillText("For shining all five smiles ahead of your calm visit with Dr. Mike Jin, DMD.", 600, 555);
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
    const certInput = root.querySelector("#kid-cert-name");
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
        const url = drawBraveCertificate(certInput ? certInput.value : "");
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
        update(0);
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Oak Hill Smiles Calculator & 42-Network Insurance Search
     ------------------------------------------------------------------------ */
  function initMembershipAndInsurance() {
    const calc = document.getElementById("membership-calc");
    if (calc) {
      const state = { adult: 2, child: 2, perio: 0 };
      const PRICES = { adult: 399, child: 299, perio: 299 };
      const EST_RETAIL = { adult: 620, child: 495, perio: 640 };
      const totalEl = calc.querySelector("[data-calc-total]");
      const saveEl = calc.querySelector("[data-calc-savings]");

      const update = () => {
        const total = state.adult * PRICES.adult + state.child * PRICES.child + state.perio * PRICES.perio;
        const retail = state.adult * EST_RETAIL.adult + state.child * EST_RETAIL.child + state.perio * EST_RETAIL.perio;
        Object.keys(state).forEach((k) => {
          const n = calc.querySelector(`[data-count="${k}"]`);
          if (n) n.textContent = state[k];
        });
        if (totalEl) totalEl.textContent = `$${total.toLocaleString()}/yr`;
        if (saveEl) saveEl.textContent = `~$${Math.max(0, retail - total).toLocaleString()}/yr`;
      };

      calc.querySelectorAll("[data-step]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const p = btn.getAttribute("data-plan");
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
      const PLANS = [
        { name: "Medicare Advantage (Many Plans)", priority: true },
        { name: "VA Community Care Network (VACCN)", priority: true },
        { name: "Anthem / BCBS of Georgia", priority: true },
        { name: "Delta / DenteMax", priority: false },
        { name: "Aetna", priority: false },
        { name: "Cigna", priority: false },
        { name: "MetLife", priority: false },
        { name: "Guardian", priority: false },
        { name: "Humana", priority: false },
        { name: "UnitedHealthcare (UHC)", priority: false },
        { name: "United Concordia", priority: false },
        { name: "Ameritas", priority: false },
        { name: "Principal", priority: false },
        { name: "GEHA", priority: false },
        { name: "Connection Dental", priority: false },
        { name: "Always Care / Starmount", priority: false },
        { name: "DNOA / Dearborn National", priority: false },
        { name: "Sun Life Financial", priority: false },
        { name: "Lincoln Financial", priority: false },
        { name: "Kaiser Permanente", priority: false },
        { name: "Capital BlueCross", priority: false },
        { name: "Careington International", priority: false },
        { name: "Altus Dental", priority: false },
        { name: "Best Life and Health", priority: false },
        { name: "Dominion National", priority: false },
        { name: "FCE Benefit Administrators", priority: false },
        { name: "Foundation for Medical Care", priority: false },
        { name: "GeoBlue", priority: false },
        { name: "Luminare Health", priority: false },
        { name: "Med-Pay Inc.", priority: false },
        { name: "Merchants Benefit Admin", priority: false },
        { name: "NRECA", priority: false },
        { name: "NovaNet Inc.", priority: false },
        { name: "Pequot Plus", priority: false },
        { name: "Personify Health", priority: false },
        { name: "Point C", priority: false },
        { name: "Preferred Health Professionals", priority: false },
        { name: "Solstice Benefits", priority: false },
        { name: "TransWestern Insurance", priority: false },
        { name: "TriStar Benefit Admin", priority: false },
        { name: "UMR", priority: false }
      ];

      const render = (q) => {
        const term = (q || "").trim().toLowerCase();
        const hits = term ? PLANS.filter((p) => p.name.toLowerCase().includes(term)) : PLANS;
        list.innerHTML = hits.length
          ? hits
              .map((p) => `<span class="insurer-chip ${p.priority || term ? "is-highlight" : ""}">${p.name}</span>`)
              .join("")
          : '<span class="insurer-chip">No exact match — call 770-251-8767 to verify your PPO plan.</span>';
        if (status) {
          status.textContent = term
            ? `Showing ${hits.length} verified match${hits.length === 1 ? "" : "es"}`
            : `Showing ${PLANS.length} listed networks + Medicare Advantage & VACCN`;
        }
      };

      input.addEventListener("input", (e) => render(e.target.value));
      render("");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initScrollAndMotion();
    initMobileDrawer();
    initServicesGrid();
    initTeamSlider();
    initMultiStepBookingModal();
    initBeforeAfterGallery();
    initKidsInteractive();
    initMembershipAndInsurance();
  });
})();
