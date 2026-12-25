(function(){
var $=function(s){return document.querySelector(s)},all=function(s){return [].slice.call(document.querySelectorAll(s))};
// mile markers: one per mile, standing on the center line; each opens the distance sign
var sign=$('#miles'),dlg=document.createElement('dialog');
dlg.setAttribute('aria-label','Down the road');
var copy=sign.cloneNode(true);copy.removeAttribute('id');copy.className='guide';
var close=document.createElement('button');close.type='button';close.textContent='Close';
dlg.appendChild(copy);dlg.appendChild(close);document.body.appendChild(dlg);
close.onclick=function(){dlg.close()};
dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.closest('a'))dlg.close()});
all('[data-mile]').forEach(function(s){
  var p=document.createElement('div'),a=document.createElement('a'),n=s.dataset.mile;
  p.className='post';a.href='#miles';a.innerHTML='<small>Mile</small>'+n;a.setAttribute('aria-label','Mile '+n+', open the list of miles');
  a.onclick=function(e){if(!dlg.showModal)return;e.preventDefault();
    [].forEach.call(copy.querySelectorAll('a'),function(x){x.getAttribute('href')=='#'+s.id?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current')});dlg.showModal()};
  p.appendChild(a);s.insertBefore(p,s.firstChild);
});
// the yellow plate steps aside while the painted number is on screen
var call=$('.call'),seen={};
if('IntersectionObserver' in window){
  // a clipped picture never counts as near the screen, so fetch these a little ahead by hand
  var lo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){[].forEach.call(e.target.querySelectorAll('img'),function(i){i.loading='eager'});lo.unobserve(e.target)}})},{rootMargin:'1400px 0px'});
  lo.observe($('.stage'));lo.observe($('.paint'));
  var io=new IntersectionObserver(function(es){es.forEach(function(e){seen[e.target.id]=e.isIntersecting});call.classList.toggle('off',!!(seen.num||seen.num2))},{threshold:.4});
  io.observe($('#num'));io.observe($('#num2'));
  var w=$('.paint'),po=new IntersectionObserver(function(es){if(es[0].isIntersecting){w.classList.add('on');po.disconnect()}},{threshold:.3});po.observe(w);
}else document.documentElement.classList.remove('fresh');
// the paving job: stone goes down, then the mat, and the road under the picture gets paved with it
var job=$('.pavejob'),st=$('.stage'),root=document.documentElement,tick=0;
function size(){if(root.classList.contains('pave'))st.style.setProperty('--ph',-(job.offsetTop%1000)+'px')}
function pave(){tick=0;var r=job.getBoundingClientRect(),h=st.offsetHeight,p=-r.top/(r.height-h);
  if(p<-.6||p>1.6)return;var c=function(a,b){return Math.max(0,Math.min(1,(p-a)/(b-a)))},a=c(.07,.4),b=c(.54,.92);
  st.style.setProperty('--a',a*100+'%');st.style.setProperty('--b',b*100+'%');st.style.setProperty('--by',b>0&&b<1?b*h+60+'px':b?h+200+'px':'0px');
  st.dataset.at=b>.5?3:a>.5?2:1}
if(root.classList.contains('pave')){var ask=function(){if(!tick)tick=requestAnimationFrame(pave)};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',function(){size();ask()});addEventListener('load',size);size();pave()}
// the form is a preview: it checks, then says so
var f=$('form'),said=$('.said');
f.addEventListener('submit',function(e){e.preventDefault();var bad=null;
  all('form [required]').forEach(function(i){var no=!i.value.trim()||(i.type=='tel'&&i.value.replace(/\D/g,'').length<10);i.setAttribute('aria-invalid',no);if(no&&!bad)bad=i});
  if(bad){said.textContent={name:'We need a name to ask for.',tel:'We need a phone number with the area code.',job:'Tell us a little about the job.'}[bad.name];bad.focus();return}
  said.innerHTML='This is a design preview, so nothing was sent. Call us at <a href="tel:+14045098942">404-509-8942</a>.';said.focus()});
})();
