/* Oak Hill V1: client-ready, privacy-safe appointment demonstration. */
(() => {
  "use strict";
  const sample = Object.freeze({fullName:"Sample Patient",phone:"770-555-0100",email:"preview@example.invalid"});
  const visitTypes = new Map([
    ["Family Cleaning & Exam","Cleaning & exam"],
    ["Emergency / Tooth Pain","Urgent dental care"],
    ["Restorative / Crown / Filling","Restorative care"],
    ["$49 3D Implant Consult","$49 implant consultation"],
    ["$449 GLO Whitening","GLO whitening"],
    ["Clear Aligners / Braces","Clear aligners / braces"],
    ["Oak Hill Smiles Membership","Oak Hill Smiles membership"]
  ]);
  const days = new Set(["Monday (9 AM – 6 PM)","Tuesday (8 AM – 5 PM)","Wednesday (8 AM – 5 PM)","Thursday (7 AM – 3 PM)"]);
  const times = new Set(["Any time","Morning","Afternoon"]);
  const languages = new Set(["English","Korean (한국어)"]);
  const preferences = new Set(["","Insurance questions","Comfort options","Korean-language forms"]);
  const receiptByForm = new WeakMap();
  const docLink = "https://www.oakhillfamilydmd.com/book-an-appointment/";
  function el(tag, content, cls) {
    const node = document.createElement(tag);
    if(content)node.textContent=content;
    if(cls)node.className=cls;
    return node;
  }
  function go(node) {
    node.tabIndex=-1;
    node.focus({preventScroll:true});
    node.scrollIntoView({block:node.matches("[data-form-confirm]") ? "start" : "nearest",behavior:"auto"});
  }
  function initForm(form) {
    const box=form.parentElement.querySelector("[data-form-confirm]");
    const submit=form.querySelector('button[type="submit"]');
    const urgent=form.querySelector("[data-urgent-guidance]");
    if(!box || !submit)return;
    function fill() {
      for(const [key,value] of Object.entries(sample)){
        const field=form.elements.namedItem(key);
        if(field)field.value=value;
      }
    }
    function hideReceipt() {
      box.classList.remove("is-visible","receipt-ready");
      box.replaceChildren();
      form.hidden=false;
    }
    function updateUrgent() {
      if(urgent)urgent.hidden=form.querySelector('input[name="visitType"]:checked')?.value!=="Emergency / Tooth Pain";
    }
    function showError(heading,body) {
      box.replaceChildren(el("strong",heading),el("p",body));
      const reset=el("button","Restore sample details","btn btn--ghost btn--sm");
      reset.type="button";
      reset.addEventListener("click",()=>{fill();hideReceipt();submit.focus();});
      box.append(reset);
      box.classList.remove("receipt-ready");
      box.classList.add("is-visible");
      go(box);
    }
    function showReceipt(ref,rows) {
      box.replaceChildren();
      const seal=el("span","✓","receipt-seal");
      seal.setAttribute("aria-hidden","true");
      const tag=el("span","Appointment request · design preview","receipt-eyebrow");
      const title=el("h3","Your request preview is ready.","receipt-heading");
      const description=el("p","Here’s how the appointment request would be presented to the practice. No appointment has been scheduled, and nothing has been sent.","receipt-intro");
      const summary=el("dl",null,"receipt-summary");
      for(const [label,value] of rows){
        const row=el("div",null,"receipt-row");
        row.append(el("dt",label),el("dd",value));
        summary.append(row);
      }
      const refLine=el("div",null,"receipt-ref");
      refLine.append(el("span","Preview reference"),el("strong",ref));
      const actions=el("div",null,"receipt-actions");
      const real=el("a","Visit official booking page","btn btn--primary");
      real.href=docLink;real.target="_blank";real.rel="noopener";
      const edit=el("button","Edit request","btn btn--ghost");
      edit.type="button";
      edit.addEventListener("click",()=>{hideReceipt();updateUrgent();go(form.querySelector('input[name="visitType"]:checked')||submit);});
      actions.append(real,edit);
      const note=el("p","For urgent concerns or real scheduling, call 770-251-8767.","booking-fineprint");
      box.append(seal,tag,title,description,summary,refLine,actions,note);
      box.classList.add("is-visible","receipt-ready");
      form.hidden=true;
      go(box);
    }
    fill();
    submit.disabled=false;
    updateUrgent();
    form.addEventListener("oak:booking-open",()=>{fill();hideReceipt();updateUrgent();});
    form.addEventListener("change",updateUrgent);
    form.querySelector("[data-demo-fill]")?.addEventListener("click",()=>{fill();hideReceipt();form.querySelector('input[name="visitType"]:checked')?.focus();});
    form.addEventListener("submit",event=>{
      event.preventDefault();
      const fd=new FormData(form);
      if(Object.entries(sample).some(([key,value])=>fd.get(key)!==value)){
        showError("Restore the sample contact details","This preview only accepts the example contact information. Use the button below to restore it.");
        return;
      }
      const selection=String(fd.get("visitType")||"");
      const day=String(fd.get("preferredDay")||"");
      const time=String(fd.get("preferredTime")||"");
      const language=String(fd.get("language")||"");
      const pref=String(fd.get("preference")||"");
      if(!visitTypes.has(selection)||!days.has(day)||!times.has(time)||!languages.has(language)||!preferences.has(pref)){
        showError("Choose your visit preferences","Please choose from the available visit, day, time and language options.");
        return;
      }
      const key=JSON.stringify([selection,day,time,language,pref]);
      let last=receiptByForm.get(form);
      if(!last||last.key!==key){
        const token=globalThis.crypto?.randomUUID?.().slice(0,8).toUpperCase()||Date.now().toString(36).toUpperCase();
        last={key,ref:"DEMO-"+token};receiptByForm.set(form,last);
      }
      const rows=[["Visit type",visitTypes.get(selection)],["Preferred day",day],["Preferred time",time],["Language",language],["Contact","Sample Patient · 770-555-0100"]];
      if(pref)rows.push(["Preference",pref]);
      showReceipt(last.ref,rows);
    });
  }
  function init(){document.querySelectorAll("[data-booking-form]").forEach(initForm);}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
