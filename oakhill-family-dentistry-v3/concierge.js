/* ==========================================================================
   Oak Hill Family Dentistry v3 — Grounded Bilingual Voice & Chat Concierge
   EN + 한국어 | Web Speech Recognition + Grounded Office Knowledge
   ========================================================================== */

(() => {
  const KNOWLEDGE = {
    en: {
      greeting:
        "Welcome to Oak Hill Family Dentistry! Ask me about gentle children's visits, Mon–Thu hours, PPO/Medicare Advantage/VA insurance, our $49 3D Implant Consult, or Korean care.",
      fallback:
        "For personalized questions, please call our Newnan office at 770-251-8767 (Mon–Thu) or tap Book a Family Visit.",
      rules: [
        {
          test: /hour|open|close|when|time|monday|tuesday|wednesday|thursday|friday|weekend|holiday|dec/i,
          reply:
            "We're open Monday 9:00 AM – 6:00 PM, Tuesday & Wednesday 8:00 AM – 5:00 PM, and Thursday 7:00 AM – 3:00 PM (closed Fri–Sun; holiday break Dec 24 – Jan 4)."
        },
        {
          test: /insur|medicare|va|vaccn|veteran|aetna|cigna|anthem|bcbs|delta|metlife|uhc|guardian|humana|carecredit|cherry|sunbit/i,
          reply:
            "We accept 40+ PPO insurance plans, many Medicare Advantage plans, and the VA Community Care Network (VACCN), plus CareCredit, Cherry, and Sunbit financing."
        },
        {
          test: /member|uninsured|no insurance|oak hill smiles|299|399|plan/i,
          reply:
            "Oak Hill Smiles is $399/yr for adults (18+) and $299/yr for children (<17) or periodontal care — covering 2 cleanings, exams, X-rays, fluoride, 15% off restorative care, and $500 off implants or clear aligners."
        },
        {
          test: /kid|child|pediatric|nervous|anxiety|fear|sedation|nitrous|first/i,
          reply:
            "Children start in our sage living-room nook with pink kids chairs and Tell-Show-Do demonstrations. Parents can stay right beside them, and nitrous oxide or oral conscious sedation is available."
        },
        {
          test: /implant|49|3d|cbct|glo|449|whiten|aligner|suresmile|orthofx/i,
          reply:
            "We offer a $49 3D CBCT Implant Consultation, $449 single-visit GLO Teeth Whitening, and putty-free 3D optical scanning for SureSmile & OrthoFX clear aligners."
        },
        {
          test: /korea|korean|한국|한인|jin|doctor|address|park|location|newnan/i,
          reply:
            "Dr. Mike Jin, DMD welcomes patients in English and Korean (한국어 진료 및 신규 환자 양식 제공) at 65 Oak Hill Blvd, Newnan, GA 30265 near Hwy 34."
        },
        {
          test: /book|appoint|emergency|pain|toothache/i,
          reply:
            "Tap below to open our 3-step appointment request for instant confirmation, or call 770-251-8767 for same-week emergency care.",
          cta: true
        }
      ]
    },
    ko: {
      greeting:
        "안녕하세요! 뉴난 오크힐 패밀리 치과입니다. 어린이 진료, 평일 진료 시간, 보험(PPO · 메디케어 · VA), 임플란트 $49 상담 또는 방문 예약을 안내해 드립니다.",
      fallback:
        "자세한 상담은 770-251-8767로 전화 주시거나 방문 예약 버튼을 눌러 주세요.",
      rules: [
        {
          test: /시간|언제|요일|월|화|수|목|금|휴무|hour/i,
          reply:
            "월요일 9:00 AM – 6:00 PM, 화·수요일 8:00 AM – 5:00 PM, 목요일 7:00 AM – 3:00 PM 진료합니다 (금–일 휴무, 12/24–1/4 연말 휴진)."
        },
        {
          test: /보험|메디케어|va|할인|멤버십|회원|가격|49|449|299|399/i,
          reply:
            "대부분의 PPO 보험, Medicare Advantage, 재향군인회 VA Community Care(VACCN)를 지원하며 무보험 가족을 위한 연 $299–$399 Oak Hill Smiles 멤버십도 있습니다."
        },
        {
          test: /아이|어린이|무서|마취|웃음가스|kid/i,
          reply:
            "아이들을 위한 편안한 거실형 대기 공간과 부모님 동반 진료, 차근차근 설명하는 Tell-Show-Do 방식 및 웃음가스/진정 요법으로 편안하게 진료합니다."
        },
        {
          test: /위치|주소|주차|원장|닥터|한국|양식|폼/i,
          reply:
            "Dr. Mike Jin(김진 원장님)이 한국어와 영어로 직접 상담하며 65 Oak Hill Blvd, Newnan, GA 30265에 위치해 있습니다."
        },
        {
          test: /예약|통증|응급|book/i,
          reply:
            "아래 버튼을 눌러 한국어로 바로 예약 요청을 남기시거나 770-251-8767로 연락 주세요.",
          cta: true
        }
      ]
    }
  };

  function initConcierge() {
    const fab = document.getElementById("concierge-fab");
    const panel = document.getElementById("concierge-panel");
    const closeBtn = document.getElementById("concierge-close");
    const log = document.getElementById("concierge-log");
    const form = document.getElementById("concierge-form");
    const input = document.getElementById("concierge-input");
    const micBtn = document.getElementById("concierge-mic");
    const voiceToggle = document.getElementById("concierge-speak");
    const langBtns = document.querySelectorAll("[data-concierge-lang]");
    const quickChips = document.querySelectorAll("[data-concierge-q]");
    const ctaBanner = document.querySelector(".cta-band");
    const footer = document.querySelector(".footer");

    if (!fab || !panel || !log) return;

    let lang = "en";
    let speakEnabled = false;
    let recognition = null;

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec && micBtn) {
      micBtn.disabled = true;
      micBtn.title = "Voice microphone requires Web Speech API support";
    }

    function updateFabVisibility() {
      const ctaVisible = ctaBanner
        ? ctaBanner.getBoundingClientRect().top < window.innerHeight - 24
        : false;
      const footerVisible = footer
        ? footer.getBoundingClientRect().top < window.innerHeight - 16
        : false;
      fab.classList.toggle("is-hidden", window.scrollY <= 360 || ctaVisible || footerVisible);
    }
    window.addEventListener("scroll", updateFabVisibility, { passive: true });
    updateFabVisibility();

    function appendMsg(role, text, showCta = false) {
      const bubble = document.createElement("div");
      bubble.className = `concierge-msg concierge-msg--${role}`;
      const p = document.createElement("p");
      p.textContent = text;
      bubble.appendChild(p);

      if (showCta) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pill-btn";
        btn.style.minHeight = "38px";
        btn.style.fontSize = "0.82rem";
        btn.style.marginTop = "8px";
        btn.textContent = lang === "ko" ? "방문 예약 열기" : "Open 3-Step Booking";
        btn.addEventListener("click", () => {
          panel.classList.remove("is-open");
          fab.setAttribute("aria-expanded", "false");
          if (window.openBookingModal) {
            window.openBookingModal("", lang === "ko" ? "Korean (한국어)" : "English");
          }
        });
        bubble.appendChild(btn);
      }

      log.appendChild(bubble);
      log.scrollTop = log.scrollHeight;

      if (role === "bot" && speakEnabled && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = lang === "ko" ? "ko-KR" : "en-US";
        window.speechSynthesis.speak(utter);
      }
    }

    function answer(rawQuery) {
      const q = (rawQuery || "").trim();
      if (!q) return;
      appendMsg("user", q);
      const useKo = lang === "ko" || /[가-힣]/.test(q);
      const bank = KNOWLEDGE[useKo ? "ko" : "en"];
      const hit = bank.rules.find((r) => r.test.test(q));
      appendMsg("bot", hit ? hit.reply : bank.fallback, Boolean(hit?.cta ?? !hit));
    }

    function togglePanel(open) {
      const next = typeof open === "boolean" ? open : !panel.classList.contains("is-open");
      panel.classList.toggle("is-open", next);
      fab.setAttribute("aria-expanded", String(next));
      if (next && !log.children.length) appendMsg("bot", KNOWLEDGE[lang].greeting);
      if (next && input) setTimeout(() => input.focus(), 60);
    }

    fab.addEventListener("click", () => togglePanel());
    document.querySelectorAll("[data-open-concierge]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.preventDefault();
        togglePanel(true);
      })
    );
    if (closeBtn) closeBtn.addEventListener("click", () => togglePanel(false));

    langBtns.forEach((b) =>
      b.addEventListener("click", () => {
        lang = b.getAttribute("data-concierge-lang") === "ko" ? "ko" : "en";
        langBtns.forEach((btn) =>
          btn.classList.toggle("is-active", btn.getAttribute("data-concierge-lang") === lang)
        );
        appendMsg("bot", KNOWLEDGE[lang].greeting);
      })
    );

    quickChips.forEach((chip) =>
      chip.addEventListener("click", () => answer(chip.getAttribute("data-concierge-q")))
    );

    if (voiceToggle) {
      voiceToggle.addEventListener("click", () => {
        speakEnabled = !speakEnabled;
        voiceToggle.setAttribute("aria-pressed", String(speakEnabled));
        voiceToggle.textContent = speakEnabled ? "Voice On" : "Voice Off";
        if (!speakEnabled && "speechSynthesis" in window) window.speechSynthesis.cancel();
      });
    }

    if (micBtn && SpeechRec) {
      micBtn.addEventListener("click", () => {
        if (recognition) {
          recognition.stop();
          return;
        }
        recognition = new SpeechRec();
        recognition.lang = lang === "ko" ? "ko-KR" : "en-US";
        recognition.interimResults = false;
        recognition.onresult = (e) => {
          const transcript = e.results?.[0]?.[0]?.transcript || "";
          if (transcript) answer(transcript);
        };
        recognition.onend = () => {
          recognition = null;
        };
        recognition.start();
      });
    }

    if (form && input) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = input.value;
        input.value = "";
        answer(val);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", initConcierge);
})();
