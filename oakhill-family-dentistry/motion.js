/* ==========================================================================
   Oak Hill Family Dentistry — Luxury Motion, Kid Storybook & Interactive Tools
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Header Scroll State + Lenis + Kulik Champagne Circle Expansion
     ------------------------------------------------------------------------ */
  function initScrollAndMotion() {
    const header = document.querySelector(".site-header");
    const dock = document.querySelector(".quick-dock");
    const footer = document.querySelector(".site-footer");
    if (header || dock) {
      const onScroll = () => {
        if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
        if (dock) {
          const footerVisible = footer
            ? footer.getBoundingClientRect().top < window.innerHeight - 16
            : false;
          const visible = window.scrollY > 380 && !footerVisible;
          dock.classList.toggle("is-visible", visible);
          dock.inert = !visible;
          dock.setAttribute("aria-hidden", String(!visible));
        }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    if (prefersReduced) return;
    const start = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      loadMotionEnhancements();
    };
    if (document.readyState === "complete") setTimeout(start, 700);
    else window.addEventListener("load", () => setTimeout(start, 700), { once: true });
  }

  function optionalScript(src) {
    return new Promise(resolve => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.append(script);
      setTimeout(() => resolve(false), 8000);
    });
  }

  async function loadMotionEnhancements() {
    const gsap = await optionalScript("https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js");
    if (!gsap) return;
    const trigger = await optionalScript("https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/ScrollTrigger.min.js");
    if (!trigger) return;
    if (window.matchMedia("(pointer: fine) and (min-width: 1025px)").matches) {
      await optionalScript("https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js");
    }
    enhanceMotion();
    initCurtainNavigation();
  }

  function enhanceMotion() {
    let lenis = null;
    if (window.Lenis) {
      lenis = new window.Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });
      if (window.gsap && window.ScrollTrigger) {
        lenis.on("scroll", window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => lenis.raf(time * 1000));
        window.gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) {
          lenis.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    }

    if (window.gsap && window.ScrollTrigger) {
      const { gsap, ScrollTrigger } = window;
      gsap.registerPlugin(ScrollTrigger);

      // Kulik expanding champagne circle transition
      const circleBg = document.querySelector(".circle-expand-bg");
      if (circleBg) {
        gsap.fromTo(
          circleBg,
          { scale: 0.7 },
          {
            scale: 12,
            ease: "none",
            scrollTrigger: {
              trigger: ".circle-interlude",
              start: "top 85%",
              end: "bottom 20%",
              scrub: 0.6
            }
          }
        );
      }

      // Gentle entrance motion (never fades text to unreadable levels)
      gsap.utils.toArray("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 18,
          duration: 0.65,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 95%",
            once: true
          }
        });
      });

      // Scroll-along Oakley the Smiling Tooth companion in Kids section
      const oakley = document.getElementById("oakley-buddy");
      const kidsTrail = document.getElementById("kids-adventure");
      if (oakley && kidsTrail) {
        gsap.to(oakley, {
          x: () => Math.max(0, kidsTrail.clientWidth - 130),
          y: -10,
          rotation: 8,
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
     2. 3-Ribbon Champagne & Slate Page Transitions
     ------------------------------------------------------------------------ */
  function initCurtainNavigation() {
    const curtain = document.getElementById("page-curtain");
    if (!curtain || prefersReduced || !window.gsap) return;

    const ribbons = curtain.querySelectorAll(".curtain-ribbon");
    const mark = curtain.querySelector(".curtain-mark");

    document.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("tel:") || href.startsWith("mailto:")) return;
      if (link.target === "_blank" || href.startsWith("http")) return;

      link.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        curtain.classList.add("is-active");
        const tl = window.gsap.timeline({
          onComplete: () => {
            window.location.href = href;
          }
        });
        tl.to(ribbons, {
          y: "0%",
          duration: 0.38,
          stagger: 0.06,
          ease: "power3.inOut"
        }).to(mark, { opacity: 1, duration: 0.14 }, "-=0.12");
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer & Booking Modal Drawer
     ------------------------------------------------------------------------ */
  function initDrawersAndModals() {
    const menuBtn = document.querySelector("[data-mobile-open]");
    const mobileNav = document.getElementById("mobile-nav");
    const mobileClose = document.querySelector("[data-mobile-close]");
    const modal = document.getElementById("booking-modal");
    const modalClose = document.getElementById("modal-close");
    let modalOpener = null, menuOpener = null;
    const isOpen = (root) => root && root.classList.contains("is-open");
    const setOpen = (root, open) => {
      if (!root) return;
      root.classList.toggle("is-open", open);
      root.inert = !open;
      root.setAttribute("aria-hidden", String(!open));
      const blocking = Boolean(isOpen(modal) || isOpen(mobileNav));
      document.body.style.overflow = blocking ? "hidden" : "";
      document.querySelectorAll("header.site-header, main, footer.site-footer, .preview-note, .skip-link").forEach(el => { el.inert = blocking; });
    };
    const focusables = root => [...root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(el => !el.closest("[inert]") && el.getClientRects().length);
    const restore = (element, fallback) => {
      const target = element?.isConnected && !element.closest("[inert]") && element.getClientRects().length ? element : fallback;
      target?.focus({preventScroll:true});
    };
    const closeMenu = (restoreFocus=true) => {
      if (!mobileNav || !isOpen(mobileNav)) return;
      setOpen(mobileNav,false);
      menuBtn?.setAttribute("aria-expanded","false");
      if (restoreFocus) restore(menuOpener,menuBtn);
    };
    if (menuBtn && mobileNav) {
      setOpen(mobileNav,false);
      menuBtn.addEventListener("click", e => {
        e.preventDefault(); menuOpener=document.activeElement; setOpen(mobileNav,true);
        menuBtn.setAttribute("aria-expanded","true"); (mobileClose || focusables(mobileNav)[0])?.focus();
      });
      mobileClose?.addEventListener("click",()=>closeMenu());
      mobileNav.addEventListener("click",e=>{if(e.target===mobileNav || e.target.closest("a")) closeMenu(false);});
    }
    if (modal) {
      setOpen(modal,false);
      window.openBookingDrawer = (servicePreset,languagePreset) => {
        modalOpener=document.activeElement;
        closeMenu(false);
        const radios=[...modal.querySelectorAll('input[name="visitType"]')];
        const requested=radios.find(r=>r.value===servicePreset) || radios[0];
        if(requested) requested.checked=true;
        const lang=modal.querySelector('select[name="language"]'); if(lang && languagePreset) lang.value=languagePreset;
        setOpen(modal,true);
        modal.querySelector('[data-booking-form]')?.dispatchEvent(new Event('oak:booking-open'));
        (modal.querySelector('input[name="visitType"]:checked') || focusables(modal)[0])?.focus();
      };
      function closeModal() {
        if(!isOpen(modal)) return;
        setOpen(modal,false);
        restore(modalOpener,document.querySelector('[data-open-booking]'));
      }
      document.querySelectorAll("[data-open-booking]").forEach(btn=>btn.addEventListener("click",e=>{
        e.preventDefault();
        window.openBookingDrawer(btn.getAttribute("data-service") || "",btn.getAttribute("data-lang") || "");
      }));
      modalClose?.addEventListener("click",closeModal);
      modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
      document.addEventListener("keydown",e=>{
        if(e.key==="Escape" && isOpen(modal)){e.preventDefault();closeModal();}
        else if(e.key==="Escape" && isOpen(mobileNav)){e.preventDefault();closeMenu();}
      });
    } else {
      document.addEventListener("keydown",e=>{if(e.key==="Escape" && isOpen(mobileNav)){e.preventDefault();closeMenu();}});
    }
    document.addEventListener("keydown",e=>{
      if(e.key!=="Tab")return;
      const root=isOpen(modal)?modal:isOpen(mobileNav)?mobileNav:null;
      if(!root)return;
      const f=focusables(root); if(!f.length)return;
      const first=f[0],last=f[f.length-1];
      if(e.shiftKey && (document.activeElement===first || !root.contains(document.activeElement))){e.preventDefault();last.focus();}
      else if(!e.shiftKey && (document.activeElement===last || !root.contains(document.activeElement))){e.preventDefault();first.focus();}
    });
  }

  /* ------------------------------------------------------------------------
     4. Kid-Captivating "Shine the 5 Little Smiles" Interactive Storybook
     ------------------------------------------------------------------------ */

  const KID_MILESTONES = [
    {
      title: "1. Front Giggle — Living-Room Welcome",
      story:
        "Before an appointment, you might spend a little time in the waiting area. Talk to your grown-up about anything you are curious or worried about."
    },
    {
      title: "2. Sparkle Canine — Tell, Show & Do",
      story:
        "We let curious little hands touch the tiny tooth mirror and 'Mr. Thirsty' straw first, explaining every step in cheerful, gentle words."
    },
    {
      title: "3. Crunchy Molar — Family Support",
      story:
        "Your grown-up can ask our team how they can support you during your visit."
    },
    {
      title: "4. Sunny Smile — Calm Laughing Air",
      story:
        "If a child feels nervous, tell the team. For eligible patients, the dentist can explain comfort options, including nitrous oxide."
    },
    {
      title: "5. Super Star — Protective Cavity Shields",
      story:
        "The dentist may discuss sealants and fluoride to help protect teeth against cavities. Ask which preventive care is right for you."
    }
  ];

  function drawBraveCertificate(childName) {
    const name = (childName || "").trim().slice(0, 32) || "Brave Explorer";
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 850;
    const ctx = c.getContext("2d");

    // Warm ivory luxury background
    ctx.fillStyle = "#FAF8F4";
    ctx.fillRect(0, 0, 1200, 850);

    // Double architectural borders
    ctx.strokeStyle = "#263B3D";
    ctx.lineWidth = 10;
    ctx.strokeRect(32, 32, 1136, 786);
    ctx.strokeStyle = "#D4C4A8";
    ctx.lineWidth = 3;
    ctx.strokeRect(52, 52, 1096, 746);

    // Crest arch emblem at top center
    ctx.fillStyle = "#263B3D";
    ctx.beginPath();
    ctx.arc(600, 140, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#D4C4A8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(600, 146, 22, Math.PI, 0);
    ctx.lineTo(622, 166);
    ctx.moveTo(578, 146);
    ctx.lineTo(578, 166);
    ctx.stroke();

    // Header text
    ctx.textAlign = "center";
    ctx.fillStyle = "#8A6E4B";
    ctx.font = '500 22px "Jost", sans-serif';
    ctx.fillText("OAK HILL FAMILY DENTISTRY  ·  NEWNAN, GEORGIA", 600, 232);

    ctx.fillStyle = "#263B3D";
    ctx.font = '600 62px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("Brave Smile Explorer", 600, 310);

    ctx.fillStyle = "#4E6062";
    ctx.font = '400 26px "Jost", sans-serif';
    ctx.fillText("This certificate is proudly awarded to", 600, 382);

    // Child's name
    ctx.fillStyle = "#8A6E4B";
    ctx.font = 'italic 600 76px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(name, 600, 474, 900);

    // Underline rule
    ctx.strokeStyle = "#D4C4A8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(310, 498);
    ctx.lineTo(890, 498);
    ctx.stroke();

    ctx.fillStyle = "#263B3D";
    ctx.font = '400 24px "Jost", sans-serif';
    ctx.fillText(
      "For completing five smile challenges with courage and curiosity",
      600,
      560
    );
    ctx.fillText("with Dr. Mike Jin, DMD and the Oak Hill team.", 600, 598);

    // Five golden stars
    ctx.fillStyle = "#D4C4A8";
    ctx.font = "38px serif";
    ctx.fillText("★   ★   ★   ★   ★", 600, 668);

    // Footer line
    ctx.fillStyle = "#4E6062";
    ctx.font = '500 18px "Jost", sans-serif';
    ctx.fillText("65 Oak Hill Blvd, Newnan, GA 30265  ·  770-251-8767  ·  Bring this to your visit!", 600, 745);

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
    const certNameInput = root.querySelector("#kid-cert-name");
    const certGenBtn = root.querySelector("[data-kid-cert-btn]");
    const certPreview = root.querySelector("[data-cert-preview]");

    const shined = new Set();

    function updateProgress(idx) {
      const item = KID_MILESTONES[idx];
      if (item && storyTitle && storyText) {
        storyTitle.textContent = item.title;
        storyText.textContent = item.story;
      }
      if (countBadge) countBadge.textContent = `${shined.size} of 5 challenges completed`;
      const unlocked = shined.size === 5;
      if (celebration) celebration.classList.toggle("is-visible", unlocked);
      if (certBox && unlocked) certBox.classList.add("is-visible");
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-smile-index"));
        shined.add(idx);
        btn.classList.add("is-shined", "is-popping");
        btn.setAttribute("aria-pressed", "true");
        setTimeout(() => btn.classList.remove("is-popping"), 550);
        updateProgress(idx);
      });
    });

    if (certToggle && certBox) {
      certToggle.addEventListener("click", () => {
        certBox.classList.toggle("is-visible");
      });
    }

    if (certGenBtn) {
      certGenBtn.addEventListener("click", () => {
        const dataUrl = drawBraveCertificate(certNameInput ? certNameInput.value : "");
        if (certPreview) {
          certPreview.src = dataUrl;
          certPreview.classList.add("is-visible");
        }
        const a = document.createElement("a");
        a.href = dataUrl;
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
        updateProgress(0);
      });
    }
  }

  /* ------------------------------------------------------------------------
     4B. Clinical Results Before & After Drag-Compare Slider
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
      bridge: "media/case2-bridge.jpg",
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
      const bridgeModalImg = gallery.querySelector("[data-ba-bridge-img]");

      if (!stage || !range || !beforeImg || !afterImg) return;

      let activeKey = "case1";
      let showingBridge = false;

      function setPos(val) {
        stage.style.setProperty("--pos", `${val}%`);
      }

      function selectCase(key) {
        const data = CLINICAL_CASES[key];
        if (!data) return;
        activeKey = key;
        showingBridge = false;
        beforeImg.src = data.before;
        afterImg.src = data.after;
        if (titleEl) titleEl.textContent = data.title;
        if (capEl) capEl.textContent = data.caption;
        caseBtns.forEach((b) =>
          b.classList.toggle("is-active", b.getAttribute("data-ba-case") === key)
        );
        if (bridgeBtn) {
          bridgeBtn.style.display = data.hasBridgeToggle ? "inline-flex" : "none";
          bridgeBtn.textContent = "Inspect 3D-Printed Bridge";
        }
        if (bridgeModalImg) bridgeModalImg.style.display = "none";
        range.value = "50";
        setPos(50);
      }

      range.addEventListener("input", (e) => setPos(e.target.value));
      caseBtns.forEach((b) =>
        b.addEventListener("click", () => selectCase(b.getAttribute("data-ba-case")))
      );

      if (bridgeBtn && bridgeModalImg) {
        bridgeBtn.addEventListener("click", () => {
          showingBridge = !showingBridge;
          bridgeModalImg.style.display = showingBridge ? "block" : "none";
          bridgeBtn.textContent = showingBridge
            ? "Hide 3D Bridge Detail"
            : "Inspect 3D-Printed Bridge";
        });
      }

      selectCase("case1");
    });
  }

  /* ------------------------------------------------------------------------
     5. Interactive 6-Pillar Care Explorer
     ------------------------------------------------------------------------ */
  const CARE_PILLARS = {
    family: {
      eyebrow: "Family & Preventive Care",
      title: "Preventive care for every age.",
      summary:
        "From a child's first checkup to ongoing preventive care, we explain findings and discuss the care that is right for you.",
      items: [
        "Dental Exams & Cleanings",
        "Family Dentistry",
        "Children's Dental Care",
        "Dental Sealants",
        "Oral Cancer Screening",
        "Custom Mouth Guards"
      ],
      preset: "Family Cleaning & Exam"
    },
    emergency: {
      eyebrow: "Emergency & Comfort Care",
      title: "Prompt attention for dental pain or injury.",
      summary:
        "If you have dental pain or a broken tooth, call 770-251-8767 during office hours to discuss availability. Comfort options are evaluated individually.",
      items: [
        "Emergency Dental Care",
        "Root Canal Therapy (Front, Premolar & Molar)",
        "Gentle Tooth Extractions",
        "Nitrous Oxide Sedation",
        "Oral Conscious Sedation"
      ],
      preset: "Emergency / Tooth Pain"
    },
    restorative: {
      eyebrow: "Restorative Craft",
      title: "Thoughtful repair for damaged teeth.",
      summary:
        "Dr. Jin considers your tooth structure, function and comfort when recommending restorative care.",
      items: [
        "Tooth-Colored Fillings",
        "Porcelain Dental Crowns",
        "Conservative Dental Bonding",
        "Custom Bridges"
      ],
      preset: "Restorative / Crown / Filling"
    },
    implants: {
      eyebrow: "Implants & Missing Teeth",
      title: "Explore your tooth replacement options.",
      summary:
        "The $49 implant consultation includes an initial exam and X-rays. Additional imaging and treatment, if needed, are discussed separately.",
      items: [
        "Single Dental Implants ($49 consultation)",
        "Implant-Supported Dentures",
        "All-on-X Full-Arch Solutions",
        "Full & Partial Dentures",
        "Dental Bridges"
      ],
      preset: "$49 Implant Consult"
    },
    cosmetic: {
      eyebrow: "Cosmetic Dentistry",
      title: "Explore a smile that feels like you.",
      summary:
        "Discuss in-office whitening, bonding or veneers. Dr. Jin can help you understand which options may suit your smile, and what results to expect.",
      items: [
        "GLO In-Office Teeth Whitening ($449)",
        "Custom Porcelain Veneers",
        "Conservative Cosmetic Bonding"
      ],
      preset: "$449 GLO Whitening"
    },
    aligners: {
      eyebrow: "Clear Aligners & Braces",
      title: "Digital scanning for orthodontic planning.",
      summary:
        "Explore clear aligners and other orthodontic options. Treatment duration and suitability vary.",
      items: [
        "Clear aligner therapy",
        "OrthoFX Clear Aligners",
        "3D Intraoral Modeling",
        "Traditional Dental Braces"
      ],
      preset: "Clear Aligners / Braces"
    }
  };

  function initCareExplorer() {
    const root = document.getElementById("care-explorer");
    if (!root) return;

    const tabs = root.querySelectorAll("[data-pillar-tab]");
    const eyebrowEl = root.querySelector("[data-ce-eyebrow]");
    const titleEl = root.querySelector("[data-ce-title]");
    const summaryEl = root.querySelector("[data-ce-summary]");
    const tagsEl = root.querySelector("[data-ce-tags]");
    const ctaBtn = root.querySelector("[data-ce-cta]");

    function render(key) {
      const data = CARE_PILLARS[key];
      if (!data) return;
      tabs.forEach((t) => {
        const active = t.getAttribute("data-pillar-tab") === key;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      eyebrowEl.textContent = data.eyebrow;
      titleEl.textContent = data.title;
      summaryEl.textContent = data.summary;
      tagsEl.innerHTML = data.items.map((item) => `<span class="care-list-tag">${item}</span>`).join("");
      if (ctaBtn) ctaBtn.setAttribute("data-service", data.preset);
    }

    tabs.forEach((tab) => tab.addEventListener("click", () => render(tab.getAttribute("data-pillar-tab"))));
    render("family");
  }

  /* ------------------------------------------------------------------------
     6. Oak Hill Smiles Family Calculator & Georgia-First Insurance Search
     ------------------------------------------------------------------------ */
  function initMembershipCalculator() {
    const calc = document.getElementById("membership-calc");
    if (!calc) return;

    const state = { adult: 2, child: 2, perio: 0 };
    const PRICES = { adult: 399, child: 299, perio: 299 };


    const totalEl = calc.querySelector("[data-calc-total]");
    const savingsEl = calc.querySelector("[data-calc-savings]");
    const monthlyEl = calc.querySelector("[data-calc-monthly]");

    function update() {
      const total = state.adult * PRICES.adult + state.child * PRICES.child + state.perio * PRICES.perio;


      const monthly = Math.round(total / 12);

      Object.keys(state).forEach((k) => {
        const countNode = calc.querySelector(`[data-count="${k}"]`);
        if (countNode) countNode.textContent = state[k];
      });

      if (totalEl) totalEl.textContent = `$${total.toLocaleString()}/yr`;
      if (savingsEl) savingsEl.textContent = "Confirm plan benefits";
      if (monthlyEl) monthlyEl.textContent = `Approx. $${monthly}/month equivalent`;
    }

    calc.querySelectorAll("[data-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const plan = btn.getAttribute("data-plan");
        const dir = Number(btn.getAttribute("data-step"));
        state[plan] = Math.max(0, Math.min(8, state[plan] + dir));
        update();
      });
    });

    update();
  }

  const ACCEPTED_INSURERS = [
    { name: "Medicare Advantage (Many Plans)", priority: true },
    { name: "VA Community Care Network (VACCN)", priority: true },
    { name: "Anthem / BCBS of Georgia", priority: true },
    { name: "Delta / DenteMax & Associated Brands", priority: false },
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
    { name: "Always Care (Unum / Starmount)", priority: false },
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
    { name: "Luminare Health (Coresource / Trustmark)", priority: false },
    { name: "Med-Pay Inc.", priority: false },
    { name: "Merchants Benefit Administration", priority: false },
    { name: "NRECA", priority: false },
    { name: "NovaNet Inc.", priority: false },
    { name: "Pequot Plus", priority: false },
    { name: "Personify Health", priority: false },
    { name: "Point C (Mid America Benefits)", priority: false },
    { name: "Preferred Health Professionals", priority: false },
    { name: "Solstice Benefits", priority: false },
    { name: "Starmount", priority: false },
    { name: "TransWestern Insurance Administrators", priority: false },
    { name: "TriStar Benefit Administrators", priority: false },
    { name: "UMR", priority: false }
  ];

  function initInsuranceSearch() {
    const input = document.getElementById("insurer-search");
    const list = document.getElementById("insurer-list");
    const status = document.getElementById("insurer-status");
    if (!input || !list) return;

    function render(query) {
      const q = (query || "").trim().toLowerCase();
      const matches = q
        ? ACCEPTED_INSURERS.filter((item) => item.name.toLowerCase().includes(q))
        : ACCEPTED_INSURERS;

      if (!matches.length) {
        list.innerHTML =
          '<span class="insurer-chip">No exact directory match. Call 770-251-8767 to ask our team about your specific plan.</span>';
      } else {
        list.innerHTML = matches
          .map((m) => `<span class="insurer-chip ${m.priority || q ? "is-highlight" : ""}">${m.name}</span>`)
          .join("");
      }

      if (status) {
        status.textContent = q
          ? `Showing ${matches.length} listed match${matches.length === 1 ? "" : "es"} for "${query.trim()}".`
          : `Showing ${ACCEPTED_INSURERS.length} listed networks and benefit administrators. Listing does not confirm individual coverage.`;
      }
    }

    input.addEventListener("input", (e) => render(e.target.value));
    render("");
  }

  /* ------------------------------------------------------------------------
     7. Kulik FAQ Accordion & Working Appointment Forms
     ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    document.querySelectorAll("[data-faq-trigger]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const expanded = btn.getAttribute("aria-expanded") === "true";
        const targetId = btn.getAttribute("aria-controls");
        const panel = targetId ? document.getElementById(targetId) : null;
        btn.setAttribute("aria-expanded", String(!expanded));
        if (panel) panel.classList.toggle("is-open", !expanded);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initScrollAndMotion();
    initDrawersAndModals();
    initKidsInteractive();
    initBeforeAfterGallery();
    initCareExplorer();
    initMembershipCalculator();
    initInsuranceSearch();
    initFaqAccordion();
  });
})();
