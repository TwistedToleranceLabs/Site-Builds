const c=document.querySelector('.clk'),t=document.querySelector('.t'),h=document.querySelector('.clk h1'),S=[[0,'Your back door just opened.'],[4,'You didn’t open it.'],[8,'The signal’s already left the house.'],[13,'You’re looking for your phone.'],[19,'Somebody is looking at your address.'],[25,'They’re dialing.'],[30,'And that’s your phone ringing.']];let s,iv;
function go(){clearInterval(iv);s=0;c.classList.remove('ok');tick();iv=setInterval(()=>{s++;tick()},1000)}
function tick(){t.textContent='0:'+String(s).padStart(2,'0');const m=S.filter(a=>a[0]<=s).pop()[1];if(h.textContent!=m)h.textContent=m;if(s>=30){c.classList.add('ok');clearInterval(iv)}}
document.querySelector('.b button').onclick=go;go();
