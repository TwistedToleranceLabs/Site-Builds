(function(){
var d=document,$=function(s,r){return(r||d).querySelector(s)},$$=function(s,r){return[].slice.call((r||d).querySelectorAll(s))};
d.documentElement.classList.add('js');
/* printed once, stays printed */
$$('.kiss').forEach(function(k){k.addEventListener('animationend',function(){d.documentElement.classList.add('printed')})});
/* look it up as you type */
var q=$('#q');
if(q){
  var said=$('.said'),az=$('.az'),li=$$('.az li:not(.ini),.dep li'),plain=function(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()};
  var words=li.map(function(l){var b=$('input',l);return' '+plain(l.textContent+(b?' '+b.dataset.t+' '+b.dataset.d:''))});
  var look=function(){
    var t=plain(q.value).split(' ').filter(Boolean).map(function(w){return w.length>3?w.replace(/s$/,''):w}),n=0;
    li.forEach(function(l,i){var ok=t.every(function(w){return words[i].indexOf(' '+w)>-1||(w.length>2&&words[i].indexOf(w)>-1)});l.hidden=!ok;if(ok)n++});
    if(az)az.classList.toggle('found',!!t.length);
    d.body.classList.toggle('looking',!!t.length);
    $$('.dep').forEach(function(s){s.hidden=!$$('li',s).some(function(l){return!l.hidden})});
    if(!t.length)said.textContent='';
    else if(n)said.textContent=n===1?'1 line on the list':n+' lines on the list';
    else said.innerHTML='That is not on this list. Call the counter at <a class="tel" href="tel:+17702532630">770-253-2630</a> and ask.';
  };
  q.addEventListener('input',look);
  q.form.addEventListener('submit',function(e){e.preventDefault();look();q.blur()});
  q.addEventListener('keydown',function(e){if(e.key==='Escape'){q.value='';look()}});
  if(q.value)look();
}
/* the list for the counter */
var bl=$('#blank');
if(bl){
  var ul=$('.lines',bl),none=$('.none',bl),msg=$('.msg',bl),tally=$('.tally'),box=$$('.dep input'),keep=[$('.copy',bl),$('.print',bl),$('.clear',bl)],n=0;
  var count=function(){var c=ul.children.length;none.hidden=!!c;d.body.classList.toggle('listed',!!c);keep.forEach(function(b){b.disabled=!c});$('b',tally).textContent=c;msg.textContent=''};
  var add=function(text,b){
    var l=d.createElement('li'),s=d.createElement('span'),i=d.createElement('input'),x=d.createElement('button');n++;
    s.textContent=text;i.setAttribute('aria-label','How much: '+text);i.placeholder='how much';i.autocomplete='off';x.type='button';x.textContent='×';x.setAttribute('aria-label','Take off: '+text);
    x.addEventListener('click',function(){if(b)b.checked=false;l.remove();count()});
    l.append(s,i,x);l._b=b;ul.append(l);count();return l};
  box.forEach(function(b){b.addEventListener('change',function(){
    if(b.checked)add(b.dataset.t,b);else{$$('li',ul).forEach(function(l){if(l._b===b)l.remove()});count()}});
    if(b.checked)add(b.dataset.t,b)});
  $('.more',bl).addEventListener('submit',function(e){e.preventDefault();var w=$('#w'),v=w.value.trim();if(v){add(v);w.value=''}w.focus()});
  var text=function(){return'Materials list for Barnett & Cheeves, 770-253-2630\n\n'+$$('li',ul).map(function(l){var a=$('input',l).value.trim();return $('span',l).textContent+(a?': '+a:'')}).join('\n')};
  keep[0].addEventListener('click',function(){
    var s=text(),ok=function(){msg.textContent='Copied. Paste it in a text or read it to us.'},old=function(){var t=d.createElement('textarea');t.value=s;d.body.append(t);t.select();var did=false;try{did=d.execCommand('copy')}catch(e){}t.remove();if(did)ok();else msg.textContent='The browser would not copy it. Print it, or read it to us.'};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(ok,old);else old()});
  keep[1].addEventListener('click',function(){window.print()});
  keep[2].addEventListener('click',function(){ul.textContent='';box.forEach(function(b){b.checked=false});count();box[0].focus()});
  count();
}
})();
