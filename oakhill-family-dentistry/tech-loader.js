/* Technology education loads on approach, never blocks the core site. */
(() => {
  "use strict";
  const canvas=document.getElementById("tech-3d-canvas");
  if(!canvas)return;
  const badge=document.getElementById("tech-hud-badge"), title=document.getElementById("tech-hud-title");
  const slider=document.getElementById("aligner-progress"), label=document.getElementById("aligner-month-label");
  const controls=[...document.querySelectorAll("[data-tech-mode]")];
  const modes={
    cbct:["3D CBCT Diagnostics","3D imaging for treatment planning when clinically appropriate"],
    scanner:["Optical 3D Scanner","Digital impressions — explore the illustrative alignment stages below"],
    glo:["GLO Light Whitening","In-office whitening ($449); results and sensitivity vary"],
    sedation:["Gentle Comfort Care","Comfort options for eligible patients"]
  };
  let selected="cbct",promise=null,observer=null,initialized=false;
  const loading=document.createElement("div");
  loading.className="tech-loading";
  loading.textContent="Explore the technology below. The 3D illustration loads when you reach this section.";
  loading.setAttribute("aria-hidden","true");
  canvas.parentElement.append(loading);
  function update(mode) {
    if(!modes[mode])return;
    selected=mode;
    if(badge)badge.textContent=modes[mode][0];
    if(title)title.textContent=modes[mode][1];
    controls.forEach(button=>{
      const active=button.dataset.techMode===mode;
      button.classList.toggle("is-active",active);
      button.setAttribute("aria-pressed",String(active));
    });
  }
  function onMode(e){update(e.currentTarget.dataset.techMode);load();}
  function onSlider(e){
    update("scanner");
    if(label)label.textContent="Example stage "+Math.round(1+Number(e.currentTarget.value)/20)+" · Illustrative alignment";
    load();
  }
  function load(){
    if(promise)return promise;
    observer?.disconnect();
    loading.textContent="Preparing the 3D illustration…";
    promise=import("./tech3d.js").then(module=>{
      controls.forEach(button=>button.removeEventListener("click",onMode));
      slider?.removeEventListener("input",onSlider);
      module.initTech3D(selected);
      initialized=true;
      loading.remove();
    }).catch(()=>{
      if(!initialized){
        canvas.hidden=true;
        loading.className="tech-fallback";
        loading.textContent="The interactive illustration is unavailable. You can still explore the technology descriptions.";
        loading.removeAttribute("aria-hidden");
        controls.forEach(button=>button.removeEventListener("click",onMode));
        controls.forEach(button=>button.addEventListener("click",e=>update(e.currentTarget.dataset.techMode)));
        slider?.removeEventListener("input",onSlider);
        if(slider)slider.disabled=true;
      }
    });
    return promise;
  }
  controls.forEach(button=>button.addEventListener("click",onMode));
  slider?.addEventListener("input",onSlider);
  update("cbct");
  if("IntersectionObserver" in window){
    observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting))load();},{rootMargin:"400px"});
    observer.observe(canvas);
  }else load();
})();
