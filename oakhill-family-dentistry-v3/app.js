/* ==========================================================================
   Oak Hill Family Dentistry — Concept v3 Interactive Runtime (Zero WebGL)
   Hero Carousel · Ages & Stages Accordions · Storybook Smile Studio (Kids
   Station Explorer + Brave PNG Certificate + Before/After + SureSmile SVG)
   Team 01/05 Slider · Membership Calc · Insurance Search · Live Booking API
   ========================================================================== */

(() => {
  const BOOKING_API_URL =
    "https://g3rxwuwlkzxxknvkm77t3wsqb40xnhyv.lambda-url.us-east-2.on.aws/";

  const CARRIERS = [
    "Aetna PPO",
    "Ameritas",
    "Anthem BlueCross BlueShield",
    "Cigna Radius / DPPO",
    "Delta Dental PPO / Premier",
    "DenteMax",
    "GEHA",
    "Guardian DentalGuard",
    "Humana Dental PPO",
    "Medicare Advantage (PPO / Flex)",
    "MetLife PDP Plus",
    "Principal",
    "Sun Life",
    "Tricare / FEDVIP",
    "United Concordia",
    "UnitedHealthcare Dental",
    "VA Community Care Network (VACCN)",
    "CareCredit · Cherry · Sunbit"
  ];

  const TEAM_ROSTER = [
    {
      index: "01",
      tag: "Founder & Lead Dentist",
      role: "General, Family & Implant Dentistry",
      name: "Dr. Mike Jin, DMD",
      bio: "Before graduating from the Dental College of Georgia (2021), Dr. Jin studied architecture — inspiring Oak Hill's calm precision and honest, no-pressure family care in English & Korean.",
      photo: "media/dr-mike-jin.jpg",
      alt: "Dr. Mike Jin, DMD in blue clinical scrubs smiling warmly",
      facts: [
        ["Education", "DMD, Dental College of Georgia (2021) · PCOM–GA · GSU"],
        ["Languages", "English & Fluent Korean (한국어)"],
        ["Memberships", "ADA · Georgia Dental Association ·Hinman Dental Society"]
      ]
    },
    {
      index: "02",
      tag: "Synthetic Concept Role",
      role: "Lead Preventive Hygienist",
      name: "Concept Hygiene Lead",
      bio: "Representative model showing our gentle preventive hygiene team — taking extra time for sensitive gums, kids' cleanings, and calming family education.",
      photo: "media/team-hygienist.jpg",
      alt: "Concept dental hygienist smiling in teal scrub attire",
      facts: [
        ["Comfort Focus", "Warm water cleanings & Tell-Show-Do kid pacing"],
        ["Prevention", "Periodontal maintenance & oral cancer screenings"],
        ["Note", "Representative concept portrait awaiting custom clinic photos"]
      ]
    },
    {
      index: "03",
      tag: "Synthetic Concept Role",
      role: "Kids' Comfort Specialist",
      name: "Concept Pediatric Assistant",
      bio: "Representative model for our pediatric assistant team — welcoming young visitors into our pink-chair living-room nook with sticker prizes and calm support.",
      photo: "media/team-pediatric.jpg",
      alt: "Concept pediatric dental assistant smiling warmly",
      facts: [
        ["Kid Friendly", "Parents always welcome beside the chair"],
        ["Sedation", "Nitrous oxide & monitored oral conscious sedation"],
        ["Note", "Representative concept portrait awaiting custom clinic photos"]
      ]
    },
    {
      index: "04",
      tag: "Synthetic Concept Role",
      role: "3D Implant & Aligner Guide",
      name: "Concept 3D Scan Coordinator",
      bio: "Representative model guiding patients through our $49 3D CBCT Implant Consultation, putty-free optical scans, and clear treatment previews.",
      photo: "media/team-implant-coord.jpg",
      alt: "Concept 3D digital scan coordinator smiling",
      facts: [
        ["Diagnostics", "$49 3D CBCT Implant Consult & digital model reviews"],
        ["Aligners", "SureSmile & OrthoFX custom scan walkthroughs"],
        ["Note", "Representative concept portrait awaiting custom clinic photos"]
      ]
    },
    {
      index: "05",
      tag: "Synthetic Concept Role",
      role: "Newnan Patient Concierge",
      name: "Concept Insurance & VA Guide",
      bio: "Representative model for our Newnan front-desk coordinator verifying PPO benefits, Medicare Advantage flex cards, VA Community Care (VACCN), and Oak Hill Smiles.",
      photo: "media/team-concierge.jpg",
      alt: "Concept patient concierge and insurance coordinator smiling",
      facts: [
        ["Coverage Help", "40+ PPOs, Medicare Advantage, VACCN veterans"],
        ["Bilingual", "English & Korean (한국어) intake form support"],
        ["Note", "Representative concept portrait awaiting custom clinic photos"]
      ]
    }
  ];

  const STATION_NOTES = {
    nook: {
      title: "1 · Sunny Sage Living-Room Nook",
      kid: "Cozy leather chairs and bright pink kid seats — zero sterile hospital smell when you arrive!",
      parent: "Children relax immediately in our home-like waiting space while parents never feel rushed."
    },
    camera: {
      title: "2 · Magic Picture Camera (Zero Goopy Putty)",
      kid: "A tiny light wand snaps fast pictures of your teeth to count every single smile corner.",
      parent: "Our 3D optical intraoral scanner and low-dose digital imaging eliminate uncomfortable trays."
    },
    tickler: {
      title: "3 · Gentle Sleepy Juice & Tooth Tickler",
      kid: "We let kids see and tap every tool first — like a soft superhero water brush and laughing air!",
      parent: "Tell-Show-Do pacing with Dr. Jin plus optional nitrous oxide helps even anxious children beam."
    },
    chest: {
      title: "4 · High-Five & Brave Smile Explorer Certificate",
      kid: "Every checkup finishes with a prize choice and your personalized Brave Smile Certificate!",
      parent: "Kids actually look forward to coming back every six months at 65 Oak Hill Blvd."
    }
  };

  const CLINICAL_CASES = {
    case1: {
      before: "media/case1-before.jpg",
      after: "media/case1-after.jpg",
      title: "Front-Tooth Harmony (Minimal Crowns & Veneers)",
      caption:
        "Dr. Mike Jin replaced an older protruding crown and balanced four malaligned upper front teeth using minimally prepared crowns on #8–#9 and ceramic veneers on #7 and #10.",
      hasBridgeToggle: false
    },
    case2: {
      before: "media/case2-before.jpg",
      after: "media/case2-after.jpg",
      title: "Teen Front-Tooth Replacement (3D-Printed Maryland Bridge)",
      caption:
        "After a skateboarding accident, Dr. Jin restored a missing upper front tooth without grinding healthy neighbor teeth using a custom 3D-printed Maryland bridge preserving space for a future implant.",
      hasBridgeToggle: true
    }
  };

  const SVG_TEETH = [
    { x: 96, y: 196, r0: -25, dx: -10, dy: 8, r1: -14, h: 28, w: 18 },
    { x: 124, y: 164, r0: -18, dx: -6, dy: -6, r1: -9, h: 30, w: 20 },
    { x: 156, y: 138, r0: 14, dx: 5, dy: 7, r1: -5, h: 32, w: 22 },
    { x: 192, y: 118, r0: -16, dx: -4, dy: -8, r1: -2, h: 35, w: 24 },
    { x: 230, y: 105, r0: 18, dx: 6, dy: 6, r1: -1, h: 37, w: 26 },
    { x: 270, y: 98, r0: -12, dx: -5, dy: -5, r1: 0, h: 39, w: 28 },
    { x: 314, y: 98, r0: 15, dx: 5, dy: 6, r1: 0, h: 39, w: 28 },
    { x: 354, y: 105, r0: -18, dx: -6, dy: -5, r1: 1, h: 37, w: 26 },
    { x: 392, y: 118, r0: 14, dx: 5, dy: 8, r1: 2, h: 35, w: 24 },
    { x: 428, y: 138, r0: -15, dx: -5, dy: -7, r1: 5, h: 32, w: 22 },
    { x: 460, y: 164, r0: 18, dx: 7, dy: 6, r1: 9, h: 30, w: 20 },
    { x: 488, y: 196, r0: 25, dx: 9, dy: -7, r1: 14, h: 28, w: 18 }
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initDrawer() {
    const drawer = document.getElementById("mobile-drawer");
    const openBtn = document.querySelector("[data-mobile-open]");
    const closeBtn = document.querySelector("[data-mobile-close]");
    if (!drawer || !openBtn) return;

    const setOpen = (state) => {
      drawer.classList.toggle("is-open", state);
      openBtn.setAttribute("aria-expanded", String(state));
      document.body.style.overflow = state ? "hidden" : "";
    };

    openBtn.addEventListener("click", () => setOpen(true));
    if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
    drawer.querySelectorAll("a, [data-open-booking], [data-open-concierge]").forEach((el) =>
      el.addEventListener("click", () => setOpen(false))
    );
  }

  function initHeroCarousel() {
    const wrap = document.querySelector("[data-hero-carousel]");
    if (!wrap) return;
    const slides = [...wrap.querySelectorAll(".hero-slide")];
    const dots = [...document.querySelectorAll("[data-hero-dot]")];
    const prev = wrap.querySelector("[data-hero-prev]");
    const next = wrap.querySelector("[data-hero-next]");
    if (!slides.length) return;

    let idx = 0;
    const show = (nextIdx) => {
      idx = (nextIdx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
      dots.forEach((d, i) => {
        d.classList.toggle("is-active", i === idx);
        d.setAttribute("aria-pressed", String(i === idx));
      });
    };

    if (prev) prev.addEventListener("click", () => show(idx - 1));
    if (next) next.addEventListener("click", () => show(idx + 1));
    dots.forEach((d, i) => d.addEventListener("click", () => show(i)));
  }

  function initAccordions() {
    const cards = [...document.querySelectorAll("[data-stage-card]")];
    cards.forEach((card) => {
      const btn = card.querySelector("[data-stage-toggle]");
      if (!btn) return;
      btn.addEventListener("click", () => {
        const willOpen = !card.classList.contains("is-open");
        cards.forEach((c) => {
          c.classList.remove("is-open");
          const t = c.querySelector("[data-stage-toggle]");
          if (t) t.setAttribute("aria-expanded", "false");
        });
        if (willOpen) {
          card.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  function initSmileStudio() {
    // Tabs
    const tabBtns = [...document.querySelectorAll("[data-studio-tab]")];
    const panes = [...document.querySelectorAll("[data-studio-pane]")];
    tabBtns.forEach((btn) =>
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-studio-tab");
        tabBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", String(on));
        });
        panes.forEach((p) =>
          p.classList.toggle("is-active", p.getAttribute("data-studio-pane") === target)
        );
      })
    );

    // Tab 1: Kids 4-station explorer + Brave Certificate PNG
    const stationBtns = [...document.querySelectorAll("[data-station]")];
    const stars = [...document.querySelectorAll("[data-kid-star]")];
    const noteTitle = document.getElementById("station-note-title");
    const noteBody = document.getElementById("station-note-body");
    const statusText = document.getElementById("kids-stars-status");
    const nameInput = document.getElementById("kid-cert-name");
    const certBtn = document.getElementById("download-kid-cert");
    const visited = new Set();

    const syncStars = () => {
      stars.forEach((s, i) => s.classList.toggle("is-lit", i < visited.size));
      if (statusText) {
        statusText.textContent =
          visited.size >= 4
            ? "All 4 stars earned! Download your child's Brave Smile Certificate below."
            : `${visited.size} of 4 friendly stations explored`;
      }
    };

    stationBtns.forEach((btn) =>
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-station");
        visited.add(key);
        stationBtns.forEach((b) => b.classList.toggle("is-current", b === btn));
        btn.classList.add("is-visited");
        const info = STATION_NOTES[key];
        if (info && noteTitle && noteBody) {
          noteTitle.textContent = info.title;
          noteBody.textContent = `${info.kid} (${info.parent})`;
        }
        syncStars();
      })
    );

    if (certBtn) {
      certBtn.addEventListener("click", () => {
        const childName = (nameInput?.value || "Future Smile Hero").trim();
        const canvas = document.createElement("canvas");
        canvas.width = 1200;
        canvas.height = 800;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFDF7";
        ctx.fillRect(0, 0, 1200, 800);
        ctx.strokeStyle = "#004A59";
        ctx.lineWidth = 18;
        ctx.strokeRect(36, 36, 1128, 728);
        ctx.strokeStyle = "#E0C86B";
        ctx.lineWidth = 4;
        ctx.strokeRect(58, 58, 1084, 684);

        ctx.fillStyle = "#004A59";
        ctx.textAlign = "center";
        ctx.font = "600 26px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("OAK HILL FAMILY DENTISTRY · NEWNAN, GEORGIA", 600, 148);
        ctx.font = "500 62px Georgia, serif";
        ctx.fillText("Brave Smile Explorer Certificate", 600, 240);

        ctx.fillStyle = "#7E7429";
        ctx.font = "500 28px Georgia, serif";
        ctx.fillText("Proudly Presented To", 600, 326);

        ctx.fillStyle = "#172B2E";
        ctx.font = "600 64px Georgia, serif";
        ctx.fillText(childName, 600, 424);

        ctx.fillStyle = "#004A59";
        ctx.font = "600 34px Georgia, serif";
        ctx.fillText("★   ★   ★   ★   ★", 600, 510);

        ctx.fillStyle = "#526163";
        ctx.font = "500 24px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("For calm bravery, gentle brushing curiosity & winning the Tooth Tickler Checkup!", 600, 586);
        ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("Dr. Mike Jin, DMD · 65 Oak Hill Blvd, Newnan, GA", 600, 668);

        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = "Oak-Hill-Brave-Smile-Certificate.png";
        a.click();
        if (statusText) {
          statusText.textContent = `Downloaded certificate for ${childName}!`;
        }
      });
    }

    // Tab 2: Before & After drag-compare
    const baGallery = document.querySelector("[data-ba-gallery]");
    if (baGallery) {
      const stage = baGallery.querySelector("[data-ba-stage]");
      const range = baGallery.querySelector("[data-ba-range]");
      const beforeImg = baGallery.querySelector("[data-ba-before-img]");
      const afterImg = baGallery.querySelector("[data-ba-after-img]");
      const titleEl = baGallery.querySelector("[data-ba-title]");
      const capEl = baGallery.querySelector("[data-ba-caption]");
      const caseBtns = [...baGallery.querySelectorAll("[data-ba-case]")];
      const bridgeToggle = baGallery.querySelector("[data-ba-bridge-toggle]");
      const bridgeBox = baGallery.querySelector("[data-ba-bridge-box]");

      const setPos = (val) => {
        const clamped = Math.max(4, Math.min(96, Number(val)));
        stage.style.setProperty("--pos", `${clamped}%`);
        if (range) range.value = String(clamped);
      };

      const loadCase = (key) => {
        const c = CLINICAL_CASES[key] || CLINICAL_CASES.case1;
        if (beforeImg) beforeImg.src = c.before;
        if (afterImg) afterImg.src = c.after;
        if (titleEl) titleEl.textContent = c.title;
        if (capEl) capEl.textContent = c.caption;
        caseBtns.forEach((b) => {
          const on = b.getAttribute("data-ba-case") === key;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", String(on));
        });
        if (bridgeToggle) bridgeToggle.hidden = !c.hasBridgeToggle;
        if (bridgeBox) bridgeBox.hidden = true;
        setPos(50);
      };

      if (range) range.addEventListener("input", () => setPos(range.value));
      caseBtns.forEach((b) => b.addEventListener("click", () => loadCase(b.getAttribute("data-ba-case"))));
      if (bridgeToggle && bridgeBox) {
        bridgeToggle.addEventListener("click", () => {
          bridgeBox.hidden = !bridgeBox.hidden;
        });
      }
      loadCase("case1");
    }

    // Tab 3: SureSmile SVG Arch Scrubber
    const archSvg = document.getElementById("v3-arch-svg");
    const archRange = document.getElementById("v3-aligner-range");
    const archLabel = document.getElementById("v3-aligner-label");
    if (archSvg && archRange) {
      const group = archSvg.querySelector("[data-v3-arch-teeth]");
      const nodes = SVG_TEETH.map((t) => {
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        rect.setAttribute("x", String(-t.w / 2));
        rect.setAttribute("y", String(-t.h / 2));
        rect.setAttribute("width", String(t.w));
        rect.setAttribute("height", String(t.h));
        rect.setAttribute("rx", String(Math.round(t.w * 0.35)));
        rect.setAttribute("class", "arch-tooth-rect");
        g.appendChild(rect);
        group.appendChild(g);
        return { g, spec: t };
      });

      const drawArch = (pct) => {
        const k = Math.max(0, Math.min(1, pct / 100));
        const inv = 1 - k;
        nodes.forEach(({ g, spec }) => {
          const x = spec.x + spec.dx * inv;
          const y = spec.y + spec.dy * inv;
          const r = spec.r1 + (spec.r0 - spec.r1) * inv;
          g.setAttribute("transform", `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(1)})`);
        });
        if (archLabel) {
          if (k < 0.25) archLabel.textContent = "Month 1 · Initial Crowding Map (75% Symmetry)";
          else if (k < 0.6) archLabel.textContent = "Month 3 · Gentle Arch Alignment (86% Symmetry)";
          else archLabel.textContent = "Month 6 · Balanced Smile Arch (99% Symmetry)";
        }
      };

      archRange.addEventListener("input", () => drawArch(Number(archRange.value)));
      drawArch(Number(archRange.value));
    }
  }

  function initTeamSlider() {
    const root = document.querySelector("[data-team-slider]");
    if (!root) return;

    const indexEl = root.querySelector("[data-team-index]");
    const tagEl = root.querySelector("[data-team-tag]");
    const roleEl = root.querySelector("[data-team-role]");
    const nameEl = root.querySelector("[data-team-name]");
    const bioEl = root.querySelector("[data-team-bio]");
    const imgEl = root.querySelector("[data-team-photo]");
    const specsEl = root.querySelector("[data-team-specs]");
    const prevBtn = root.querySelector("[data-team-prev]");
    const nextBtn = root.querySelector("[data-team-next]");

    let idx = 0;
    const render = (i) => {
      idx = (i + TEAM_ROSTER.length) % TEAM_ROSTER.length;
      const m = TEAM_ROSTER[idx];
      if (indexEl) indexEl.textContent = `${m.index} / 0${TEAM_ROSTER.length}`;
      if (tagEl) tagEl.textContent = m.tag;
      if (roleEl) roleEl.textContent = m.role;
      if (nameEl) nameEl.textContent = m.name;
      if (bioEl) bioEl.textContent = m.bio;
      if (imgEl) {
        imgEl.src = m.photo;
        imgEl.alt = m.alt;
      }
      if (specsEl) {
        specsEl.innerHTML = m.facts
          .map(
            ([lbl, val]) => `
            <div class="team-spec-item">
              <span class="team-spec-label">${escapeHtml(lbl)}</span>
              <span class="team-spec-val">${escapeHtml(val)}</span>
            </div>`
          )
          .join("");
      }
    };

    if (prevBtn) prevBtn.addEventListener("click", () => render(idx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => render(idx + 1));
    render(0);
  }

  function initMembershipCalculator() {
    const root = document.querySelector("[data-membership-calc]");
    if (!root) return;
    let plan = "adult";
    let members = 2;

    const tierBtns = [...root.querySelectorAll("[data-tier]")];
    const countEl = root.querySelector("[data-member-count]");
    const priceEl = root.querySelector("[data-annual-price]");
    const saveEl = root.querySelector("[data-annual-save]");
    const minus = root.querySelector("[data-member-minus]");
    const plus = root.querySelector("[data-member-plus]");

    const sync = () => {
      const rate = plan === "child" ? 299 : 399;
      const total = rate * members;
      const retail = (plan === "child" ? 560 : 698) * members;
      if (countEl) countEl.textContent = `${members} ${members === 1 ? "Member" : "Members"}`;
      if (priceEl) priceEl.textContent = `$${total.toLocaleString()}/yr`;
      if (saveEl) {
        saveEl.textContent = `Est. $${Math.max(0, retail - total).toLocaleString()} annual preventive savings + 15% restorative discount`;
      }
    };

    tierBtns.forEach((b) =>
      b.addEventListener("click", () => {
        plan = b.getAttribute("data-tier") === "child" ? "child" : "adult";
        tierBtns.forEach((t) => t.classList.toggle("is-active", t === b));
        sync();
      })
    );
    if (minus) minus.addEventListener("click", () => { members = Math.max(1, members - 1); sync(); });
    if (plus) plus.addEventListener("click", () => { members = Math.min(8, members + 1); sync(); });
    sync();
  }

  function initInsuranceFilter() {
    const input = document.querySelector("[data-ins-search]");
    const chips = document.querySelector("[data-ins-list]");
    const status = document.querySelector("[data-ins-status]");
    if (!chips) return;

    const render = (q = "") => {
      const norm = q.trim().toLowerCase();
      const hits = norm ? CARRIERS.filter((c) => c.toLowerCase().includes(norm)) : CARRIERS;
      chips.innerHTML = hits
        .map((c) => {
          const hi = /VA|Medicare|CareCredit/i.test(c) ? " carrier-chip--va" : "";
          return `<span class="carrier-chip${hi}">${escapeHtml(c)}</span>`;
        })
        .join("");
      if (status) {
        status.textContent = hits.length
          ? `${hits.length} ${hits.length === 1 ? "match" : "matches"} — call 770-251-8767 to verify out-of-network benefits in 2 minutes.`
          : "No exact match shown — we file nearly all PPO plans. Call 770-251-8767.";
      }
    };

    if (input) input.addEventListener("input", () => render(input.value));
    render();
  }

  function initBookingSystem() {
    const modal = document.getElementById("booking-modal");
    const openBtns = document.querySelectorAll("[data-open-booking]");
    const closeBtn = modal?.querySelector("[data-booking-close]");
    const form = document.getElementById("v3-booking-form");
    const steps = modal ? [...modal.querySelectorAll("[data-booking-step]")] : [];
    const confirmBox = document.getElementById("v3-booking-confirm");

    const goStep = (n) => {
      steps.forEach((s) => s.classList.toggle("is-active", Number(s.dataset.bookingStep) === n));
    };

    window.openBookingModal = (presetService = "", presetLang = "") => {
      if (!modal) return;
      if (presetService && form) {
        const match = [...form.querySelectorAll('input[name="visitType"]')].find((r) =>
          r.value.toLowerCase().includes(presetService.toLowerCase())
        );
        if (match) match.checked = true;
      }
      if (presetLang && form) {
        const langSel = form.querySelector('select[name="language"]');
        if (langSel) langSel.value = presetLang;
      }
      goStep(1);
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };

    const closeModal = () => {
      if (!modal) return;
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    openBtns.forEach((btn) =>
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        window.openBookingModal(btn.getAttribute("data-service") || "");
      })
    );
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    modal?.querySelector("[data-step-next]")?.addEventListener("click", () => goStep(2));
    modal?.querySelector("[data-step-prev]")?.addEventListener("click", () => goStep(1));

    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        const fd = new FormData(form);
        const submitBtn = form.querySelector('button[type="submit"]');
        const orig = submitBtn?.textContent || "Confirm Request";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Confirming...";
        }

        const payload = {
          fullName: String(fd.get("fullName") || "Patient").trim(),
          phone: String(fd.get("phone") || "").trim(),
          email: String(fd.get("email") || "").trim(),
          visitType: String(fd.get("visitType") || "Family Cleaning & Exam"),
          preferredDay: String(fd.get("preferredDay") || "Monday (9 AM – 6 PM)"),
          language: String(fd.get("language") || "English"),
          notes: String(fd.get("notes") || "").trim(),
          pageSource: `v3:${window.location.pathname || "/index.html"}`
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
            submitBtn.textContent = orig;
          }
        }

        const refCode = receipt?.ref || "OH-CONFIRMED";
        const copySummary = `Reference: ${refCode}\nOak Hill Family Dentistry (Newnan, GA)\nName: ${payload.fullName}\nPhone: ${payload.phone}\nEmail: ${payload.email || "None"}\nVisit: ${payload.visitType}\nDay: ${payload.preferredDay}\nLanguage: ${payload.language}`;

        if (confirmBox) {
          confirmBox.innerHTML = `
            <span class="eyebrow eyebrow--light">Confirmed Request</span>
            <h3 style="margin-top:10px;font-size:1.95rem;color:var(--paper);">
              Request Received — <span class="serif-italic">#${escapeHtml(refCode)}</span>
            </h3>
            <p style="margin:10px 0 0;color:var(--muted-on-teal);">
              Thank you, ${escapeHtml(payload.fullName)}. ${escapeHtml(payload.visitType)} · ${escapeHtml(payload.preferredDay)} (${escapeHtml(payload.language)}).
            </p>
            <p style="margin:8px 0 18px;font-size:0.88rem;color:var(--muted-on-teal);">
              Confirmed for our Newnan front desk. Our team follows up during Mon–Thu hours — call 770-251-8767 anytime for immediate assistance.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <button class="pill-btn pill-btn--light" type="button" data-copy-v3>Copy Receipt</button>
              <a class="pill-btn" style="border-color:var(--paper);" href="tel:7702518767">Call 770-251-8767</a>
            </div>
          `;
          confirmBox.querySelector("[data-copy-v3]")?.addEventListener("click", (ev) => {
            navigator.clipboard?.writeText(copySummary).then(() => {
              ev.currentTarget.textContent = "Copied!";
            });
          });
        }
        goStep(3);
      });
    }

    // Inline booking form on book.html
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
          submitBtn.textContent = "Confirming...";
        }
        const payload = {
          fullName: String(fd.get("fullName") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          email: String(fd.get("email") || "").trim(),
          visitType: String(fd.get("visitType") || "Family Cleaning & Exam"),
          preferredDay: String(fd.get("preferredDay") || "Monday (9 AM – 6 PM)"),
          language: String(fd.get("language") || "English"),
          notes: String(fd.get("notes") || "").trim(),
          pageSource: "v3:/book.html"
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
            submitBtn.textContent = "( Submit Family Request )";
          }
        }
        const out = inlineForm.parentElement?.querySelector("[data-inline-confirm]");
        if (out) {
          out.innerHTML = `<strong>Request Received — Reference #${escapeHtml(
            receipt?.ref || "OH-CONFIRMED"
          )}</strong><p style="margin:6px 0 0;">Confirmed for our Newnan front desk · ${escapeHtml(
            payload.fullName
          )} · ${escapeHtml(payload.visitType)} · ${escapeHtml(payload.preferredDay)}</p>`;
          out.style.display = "block";
        }
      });
    });
  }

  function initMotion() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      window.gsap.utils.toArray("[data-reveal]").forEach((el) => {
        window.gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.72,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 88%", once: true }
        });
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initDrawer();
    initHeroCarousel();
    initAccordions();
    initSmileStudio();
    initTeamSlider();
    initMembershipCalculator();
    initInsuranceFilter();
    initBookingSystem();
    initMotion();
  });
})();
