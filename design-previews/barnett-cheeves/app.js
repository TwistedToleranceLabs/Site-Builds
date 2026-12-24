(function(){
document.documentElement.classList.add('js');
var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
var ol=document.querySelector('.stack ol');
if(ol){
  var li=[].slice.call(ol.children),who=document.querySelector('.who'),cur=null;
  var show=function(l){
    if(cur)cur.firstElementChild.classList.remove('on');cur=l;l.firstElementChild.classList.add('on');
    who.querySelector('img').src=l.querySelector('img').src;who.querySelector('b').textContent=l.dataset.n;who.querySelector('span').textContent=l.dataset.y+' years';
  };
  var rove=function(l,focus){li.forEach(function(x){x.firstElementChild.tabIndex=x===l?0:-1});if(focus)l.firstElementChild.focus()};
  li.forEach(function(l){var b=l.firstElementChild;
    b.addEventListener('click',function(){show(l);rove(l)});b.addEventListener('focus',function(){show(l)});b.addEventListener('mouseenter',function(){show(l)})});
  ol.addEventListener('keydown',function(e){
    var a=[].slice.call(ol.children),i=a.indexOf(e.target.closest('li')),k={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:a.length-1}[e.key];
    if(k===undefined||!a[k])return;e.preventDefault();rove(a[k],true)});
  rove(li[0]);show(li[0]);
  var sorts=[].slice.call(document.querySelectorAll('.sort button'));
  sorts.forEach(function(b){b.addEventListener('click',function(){
    sorts.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    var m=b.dataset.s,was=li.map(function(l){return l.offsetTop});
    li.slice().sort(function(p,q){var d=p.dataset.y-q.dataset.y,n=p.dataset.n.localeCompare(q.dataset.n);return m==='name'?(n||-d):m==='long'?(-d||n):(d||n)}).forEach(function(l){ol.appendChild(l)});
    rove(ol.firstElementChild);
    if(!still)li.forEach(function(l,i){var d=was[i]-l.offsetTop;if(d&&l.animate)l.animate([{transform:'translateY('+d+'px)'},{transform:'none'}],{duration:620,easing:'cubic-bezier(.3,0,.1,1)'})});
  })});
}
var t=document.getElementById('ticket');
if(t){
  var box=[].slice.call(document.querySelectorAll('.aisle [type=checkbox]')),lines=t.querySelector('.lines'),none=lines.innerHTML,
      copy=t.querySelector('.copy'),clr=t.querySelector('.clear'),msg=t.querySelector('.msg'),count=document.querySelector('.float b');
  var text=function(){var a='',o=[];box.forEach(function(b){if(!b.checked)return;if(b.dataset.a!==a){a=b.dataset.a;o.push((o.length?'\n':'')+a.toUpperCase())}
    var q=b.parentNode.querySelector('.q').value.trim();o.push('- '+b.dataset.t+(q?': '+q:''))});return 'Materials list for Barnett & Cheeves, 770-253-2630\n\n'+o.join('\n')};
  var draw=function(){
    var on=box.filter(function(b){return b.checked}),a='',ul;lines.innerHTML='';count.textContent=on.length;copy.disabled=clr.disabled=!on.length;msg.textContent='';
    if(!on.length){lines.innerHTML=none;return}
    on.forEach(function(b){if(b.dataset.a!==a){a=b.dataset.a;var h=document.createElement('h3');h.textContent=a;lines.appendChild(h);ul=document.createElement('ul');lines.appendChild(ul)}
      var l=document.createElement('li'),s=document.createElement('span'),q=document.createElement('b');s.textContent=b.dataset.t;q.textContent=b.parentNode.querySelector('.q').value;l.appendChild(s);l.appendChild(q);ul.appendChild(l)});
  };
  box.forEach(function(b){b.addEventListener('change',draw);b.parentNode.querySelector('.q').addEventListener('input',draw)});
  copy.addEventListener('click',function(){
    var s=text(),ok=function(){msg.textContent='Copied. Paste it in a text or read it to us at 770-253-2630.'};
    var old=function(){var x=document.createElement('textarea');x.value=s;document.body.appendChild(x);x.select();document.execCommand('copy');x.remove();ok()};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(ok,old);else old();
  });
  clr.addEventListener('click',function(){box.forEach(function(b){b.checked=false;b.parentNode.querySelector('.q').value=''});draw();box[0].focus()});
  draw();
}
var f=document.querySelector('form');
if(f)f.addEventListener('submit',function(e){
  e.preventDefault();var bad=null;
  f.querySelectorAll('[required]').forEach(function(i){var x=!i.value.trim();i.setAttribute('aria-invalid',x);if(x&&!bad)bad=i});
  var m=f.querySelector('.msg');
  if(bad){m.className='msg';m.textContent='Please fill in: '+f.querySelector('label[for='+bad.id+']').textContent;bad.focus();return}
  m.className='msg ok';m.textContent='This is a design preview, so nothing was sent. Call the counter at 770-253-2630.';
});
})();
