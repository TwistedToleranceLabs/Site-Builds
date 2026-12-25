(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)'),table=$('#table'),sets=$('#sets'),sum=$('.sum'),jobs=$$('#table .job:not(.sum)'),all=[...jobs,...$$('.set',sets)];
const after=()=>[...$$('.job'),$('#sets h3'),...$$('main>.sheet:not(.first,#jobs)')];
const ease='cubic-bezier(.2,.8,.2,1)';
// Measure, change, measure again, then slide everything from where it was.
function move(change,ms){
  if(still.matches){change();return}
  const els=after(),was=new Map(els.map(e=>[e,e.hidden||!e.getClientRects().length?null:e.getBoundingClientRect().top]));
  els.forEach(e=>e.getAnimations().forEach(a=>a.id==='move'&&a.cancel()));
  change();
  const H=innerHeight;
  for(const [e,t] of was){
    if(!e.getClientRects().length)continue;
    const n=e.getBoundingClientRect().top;
    if(t===null){if(n<H)e.animate([{opacity:0},{opacity:1}],{duration:260,id:'move'});continue}
    const d=t-n;
    if(Math.abs(d)<1||(n>H&&t>H)||(n<-H&&t<-H))continue;
    e.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:ms,easing:ease,id:'move'});
  }
}
// Open and close a line
function set(job,open){job.classList.toggle('open',open);$('[aria-expanded]',job).setAttribute('aria-expanded',open)}
function toggle(job){
  const open=!job.classList.contains('open');
  move(()=>set(job,open),480);
}
all.filter(j=>$('[aria-expanded]',j)).forEach(j=>{
  set(j,false);
  $('.line',j).addEventListener('click',()=>{if(!String(getSelection()))toggle(j)});
});
set($('.set',sets),true);
// Sort
let key='size',dir=-1,kind='all';
const val={size:j=>+j.dataset.size,name:j=>j.dataset.name,place:j=>j.dataset.place};
const cmp=(a,b)=>typeof a==='string'?a.localeCompare(b):a-b;
function order(){
  const s=[...jobs].sort((a,b)=>{
    if(key==='size'){const A=+a.dataset.size,B=+b.dataset.size;if(!A||!B)return(!A)-(!B)}
    return dir*cmp(val[key](a),val[key](b))||jobs.indexOf(a)-jobs.indexOf(b)});
  s.forEach(j=>table.insertBefore(j,sum));
}
const label={size:['smallest first','largest first'],name:['by job, A to Z','by job, Z to A'],place:['by place, A to Z','by place, Z to A']};
const say=t=>{$('#say').textContent=t};
$$('[data-key]').forEach(h=>$('button',h).addEventListener('click',()=>{
  const k=h.dataset.key;
  dir=k===key?-dir:k==='size'?-1:1;key=k;
  $$('[data-key]').forEach(x=>x===h?x.setAttribute('aria-sort',dir>0?'ascending':'descending'):x.removeAttribute('aria-sort'));
  const f=document.activeElement;move(order,520);f&&f.focus({preventScroll:true});
  say('Sorted '+label[k][dir>0?0:1]+'.');
}));
// Filter
const fig=(n,u)=>`<span><span class="n">${n.toLocaleString('en-US')}</span><span class="u">${u}</span></span>`;
$$('[data-f]').forEach(b=>b.addEventListener('click',()=>{
  kind=b.dataset.f;
  $$('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  move(()=>{
    jobs.forEach(j=>j.hidden=kind!=='all'&&j.dataset.kind!==kind);sets.hidden=kind==='commercial';
    const on=jobs.filter(j=>!j.hidden),t=u=>on.reduce((n,j)=>n+(j.dataset.unit===u?+j.dataset.size:0),0),m=on.filter(j=>+j.dataset.size).length,c=on.length-m;
    $('#cnt').textContent=[m&&m+' measured jobs',c&&c+' communities'].filter(Boolean).join(', ');
    $('#tot').innerHTML=t('SF')?fig(t('SF'),'SF')+fig(t('LF'),'LF'):'';
  },420);
  say('Showing '+$('#cnt').textContent+'.');
}));
// The next line: size and yards
const z=$('#z'),un=$('#un'),calc=$('#calc'),idle=calc.textContent;
const num=()=>+z.value.replace(/\D/g,'');
function work(){
  const n=num();z.value=n?n.toLocaleString('en-US'):'';
  z.classList.toggle('long',z.value.length>6);
  if(!n){calc.textContent=idle;return}
  const y=v=>`<b>${Math.max(1,Math.round(v)).toLocaleString('en-US')}</b>`;
  calc.innerHTML=un.value==='SF'?`At four inches that’s about ${y(n/3/27)} cubic yards, at six inches ${y(n/2/27)}, before waste.`:`As an eight-inch wall eight feet high, that’s about ${y(n*8*2/3/27)} cubic yards, before footing and waste.`;
}
z.addEventListener('input',work);un.addEventListener('change',work);
$$('[data-bid]').forEach(b=>b.addEventListener('click',()=>{
  const [n,u]=b.dataset.bid.split(',');un.value=u;z.value=n;work();
  $('[name=k][value=Commercial]').checked=true;
  $('#bid').scrollIntoView({behavior:still.matches?'auto':'smooth'});$('#j').focus({preventScroll:true});
}));
// Request
const form=$('form'),done=$('.done');
const err=(i,t)=>{$('#'+i+'-e').textContent=t;$('#'+i).setAttribute('aria-invalid',!!t);return t};
form.addEventListener('submit',e=>{
  e.preventDefault();done.textContent='';
  const p=$('#p').value.replace(/\D/g,''),m=$('#e').value.trim();
  const a=err('n',$('#n').value.trim()?'':'We need a name to call back.');
  const c=err('p',p.length>=10||/^\S+@\S+\.\S+$/.test(m)?'':'Leave a phone number or an email.');
  if(a||c){$(a?'#n':'#p').focus();return}
  done.innerHTML='This is a design preview, so nothing was sent. For a bid, call <a href="tel:+14044340423">404-434-0423</a>.';done.focus();
});
['n','p','e'].forEach(i=>$('#'+i).addEventListener('input',()=>err(i==='n'?'n':'p','')));
// Which column we are under
const nav=$$('.cols a[href^="#"]'),secs=nav.map(a=>$(a.hash));
let q=0;const mark=()=>{q=0;let c=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)c=i});if(scrollY<40)c=-1;nav.forEach((a,i)=>i===c?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))};
addEventListener('scroll',()=>{q||(q=requestAnimationFrame(mark))},{passive:true});mark();
})();
