(function(){
var $=function(s,c){return (c||document).querySelector(s)};
var root=document.documentElement,cards=[].slice.call(document.querySelectorAll('.card')),marks=[].slice.call(document.querySelectorAll('.mark'));
var jobs=['Design and permitting','Demolition or relocation','Site development','Storm water pipe and ponds','Slab and foundation','Steel erection','Crane rail','Mezzanine and storage','Overhead doors','Interior build outs','Landscaping','Building maintenance','Fire, water and storm repair'];
var list=document.getElementById('jobs');if(list){services();return}
form();
var probe=document.createElement('div');probe.style.cssText='position:absolute;visibility:hidden;height:100svh;width:0;top:0';document.body.appendChild(probe);
var tops=[],line0=[];
// A card taller than the screen comes to rest where its last line shows, so nothing is ever covered before it can be read.
function rest(){
 var vh=probe.offsetHeight||innerHeight,cs=getComputedStyle(root),n=function(k){return parseFloat(cs.getPropertyValue(k))};
 var t0=n('--t0'),rp=n('--rp'),st=n('--st');
 line0=cards.map(function(c,i){return t0+Math.floor(i/4)*rp+i*st});
 tops=cards.map(function(c,i){return Math.round(Math.min(t0+Math.floor(i/4)*rp+i*st,vh-c.offsetHeight-8))});
 cards.forEach(function(c,i){c.style.setProperty('--top',tops[i]+'px')});
 now();
}
var cur=-1,tick=0;
function now(){
 tick=0;var k=0,line=innerHeight*.45;
 marks.forEach(function(m,i){if(m.getBoundingClientRect().top-line0[i]<line)k=i});
 if(k===cur)return;cur=k;
 cards.forEach(function(c,i){var t=c.querySelector('.tab');if(i===k)t.setAttribute('aria-current','true');else t.removeAttribute('aria-current')});
}
addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(now)},{passive:true});
addEventListener('resize',rest);
if(window.ResizeObserver){var ro=new ResizeObserver(rest);cards.forEach(function(c){ro.observe(c)})}
rest();
// Tabbing by keyboard into a covered card brings that card up.
document.addEventListener('focusin',function(e){
 var c=e.target.closest&&e.target.closest('.card');if(!c||e.target.classList.contains('tab')||!e.target.matches(':focus-visible'))return;
 var i=cards.indexOf(c);if(i!==cur)marks[i].scrollIntoView();
});

// Services: whatever gets marked is typed onto the slip and carried to the blank card.
function services(){
 var slip=$('.slip'),ul=$('ul',slip),go=$('.go',slip);
 function set(){
  var on=[].slice.call(list.querySelectorAll('input:checked'));
  ul.textContent='';on.forEach(function(x){var li=document.createElement('li');li.textContent=x.dataset.n;ul.appendChild(li)});
  slip.classList.toggle('on',on.length>0);
  go.href='index.html'+(on.length?'?need='+on.map(function(x){return x.value}).join('.'):'')+'#yours';
 }
 list.addEventListener('change',set);addEventListener('pageshow',set);set();
}
// The blank card
function form(){
 var f=$('.yours form'),b=$('#f-b'),w=$('#f-w'),msg=$('.msg',f),tab=$('.yours .tab'),was=[$('.full',tab).textContent,$('.short',tab).textContent];
 var need=(location.search.match(/need=([\d.]+)/)||[])[1];
 if(need){var n=need.split('.').map(function(i){return jobs[i-1]}).filter(Boolean);if(n.length)w.value=n.join('; ')+'.';}
 // The tab takes the name you type.
 function name(){var v=b.value.trim();$('.full',tab).textContent=v?(v.length>24?v.slice(0,23)+'…':v):was[0];$('.short',tab).textContent=v?(v.length>9?v.slice(0,8)+'…':v):was[1]}
 b.addEventListener('input',name);name();
 var need1={n:'Neal will want to know who is asking.',r:'Leave a number or an email so he can answer.',w:'A few words will do: what it is for, and where.'};
 function test(k){var e=$('#f-'+k),bad=!e.value.trim();$('#e-'+k).textContent=bad?need1[k]:'';if(bad)e.setAttribute('aria-invalid','true');else e.removeAttribute('aria-invalid');return !bad}
 'nrw'.split('').forEach(function(k){$('#f-'+k).addEventListener('input',function(){if(this.hasAttribute('aria-invalid'))test(k)})});
 f.addEventListener('submit',function(e){e.preventDefault();msg.textContent='';
  var bad='nrw'.split('').filter(function(k){return !test(k)});
  if(bad.length){$('#f-'+bad[0]).focus();return}
  msg.textContent='This is a design preview, so nothing was sent. To reach Neal, call 770-461-5548.';
 });
}
})();
