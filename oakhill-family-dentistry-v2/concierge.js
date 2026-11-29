/* Oak Hill V2 — Local, bilingual office-information concierge.
   Visitor questions are used only to select predefined answers in this page.
   No recording, network submission, diagnosis, or personal-data echo. */
(() => {
  "use strict";

  const COPY = {
    en: {
      welcome: "Welcome to Oak Hill’s preview concierge. Ask about office hours, insurance, membership, implants, children’s care or Korean-language visits. Please do not enter personal or medical details.",
      urgent: "For urgent tooth pain, swelling, bleeding or dental injury, call the practice at 770-251-8767 during office hours. Same-day evaluations depend on availability; no after-hours care is provided. For difficulty breathing or swallowing, uncontrolled bleeding, major facial trauma or other life-threatening symptoms, call 911 or go to the nearest emergency department.",
      life: "For difficulty breathing or swallowing, uncontrolled bleeding, major facial trauma or other life-threatening symptoms, call 911 or the nearest emergency department now. Do not use this design preview to request emergency care.",
      hours: "The office is open Monday 9 AM–6 PM, Tuesday and Wednesday 8 AM–5 PM, and Thursday 7 AM–3 PM. Closed Friday–Sunday. Holiday hours may vary; call 770-251-8767 to confirm.",
      insurance: "Oak Hill lists many dental insurance plans, including selected Medicare Advantage plans and VA Community Care (VACCN). Exact network participation and benefits vary; Original Medicare generally does not cover routine dental care. Call with your current plan details so the office can help verify them.",
      payment: "Financing options include CareCredit, Cherry and Sunbit. Each financing provider determines eligibility, terms and approval. Ask the practice to review estimated treatment costs with you.",
      membership: "Oak Hill Smiles is a membership plan, not insurance, for eligible patients without dental insurance. Listed annual fees are $399 for adults 18+, $299 for children under 17 and $299 for the periodontal plan. Benefits differ by plan; ask the office about eligibility at age 17 and current terms.",
      kids: "Oak Hill provides children’s dental care within a family practice, with age-appropriate explanations and a team that welcomes questions. Nitrous oxide or oral conscious sedation may be discussed for eligible patients; the appropriate option depends on an individual evaluation.",
      implant: "The $49 implant consultation includes an examination and initial X-rays to discuss tooth-replacement options. Any additional imaging or treatment is separate. Candidacy and timing depend on your oral health. Confirm current offer details with the office.",
      aligners: "Clear aligners are one option for eligible teens and adults. Dr. Jin evaluates tooth position, bite and oral health, and can discuss alternatives or referral when appropriate. Treatment duration and results vary.",
      whitening: "Oak Hill advertises $449 GLO in-office whitening. Suitability, sensitivity and results vary, so ask the team to review your needs and current offer terms.",
      language: "Dr. Mike Jin offers consultations in English and Korean by request. Korean-language new patient forms are available on the official practice website. Please mention your language preference when contacting the office.",
      location: "Oak Hill Family Dentistry is at 65 Oak Hill Blvd, Newnan, GA 30265. Call 770-251-8767 with questions about your visit.",
      booking: "This is a design preview, not the practice’s live booking system. Explore the example appointment flow here, or visit the official practice booking page to request a real visit.",
      fallback: "I can share general office information, not individual dental advice. Please contact Oak Hill at 770-251-8767 with specific questions. This is a design preview, not the practice’s live scheduling system.",
      call: "Call Oak Hill", emergency: "Call 911", official: "Official booking page", preview: "Preview an appointment", forms: "Patient forms", plans: "Insurance information", member: "Membership details", financing: "Payment options", doctor: "About Korean-language care",
      placeholder: "Ask about hours or care", voiceOff: "Read aloud: Off", voiceOn: "Read aloud: On", voiceUnavailable: "Text only"
    },
    ko: {
      welcome: "안녕하세요! 오크힐 패밀리 치과의 웹사이트 미리보기 안내 도우미입니다. 진료 시간, 보험, 멤버십, 임플란트, 어린이 진료 및 한국어 상담에 대해 안내합니다. 개인 정보나 의료 정보를 입력하지 마세요.",
      urgent: "심한 치통, 부기, 출혈 또는 치아 손상이 있다면 진료 시간에 770-251-8767로 전화해 주세요. 당일 진료는 예약 상황에 따라 달라지며 야간·휴일 응급 진료는 제공하지 않습니다. 호흡이나 삼키기 곤란, 멈추지 않는 출혈, 심한 안면 외상 등 생명을 위협하는 증상이 있으면 911에 전화하거나 가까운 응급실로 가세요.",
      life: "호흡이나 삼키기 곤란, 멈추지 않는 출혈, 심한 안면 외상 등 생명을 위협하는 증상이 있으면 즉시 911에 전화하거나 가까운 응급실로 가세요. 이 웹사이트 미리보기에서 응급 진료를 신청하지 마세요.",
      hours: "월요일 오전 9시–오후 6시, 화·수요일 오전 8시–오후 5시, 목요일 오전 7시–오후 3시에 진료합니다. 금~일요일은 휴무입니다. 공휴일 진료 시간은 770-251-8767로 확인해 주세요.",
      insurance: "여러 치과 보험과 일부 Medicare Advantage 및 VA Community Care(VACCN) 플랜을 안내합니다. 정확한 가입 플랜에 따라 보장 내용과 네트워크가 달라집니다. Original Medicare는 일반적인 치과 진료를 보장하지 않는 경우가 대부분입니다. 자세한 내용은 치과에 문의해 주세요.",
      payment: "CareCredit, Cherry, Sunbit 등의 분할 결제 옵션을 안내합니다. 이용 자격, 승인 및 조건은 각 금융 제공업체에서 결정합니다.",
      membership: "Oak Hill Smiles는 치과 보험이 없는 환자를 위한 멤버십으로 보험이 아닙니다. 안내된 연회비는 만 18세 이상 성인 $399, 만 17세 미만 어린이 $299, 치주 관리 플랜 $299입니다. 만 17세의 가입 자격 및 플랜별 혜택과 최신 조건은 치과에 확인해 주세요.",
      kids: "어린이와 가족을 위한 치과 진료를 제공하며, 아이의 눈높이에 맞추어 설명합니다. 진료 전 평가를 통해 적합한 환자에게 아산화질소(웃음가스) 또는 경구 의식하 진정요법을 안내할 수 있습니다.",
      implant: "$49 임플란트 상담에는 초기 검사와 엑스레이, 치료 선택지에 대한 설명이 포함됩니다. 추가 영상 촬영 및 치료 비용은 별도입니다. 치료 가능 여부 및 자세한 조건은 치과에 확인해 주세요.",
      aligners: "투명 교정 장치는 적합한 청소년 및 성인 환자에게 선택지가 될 수 있습니다. 교합, 치아 상태와 잇몸 건강을 평가한 후 다른 치료법이나 전문의 의뢰를 안내할 수 있습니다. 치료 기간과 결과는 개인마다 다릅니다.",
      whitening: "GLO 치아 미백 안내 가격은 $449입니다. 치료 적합 여부, 치아 민감도 및 결과는 개인마다 다르므로 자세한 내용은 치과에 확인해 주세요.",
      language: "Mike Jin 원장님은 요청에 따라 한국어 상담을 제공합니다. 한국어 신규 환자 양식도 공식 웹사이트에서 내려받을 수 있습니다. 예약하실 때 한국어 상담을 원한다고 말씀해 주세요.",
      location: "주소는 65 Oak Hill Blvd, Newnan, GA 30265입니다. 방문 관련 문의는 770-251-8767로 전화해 주세요.",
      booking: "이 페이지는 웹사이트 디자인 미리보기이며 실제 예약 시스템이 아닙니다. 예약 예시를 체험하시거나 공식 치과 웹사이트에서 실제 방문 예약을 요청해 주세요.",
      fallback: "일반적인 치과 안내만 가능하며 개인별 의료 상담은 제공하지 않습니다. 자세한 상담은 770-251-8767로 문의해 주세요. 실제 예약은 공식 웹사이트를 이용해 주세요.",
      call: "치과에 전화", emergency: "911 전화", official: "공식 예약 페이지", preview: "예약 예시 보기", forms: "환자 양식", plans: "보험 안내", member: "멤버십 안내", financing: "결제 안내", doctor: "한국어 상담 안내",
      placeholder: "진료 시간 또는 일반 안내 질문", voiceOff: "읽어주기: 끔", voiceOn: "읽어주기: 켬", voiceUnavailable: "텍스트만 이용 가능"
    }
  };
  const OFFICIAL = "https://www.oakhillfamilydmd.com";
  const ROUTES = {
    // Life-threatening signs and urgent dental symptoms override every other topic.
    life: /\b(?:911|can(?:not|'t) breathe|can(?:not|'t) swallow|difficulty (?:breathing|swallowing)|trouble (?:breathing|swallowing)|uncontrolled bleeding|major facial trauma|life.threatening)\b|호흡.{0,8}(?:곤란|어렵)|숨.{0,8}(?:못|곤란|어렵)|삼키.{0,8}(?:곤란|어렵)|출혈.{0,8}(?:멈추지|안 멈)|심한 안면 외상/i,
    urgent: /\b(?:emergenc\w*|urgent|tooth\s*ache|tooth\s*pain|dental pain|severe pain|swelling|swollen|bleeding|broken tooth|knocked.?out|dental injury|infection|abscess)\b|치통|통증|붓기|부기|응급|출혈|감염|부러진 치아/i,
    membership: /\b(?:membership|uninsured|no insurance|oak hill smiles|299|399)\b|멤버십|회원|무보험|가입비/i,
    payment: /\b(?:financ(?:e|ing)|payment|carecredit|cherry|sunbit|credit card)\b|분할|결제|할부|금융/i,
    insurance: /\b(?:insurance|insured|insurer|medicare|medicaid|va|vaccn|veterans?|aetna|cigna|anthem|bcbs|delta|metlife|uhc|guardian|humana|ppo|coverage|benefits)\b|보험|메디케어|재향군인|보장/i,
    implant: /\b(?:implants?|49|cbct)\b|임플란트/i,
    aligners: /\b(?:aligners?|orthofx|suresmile|braces|orthodontic\w*|retainers?)\b|투명.?교정|교정|유지장치/i,
    whitening: /\b(?:glo|449|whiten\w*)\b|미백/i,
    kids: /\b(?:kids?|child\w*|pediatric\w*|nervous|anxiety|fear|sedation|nitrous)\b|아이|어린이|불안|무서|진정|마취|웃음가스/i,
    language: /\b(?:korean|korea|bilingual|language|forms?)\b|한국어|한국|한인|양식|언어/i,
    location: /\b(?:address|directions|location|where|parking|newnan)\b|위치|주소|주차|찾아가/i,
    hours: /\b(?:hours?|open|closed?|monday|tuesday|wednesday|thursday|friday|weekend|holiday|office time)\b|진료\s*시간|영업\s*시간|몇\s*시|언제\s*(?:열|닫)|휴무|휴일|월요일|화요일|수요일|목요일|금요일/i,
    booking: /\b(?:book\w*|appoint\w*|schedule\w*|visit request)\b|예약|방문\s*신청/i
  };
  function classify(query) {
    return Object.keys(ROUTES).find(topic => ROUTES[topic].test(query)) || "fallback";
  }

  function init() {
    const fab = document.getElementById("concierge-fab");
    const panel = document.getElementById("concierge-panel");
    const closeBtn = document.getElementById("concierge-close");
    const log = document.getElementById("concierge-log");
    const form = document.getElementById("concierge-form");
    const input = document.getElementById("concierge-input");
    const voiceToggle = document.getElementById("concierge-speak");
    const langBtns = document.querySelectorAll("[data-concierge-lang]");
    const ctaBanner = document.querySelector(".nova-cta-banner");
    const footer = document.querySelector(".footer");
    if (!fab || !panel || !log || !form || !input) return;

    // Voice playback is optional, never records input and uses only available
    // local device voices. Typed questions are never echoed or retained.
    let language = "en";
    let speaking = false;
    let opener = null;
    let visibilityQueued = false;
    const speech = "speechSynthesis" in window ? window.speechSynthesis : null;
    const localVoice = lang => speech?.getVoices().find(v => v.localService && v.lang.toLowerCase().startsWith(lang));

    function updateVoice() {
      if (!voiceToggle) return;
      const supported = !!localVoice(language);
      if (!supported) speaking = false;
      voiceToggle.disabled = !supported;
      voiceToggle.setAttribute("aria-pressed", String(speaking));
      voiceToggle.textContent = supported ? COPY[language][speaking ? "voiceOn" : "voiceOff"] : COPY[language].voiceUnavailable;
      voiceToggle.setAttribute("lang", language);
    }
    speech?.addEventListener?.("voiceschanged", updateVoice);

    function updateFabVisibility() {
      visibilityQueued = false;
      const ctaVisible = ctaBanner && ctaBanner.getBoundingClientRect().top < window.innerHeight - 24;
      const footerVisible = footer && footer.getBoundingClientRect().top < window.innerHeight - 16;
      const hide = !panel.classList.contains("is-open") && (window.scrollY <= 380 || ctaVisible || footerVisible);
      fab.classList.toggle("is-hidden", Boolean(hide));
      fab.tabIndex = hide ? -1 : 0;
      // A true overlay manages inert independently; never clear it here.
      if (hide) fab.setAttribute("aria-hidden", "true");
      else fab.removeAttribute("aria-hidden");
    }
    function queueVisibility() {
      if (!visibilityQueued) {
        visibilityQueued = true;
        requestAnimationFrame(updateFabVisibility);
      }
    }
    window.addEventListener("scroll", queueVisibility, { passive: true });
    window.addEventListener("resize", queueVisibility);
    updateFabVisibility();

    function visibleFocusTarget() {
      const candidates = [opener, fab, document.querySelector("[data-mobile-open]"), document.querySelector("header [data-open-booking]")];
      return candidates.find(el => el && el.getClientRects().length && !el.closest("[hidden], [inert]") && getComputedStyle(el).visibility !== "hidden" && el.getAttribute("aria-hidden") !== "true") || null;
    }
    function closePanel(restoreFocus = true) {
      const target = visibleFocusTarget();
      const hadFocus = panel.contains(document.activeElement);
      panel.classList.remove("is-open");
      panel.inert = true;
      if (hadFocus) document.activeElement?.blur();
      panel.setAttribute("aria-hidden", "true");
      fab.setAttribute("aria-expanded", "false");
      speech?.cancel();
      updateFabVisibility();
      if (restoreFocus && hadFocus) (visibleFocusTarget() || target)?.focus({ preventScroll: true });
    }
    function openPanel(trigger) {
      opener = trigger;
      panel.inert = false;
      panel.removeAttribute("aria-hidden");
      panel.classList.add("is-open");
      fab.setAttribute("aria-expanded", "true");
      updateFabVisibility();
      if (!log.children.length) appendReply("welcome", language);
      input.focus({ preventScroll: true });
    }

    function link(label, href) {
      const a = document.createElement("a");
      a.className = "paren-pill";
      a.href = href;
      a.textContent = label;
      a.style.cssText = "min-height:44px;font-size:.82rem;margin:5px 5px 0 0";
      if (href.startsWith("https:")) {
        a.target = "_blank";
        a.rel = "noopener";
      }
      return a;
    }
    function appendReply(topic, lang) {
      const dictionary = COPY[lang];
      const text = dictionary[topic];
      const bubble = document.createElement("div");
      bubble.className = "concierge-msg concierge-msg--bot";
      bubble.lang = lang;
      const p = document.createElement("p");
      p.textContent = text;
      bubble.appendChild(p);

      if (topic === "life") {
        bubble.appendChild(link(dictionary.emergency, "tel:911"));
      } else if (topic === "urgent") {
        bubble.appendChild(link(dictionary.call, "tel:7702518767"));
        bubble.appendChild(link(dictionary.emergency, "tel:911"));
      } else {
        const pages = { insurance: ["plans", "/insurance-financing/"], membership: ["member", "/in-house-membership/"], payment: ["financing", "/payment-options/"], language: ["doctor", "/blog/korean-speaking-dentist-newnan-ga/"], booking: ["official", "/book-an-appointment/"] };
        const entry = pages[topic];
        if (entry) bubble.appendChild(link(dictionary[entry[0]], OFFICIAL + entry[1]));
        if (topic === "language") bubble.appendChild(link(dictionary.forms, OFFICIAL + "/patient-forms/"));
        if (topic === "fallback" || topic === "location") bubble.appendChild(link(dictionary.call, "tel:7702518767"));
        if (topic === "booking") {
          const preview = document.createElement("button");
          preview.type = "button";
          preview.className = "paren-pill";
          preview.textContent = dictionary.preview;
          preview.style.cssText = "min-height:44px;font-size:.82rem;margin:5px 5px 0 0";
          preview.addEventListener("click", () => {
            closePanel(false);
            const trigger = visibleFocusTarget();
            window.openBookingModal?.("", lang === "ko" ? "Korean (한국어)" : "English", trigger);
          });
          bubble.appendChild(preview);
        }
      }
      // Bound DOM growth; all retained messages are predetermined office responses.
      while (log.children.length >= 12) log.firstElementChild.remove();
      log.appendChild(bubble);
      log.scrollTop = log.scrollHeight;
      const voice = speaking && localVoice(lang);
      if (voice && "SpeechSynthesisUtterance" in window) {
        speech.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang === "ko" ? "ko-KR" : "en-US";
        utterance.voice = voice;
        speech.speak(utterance);
      }
    }
    function answer(query) {
      const text = String(query || "").trim();
      if (!text) return;
      const lang = /[가-힣]/.test(text) ? "ko" : language;
      appendReply(classify(text), lang);
    }

    fab.addEventListener("click", () => panel.classList.contains("is-open") ? closePanel() : openPanel(fab));
    document.querySelectorAll("[data-open-concierge]").forEach(button =>
      button.addEventListener("click", event => {
        event.preventDefault();
        // If invoked from the mobile menu, allow its overlay to close first.
        queueMicrotask(() => openPanel(button));
      })
    );
    closeBtn?.addEventListener("click", () => closePanel());
    panel.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closePanel();
      }
    });
    langBtns.forEach(button => button.addEventListener("click", () => {
      language = button.getAttribute("data-concierge-lang") === "ko" ? "ko" : "en";
      langBtns.forEach(btn => {
        const active = btn.getAttribute("data-concierge-lang") === language;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      input.placeholder = COPY[language].placeholder;
      input.lang = language;
      updateVoice();
      appendReply("welcome", language);
    }));
    document.querySelectorAll("[data-concierge-q]").forEach(chip =>
      chip.addEventListener("click", () => answer(chip.getAttribute("data-concierge-q")))
    );
    voiceToggle?.addEventListener("click", () => {
      speaking = !speaking && !!localVoice(language);
      if (!speaking) speech?.cancel();
      updateVoice();
    });
    updateVoice();
    form.addEventListener("submit", event => {
      event.preventDefault();
      const text = input.value;
      input.value = "";
      answer(text);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
