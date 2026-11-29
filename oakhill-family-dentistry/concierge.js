/* Oak Hill V1 bilingual practice-information concierge; local rule-based, not clinical advice. */
(() => {
  "use strict";
  const copy = {
    en: {
      greeting:"Welcome to Oak Hill Family Dentistry. Ask about our hours, appointment options, forms, insurance or services. Please do not enter personal or medical details.",
      fallback:"I can help with office information, but I cannot assess dental symptoms or confirm insurance benefits. Please call 770-251-8767 for individual guidance.",
      urgent:"For urgent dental concerns, call 770-251-8767 during office hours to ask about prompt availability. Do not wait for a website demonstration response. If you believe you are experiencing a medical emergency, call 911.",
      hours:"Our published hours are Monday 9 AM–6 PM, Tuesday and Wednesday 8 AM–5 PM, and Thursday 7 AM–3 PM. We are normally closed Friday through Sunday. Holiday hours can vary; call before visiting.",
      insurance:"Oak Hill works with many PPO and Medicare Advantage dental plans and the VA Community Care Network. A directory listing does not verify your individual coverage; call our team to confirm your plan.",
      membership:"Oak Hill Smiles is an annual dental savings membership, not insurance. The published plans are $399 for adults and $299 for child or periodontal plans. Ask the office to confirm eligibility, included services and current terms.",
      comfort:"We welcome families and patients who feel nervous about dental care. The dentist can discuss comfort measures and whether nitrous oxide or oral conscious sedation is appropriate for an eligible patient.",
      services:"Oak Hill offers preventive, restorative, cosmetic, implant, orthodontic and emergency dental services. The published offers include a $49 implant evaluation and $449 in-office GLO whitening. Suitability, results and treatment costs vary.",
      location:"Find us at 65 Oak Hill Blvd, Newnan, GA 30265. Dr. Mike Jin welcomes Korean-speaking patients; English and Korean new patient forms are available.",
      booking:"This is a website concept. You can try the sample appointment experience without sending data, or use Oak Hill's official website or 770-251-8767 to request an actual appointment.",
      payment:"Oak Hill's published financing options include CareCredit, Cherry and Sunbit, subject to provider eligibility and terms. Ask the office for information before treatment.",
      action:"Try the sample appointment form",
      call:"Call the office",
      clear:"Conversation cleared."
    },
    ko: {
      greeting:"안녕하세요. 오크힐 패밀리 치과입니다. 진료 시간, 예약 안내, 신규 환자 양식, 보험 및 진료 서비스에 대해 문의하실 수 있습니다. 개인 정보나 의료 정보를 입력하지 마세요.",
      fallback:"이 안내 도우미는 일반적인 병원 정보만 제공하며 증상을 평가하거나 보험 혜택을 확인할 수 없습니다. 개별 문의는 770-251-8767로 연락해 주세요.",
      urgent:"치과 응급 상황이나 심한 통증이 있는 경우 진료 시간 중 770-251-8767로 전화하여 가능한 진료 시간을 문의해 주세요. 웹사이트 시연 응답을 기다리지 마세요. 의학적 응급 상황이라고 판단되면 911에 연락하세요.",
      hours:"진료 시간은 월요일 오전 9시–오후 6시, 화·수요일 오전 8시–오후 5시, 목요일 오전 7시–오후 3시입니다. 금요일부터 일요일까지는 휴진이며 공휴일 시간은 달라질 수 있습니다.",
      insurance:"여러 PPO 및 Medicare Advantage 치과 보험과 VA Community Care Network를 이용할 수 있습니다. 개인별 보장 범위는 반드시 병원에 확인해 주세요.",
      membership:"Oak Hill Smiles는 보험이 아닌 연간 치과 할인 멤버십입니다. 공개된 요금은 성인 399달러, 어린이 또는 잇몸 치료 플랜 299달러입니다. 가입 조건과 혜택은 병원에 확인해 주세요.",
      comfort:"어린이와 치과 방문이 긴장되는 환자 모두 환영합니다. 치과의사가 개인별 상태를 평가한 뒤 적절한 편안함 지원 및 진정 옵션을 안내합니다.",
      services:"예방, 보존, 심미, 임플란트, 교정 및 응급 치과 진료를 제공합니다. 공개된 임플란트 상담은 49달러, GLO 미백은 449달러입니다. 적합성과 결과는 개인마다 다릅니다.",
      location:"주소는 65 Oak Hill Blvd, Newnan, GA 30265입니다. Mike Jin 원장은 한국어 상담을 제공하며 영어와 한국어 신규 환자 양식이 있습니다.",
      booking:"이 사이트는 웹사이트 시연입니다. 예시 예약 양식을 사용할 수 있으며 병원으로 정보가 전송되지 않습니다. 실제 예약은 공식 웹사이트 또는 770-251-8767로 문의해 주세요.",
      payment:"CareCredit, Cherry, Sunbit 등의 결제 옵션은 제공 업체의 자격 심사와 조건에 따라 이용할 수 있습니다. 자세한 내용은 병원에 문의해 주세요.",
      action:"예시 예약 양식 열기",call:"병원에 전화",clear:"대화가 지워졌습니다."
    }
  };
  function match(q) {
    if(/emergenc|urgent|severe pain|toothache|tooth pain|swelling|bleeding|broken tooth|knocked.out|severe dental|응급|통증|아파|붓|출혈/i.test(q))return "urgent";
    if(/appointment|book|schedul|예약/i.test(q))return "booking";
    if(/financ|carecredit|cherry|sunbit|payment|결제|할부/i.test(q))return "payment";
    if(/member|uninsured|no insurance|oak hill smiles|\b299\b|\b399\b|멤버십|회원/i.test(q))return "membership";
    if(/insurance|medicare|\bva\b|vaccn|veteran|aetna|cigna|anthem|bcbs|delta|metlife|uhc|guardian|humana|보험|메디케어/i.test(q))return "insurance";
    if(/hour|open|close|when|weekday|시간|언제|휴무/i.test(q))return "hours";
    if(/kid|child|pediatric|nervous|anxiety|fear|scared|sedation|nitrous|아이|어린이|무서|진정/i.test(q))return "comfort";
    if(/implant|\b49\b|3d|cbct|glo|whiten|aligner|braces|service|임플란트|미백|교정|진료/i.test(q))return "services";
    if(/korean|korea|jin|doctor|address|location|where|parking|form|한국|위치|주소|주차|원장|양식/i.test(q))return "location";
    return "fallback";
  }
  function init() {
    const fab=document.getElementById("concierge-fab"),panel=document.getElementById("concierge-panel"),log=document.getElementById("concierge-log");
    if(!fab||!panel||!log)return;
    const close=document.getElementById("concierge-close"),form=document.getElementById("concierge-form"),input=document.getElementById("concierge-input"),mic=document.getElementById("concierge-mic"),voice=document.getElementById("concierge-speak");
    const langBtns=[...document.querySelectorAll("[data-concierge-lang]")],footer=document.querySelector(".site-footer");
    let lang="en",speak=false,opener=null;
    // Preview privacy: disable browser microphone recognition, which can transmit speech to a provider.
    if(mic){mic.disabled=true;mic.setAttribute("aria-label","Microphone unavailable in this privacy-safe preview");mic.title="Voice input is disabled in this preview; typed questions stay on this page.";}
    if(input){input.maxLength=200;input.autocomplete="off";}
    function visibility(){
      const show=window.scrollY>380&&!(footer&&footer.getBoundingClientRect().top<window.innerHeight-16);
      fab.classList.toggle("is-hidden",!show);fab.inert=!show;fab.setAttribute("aria-hidden",String(!show));
    }
    function add(role,text,kind="",language=lang){
      const bubble=document.createElement("div");bubble.className="concierge-msg concierge-msg--"+role;
      const p=document.createElement("p");p.lang=language==="ko"?"ko":"en";p.textContent=text;bubble.append(p);
      if(role==="bot"&&(kind==="urgent"||kind==="fallback")){
        const a=document.createElement("a");a.href="tel:7702518767";a.className="btn btn--champagne btn--sm";a.textContent=copy[language].call;bubble.append(a);
      }
      if(role==="bot"&&kind==="booking"){
        const b=document.createElement("button");b.type="button";b.className="btn btn--champagne btn--sm";b.textContent=copy[language].action;
        b.addEventListener("click",()=>{toggle(false,false);window.openBookingDrawer?.("",language==="ko"?"Korean (한국어)":"English");});bubble.append(b);
      }
      log.append(bubble);log.scrollTop=log.scrollHeight;
      if(role==="bot"&&speak&&"speechSynthesis" in window){
        speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(text);utter.lang=language==="ko"?"ko-KR":"en-US";speechSynthesis.speak(utter);
      }
    }
    function answer(raw){
      const q=String(raw||"").trim().slice(0,200);if(!q)return;
      const use=/[가-힣]/.test(q)?"ko":lang;
      // Do not retain the user's text in the chat transcript; only show the selected public information topic.
      const kind=match(q);add("bot",copy[use][kind],kind,use);
    }
    function toggle(open,restore=true){
      if(open){opener=document.activeElement;panel.inert=false;panel.classList.add("is-open");panel.setAttribute("aria-hidden","false");fab.setAttribute("aria-expanded","true");if(!log.children.length)add("bot",copy[lang].greeting);input?.focus();}
      else{panel.classList.remove("is-open");panel.inert=true;panel.setAttribute("aria-hidden","true");fab.setAttribute("aria-expanded","false");if("speechSynthesis" in window)speechSynthesis.cancel();if(restore&&opener?.isConnected&&!opener.closest("[inert]"))opener.focus();}
    }
    toggle(false,false);visibility();window.addEventListener("scroll",visibility,{passive:true});
    fab.addEventListener("click",()=>toggle(!panel.classList.contains("is-open")));
    close?.addEventListener("click",()=>toggle(false));
    document.querySelectorAll("[data-open-concierge]").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();toggle(true);}));
    langBtns.forEach(b=>b.addEventListener("click",()=>{lang=b.getAttribute("data-concierge-lang")==="ko"?"ko":"en";langBtns.forEach(x=>{const active=x.getAttribute("data-concierge-lang")===lang;x.classList.toggle("is-active",active);x.setAttribute("aria-pressed",String(active));});log.replaceChildren();add("bot",copy[lang].greeting);}));
    document.querySelectorAll("[data-concierge-q]").forEach(b=>b.addEventListener("click",()=>answer(b.getAttribute("data-concierge-q"))));
    voice?.addEventListener("click",()=>{speak=!speak;voice.setAttribute("aria-pressed",String(speak));voice.textContent=speak?"Voice On":"Voice Off";if(!speak&&"speechSynthesis" in window)speechSynthesis.cancel();});
    form?.addEventListener("submit",e=>{e.preventDefault();const q=input?.value;if(input)input.value="";answer(q);});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&panel.classList.contains("is-open")){e.preventDefault();toggle(false);}});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
