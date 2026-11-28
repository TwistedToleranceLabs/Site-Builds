/* Oak Hill V1: safe client-facing appointment preview. No network or patient data. */
(() => {
  "use strict";
  const sample = Object.freeze({fullName:"Sample Patient", phone:"770-555-0100", email:"preview@example.invalid"});
  const allowed = new Set(["Family Cleaning & Exam","Emergency / Tooth Pain","Restorative / Crown / Filling","$49 3D Implant Consult","$449 GLO Whitening","Clear Aligners / Braces","Oak Hill Smiles Membership"]);
  const receiptByForm = new WeakMap();
  const docLink = "https://www.oakhillfamilydmd.com/book-an-appointment/";
  function message(form, heading, body, ok=false) {
    const box=form.parentElement.querySelector("[data-form-confirm]");
    if(!box)return;
    box.replaceChildren();
    const title=document.createElement("strong");title.textContent=heading;
    const p=document.createElement("p");p.textContent=body;
    box.append(title,p);
    if(ok){
      const a=document.createElement("a");a.href=docLink;a.target="_blank";a.rel="noopener";a.className="btn btn--ghost btn--sm";a.textContent="Visit the current practice booking page";
      box.append(a);
    }
    box.classList.add("is-visible");box.setAttribute("role","status");box.tabIndex=-1;box.focus({preventScroll:true});
  }
  function init() {
    for(const form of document.querySelectorAll("[data-booking-form]")){
      const fill=form.querySelector("[data-demo-fill]");
      fill?.addEventListener("click",()=>{
        for(const [key,value] of Object.entries(sample)) {const field=form.elements.namedItem(key);if(field)field.value=value;}
        const box=form.parentElement.querySelector("[data-form-confirm]"); if(box){box.classList.remove("is-visible");box.replaceChildren();}
        form.querySelector('input[name="visitType"]:checked')?.focus();
      });
      form.addEventListener("submit",(event)=>{
        event.preventDefault();
        const fd=new FormData(form);
        if(Object.entries(sample).some(([key,value])=>fd.get(key)!==value)){
          message(form,"Use the sample contact details first","Choose “Use sample details” to try the form. This concept does not accept personal patient information.");
          return;
        }
        if(!form.checkValidity()){form.reportValidity();return;}
        const selection=String(fd.get("visitType")||"");
        if(!allowed.has(selection)){message(form,"Choose a visit type","Please choose one of the available sample visit types.");return;}
        const day=String(fd.get("preferredDay")||"");
        const language=String(fd.get("language")||"");
        if(!/^(Monday|Tuesday|Wednesday|Thursday) \(/.test(day) || !["English","Korean (한국어)"].includes(language)){
          message(form,"Choose a valid day and language","Please use the options provided in the form.");return;
        }
        // A locally generated demo reference is intentionally not an appointment or an API receipt.
        const key=JSON.stringify([selection,day,language,fd.get("preference")||""]);
        let last=receiptByForm.get(form);
        if(!last||last.key!==key){
          const token=globalThis.crypto?.randomUUID?.().slice(0,8).toUpperCase()||Date.now().toString(36).toUpperCase();
          last={key,ref:"DEMO-"+token};receiptByForm.set(form,last);
        }
        message(form,"Demonstration completed — "+last.ref,
          selection+" • "+day+" • "+language+". No appointment has been scheduled and no data has been sent to Oak Hill.",true);
      });
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
