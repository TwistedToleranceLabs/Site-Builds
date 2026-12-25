/* The Venue at Murphy Lane. Four small jobs: the logo is written once, the foot line changes colour
   exactly at the edge of each photograph, the form checks itself, and a bride can send the page to her mother. Everything reads and works without this file. */
(function(){
  'use strict';
  var d=document,root=d.documentElement,still=matchMedia('(prefers-reduced-motion:reduce)');

  /* ---- the line at the foot ---- */
  var foot=d.querySelector('.foot'),layers=[].slice.call(d.querySelectorAll('.shot,.page,.end')).reverse();
  var COL={light:'#fff',dark:'#262d27',paper:'#262d27'},ask=0;
  function toneOf(el){return el?(el.dataset.tone||'paper'):'paper'}
  function at(y){
    for(var i=0;i<layers.length;i++){var r=layers[i].getBoundingClientRect();
      if(r.top<=y&&r.bottom>y){
        var el=layers[i],t=toneOf(el),top=r.top,p=null;
        if(t!='paper'){p=el.querySelector('picture img').getBoundingClientRect();if(p.bottom<y){t='paper';top=p.bottom}else if(p.left>innerWidth*.3)t='paper'}
        return{t:t,top:top,el:el,off:r.top,pic:p}}}
    return{t:'paper',top:-1}}
  /* the soft shade under the line, in the picture's own dark colour; a little deeper while a picture is still arriving */
  function shade(a){
    if(!a.pic||a.t=='paper')return'transparent';
    var c=getComputedStyle(a.el).getPropertyValue('--shade').match(/[\d.]+/g);if(!c)return'transparent';
    var k=Math.min(1,Math.abs(a.off)/160),o=+c[3];return'rgba('+c[0]+','+c[1]+','+c[2]+','+(o+(Math.max(o,.74)-o)*k)+')'}
  function paint(){
    ask=0;
    var box=foot.getBoundingClientRect(),h=box.height,A=at(box.top+1),B=at(innerHeight-2),cut=A.t==B.t&&A.top==B.top?0:Math.max(0,Math.min(h,B.top-box.top));
    if(!cut)A=B;
    var s=foot.style;
    s.setProperty('--a',COL[A.t]);s.setProperty('--b',COL[B.t]);s.setProperty('--cut',cut+'px');
    s.setProperty('--rule',COL[cut>36?A.t:B.t]);
    var pa=A.t=='paper',pb=B.t=='paper',H=h+22;
    s.setProperty('--pt',(pa&&pb&&!cut?0:pa?22:pb?22+cut:H)+'px');
    var z=innerHeight-190,Z=at(z),same=Z.el==B.el&&Z.t==B.t,sc=same?0:Math.max(0,Math.min(190,B.top-z));
    if(!same&&B.t=='paper'&&Z.el==B.el&&B.top<=box.top)Z={t:'paper'};
    s.setProperty('--sa',shade(same?B:Z));s.setProperty('--sb',shade(B));s.setProperty('--sc',sc+'px');
    s.setProperty('--sx',Math.max(0,Z.pic?Z.pic.left:0,B.pic?B.pic.left:0)+'px');
    s.setProperty('--pb',(pb?0:pa&&cut?h-cut:H)+'px');
  }
  function soon(){if(!ask)ask=requestAnimationFrame(paint)}
  addEventListener('scroll',soon,{passive:true});addEventListener('resize',soon);addEventListener('load',soon);paint();

  /* ---- the logo, written like a signature: a mask follows the pen, then the plain file is left ---- */
  var PEN=[
    ['M50 84C54 75 30 74 18 88C3 104 -2 130 9 139C24 146 38 126 50 108C64 82 76 48 102 30',12,5],
    ['M81 50C75 80 71 112 60 131',13,2],['M60 131C74 94 104 44 149 28',12,3],
    ['M149 30C112 40 86 78 86 110C86 142 106 152 122 148C138 144 150 138 160 124',15,5],
    ['M96 110H172',34,3],['M154 98C142 140 128 176 108 176',17,2],
    ['M166 124C180 88 198 44 211 44C218 62 200 88 172 106',14,3],['M176 110H223',34,2],
    ['M216 98C206 140 188 178 164 179C154 170 172 130 224 105',14,3],
    ['M291 55C288 40 242 42 238 78C238 104 270 94 296 76C322 58 342 32 330 27C312 26 296 56 280 84C266 112 250 136 236 136C222 130 232 106 254 108C282 112 296 147 326 147C346 147 362 138 373 124',14,9],
    ['M293 110H373',34,3],['M114 5H250',14,1],['M50 200H312',16,2]];
  function sign(img){
    if(still.matches||!img.animate||scrollY>40)return;
    var s=d.createElementNS('http://www.w3.org/2000/svg','svg'),sum=0,t=350,last;
    s.setAttribute('viewBox','0 0 372 206');s.setAttribute('aria-hidden','true');s.setAttribute('class','logo');
    s.innerHTML='<mask id="pen" maskUnits="userSpaceOnUse" x="-10" y="-10" width="400" height="230">'+PEN.map(function(p){sum+=p[2];return'<path fill="none" stroke="#fff" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1.1" stroke-dashoffset="1" stroke-width="'+p[1]+'" d="'+p[0]+'"/>'}).join('')+'</mask><image href="'+img.src+'" width="372" height="206" mask="url(#pen)"/>';
    img.parentNode.appendChild(s);img.style.opacity=0;
    [].forEach.call(s.querySelectorAll('path'),function(p,i){var w=PEN[i][2]/sum*2100;last=p.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:w,delay:t,fill:'both',easing:'ease-in-out'});t+=w});
    last.onfinish=function(){img.style.opacity='';s.remove()};
  }
  var logo=d.querySelector('#lane img.logo');
  if(logo){if(logo.complete)sign(logo);else logo.onload=function(){logo.onload=null;sign(logo)}}

  /* ---- "Send this to your mother": the phone's own share sheet, or the link on the clipboard ---- */
  var send=d.querySelector('.send');
  if(send&&(navigator.share||(navigator.clipboard&&isSecureContext))){
    send.hidden=false;var was=send.textContent;
    send.addEventListener('click',function(){
      if(navigator.share){navigator.share({title:d.title,url:location.href.split('#')[0]}).catch(function(){});return}
      navigator.clipboard.writeText(location.href.split('#')[0]).then(function(){send.textContent='The link is copied. Go send it.';setTimeout(function(){send.textContent=was},4000)}).catch(function(){})})}

  /* ---- the form: checks, then says plainly that nothing was sent ---- */
  var f=d.querySelector('form');
  if(f)f.addEventListener('submit',function(e){
    e.preventDefault();var first=null,done=f.querySelector('.done');
    [].forEach.call(f.querySelectorAll('[required]'),function(i){
      var w=i.parentNode,m=w.querySelector('.err'),bad=!i.value.trim();
      i.setAttribute('aria-invalid',bad);
      if(bad&&!m){m=d.createElement('span');m.className='err';m.id=i.id+'-e';m.textContent=i.dataset.msg;w.appendChild(m);i.setAttribute('aria-describedby',m.id)}
      if(!bad&&m){m.remove();i.removeAttribute('aria-describedby')}
      if(bad&&!first)first=i});
    if(first){done.hidden=true;first.focus();return}
    var h=d.createElement('h3'),p=d.createElement('p');
    h.textContent='Thank you, '+f.elements.name.value.trim()+'.';
    p.innerHTML='This is a design preview, so nothing was sent. To set up a tour today, call Kara and Hank at <a href="tel:+17702628241">770-262-8241</a>.';
    done.textContent='';done.hidden=false;done.append(h,p)});
})();
