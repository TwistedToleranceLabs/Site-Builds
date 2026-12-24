(function(){
document.documentElement.classList.add('js');
var cut=document.querySelector('.cut'),steps=[].slice.call(document.querySelectorAll('.step')),tabs=[].slice.call(document.querySelectorAll('.stick nav a')),now=0;
function set(n){if(n===now)return;now=n;cut.setAttribute('data-s',n);tabs.forEach(function(t){t.dataset.n==n?t.setAttribute('aria-current','step'):t.removeAttribute('aria-current')})}
function look(){var n=1,phone=innerWidth<=820,y=phone?innerHeight*.62:innerHeight*.5;steps.forEach(function(s){if(s.getBoundingClientRect().top<y)n=+s.dataset.n});set(n)}
var q=false;addEventListener('scroll',function(){if(!q){q=true;requestAnimationFrame(function(){q=false;look()})}},{passive:true});addEventListener('resize',look);look();
document.querySelector('.stick nav').addEventListener('keydown',function(e){var i=tabs.indexOf(document.activeElement),d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d&&tabs[i+d]){e.preventDefault();tabs[i+d].focus();tabs[i+d].click()}});
var L=document.getElementById('yl'),W=document.getElementById('yw'),T=document.getElementById('yt'),ya=document.querySelector('.ya'),words=['','one truck','two trucks','three trucks','four trucks','five trucks','six trucks','seven trucks','eight trucks','nine trucks'];
function yards(){var l=+L.value,w=+W.value,t=+T.value,ok=l>0&&w>0&&t>0,y=l*w*t/12/27;ya.querySelector('.btn').disabled=!ok;
if(!ok){ya.querySelector('.out b').textContent='0';ya.querySelector('.say').textContent='Fill in all three numbers.';return}
ya.querySelector('.out b').textContent=y>=1000?Math.round(y).toLocaleString('en-US'):y.toFixed(1);var n=Math.ceil(y/10);
ya.querySelector('.say').textContent='That is about '+(words[n]||n.toLocaleString('en-US')+' trucks')+' at ten yards each, before waste.';
var k=Math.min(330/l,300/w),a=Math.max(l*k,14),d=Math.max(w*k,14),h=Math.min(Math.max(t*1.9,5),70),dx=d*.68,dy=d*.43,x=(600-a-dx)/2,b=258-h,m=(258-h-dy);b-=Math.max(0,m/2);
ya.querySelector('.yt').setAttribute('d','M'+x+' '+b+'l'+dx+' '+-dy+'h'+a+'l'+-dx+' '+dy+'z');ya.querySelector('.yr').setAttribute('d','M'+(x+a)+' '+b+'l'+dx+' '+-dy+'v'+h+'l'+-dx+' '+dy+'z');ya.querySelector('.yf').setAttribute('d','M'+x+' '+b+'h'+a+'v'+h+'h'+-a+'z')}
[L,W,T].forEach(function(i){i.addEventListener('input',yards)});yards();
ya.querySelector('.btn').addEventListener('click',function(){var s=document.getElementById('a5');s.value='Slab, '+L.value+' ft x '+W.value+' ft x '+T.value+' in, about '+ya.querySelector('.out b').textContent+' cubic yards.\n'+s.value.replace(/^Slab, .*cubic yards\.\n?/,'');document.getElementById('bid').scrollIntoView();document.getElementById('a1').focus({preventScroll:true})});
var f=document.querySelector('form');
f.addEventListener('submit',function(e){e.preventDefault();var bad;f.querySelectorAll('[required]').forEach(function(i){var x=!i.value.trim();i.setAttribute('aria-invalid',x);if(x&&!bad)bad=i});
var m=f.querySelector('.msg');if(bad){m.className='msg';m.textContent='Please fill in: '+f.querySelector('label[for='+bad.id+']').textContent;bad.focus();return}
m.className='msg ok';m.textContent='This is a design preview, so nothing was sent. Call 770-630-7820.'});
})();
