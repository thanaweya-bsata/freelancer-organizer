(function(){
var K=window.K,N=K.N,rnd=K.rnd,pick=K.pick,sh=K.shuffle,$=K.$||function(s){return document.querySelector(s)};
var st=document.createElement('style');st.textContent='.mgrid{display:grid;gap:10px;width:100%;max-width:380px;margin:0 auto}.mc{aspect-ratio:1;border:0;border-radius:20px;background:linear-gradient(160deg,#a58bff,#6a4cf0);box-shadow:0 6px 0 #4a34b8;color:#fff;font:inherit;font-size:44px;font-weight:900;display:flex;align-items:center;justify-content:center;padding:6px;transition:transform .25s}.mc.on{background:#fff;box-shadow:0 6px 0 rgba(0,0,0,.2);animation:okp .35s}.mc.dn{background:#b8f2c4;box-shadow:0 6px 0 #4cb86d}.mc svg{width:100%;height:100%}.bub{position:absolute;width:78px;height:78px;border-radius:50%;transition:transform linear;border:0;box-shadow:inset -8px -8px 14px rgba(0,0,0,.18),inset 8px 8px 14px rgba(255,255,255,.5)}.bub.pop{transition:transform .2s,opacity .2s!important;transform:scale(1.6)!important;opacity:0}.pad{border:0;border-radius:28px;min-height:120px;transition:filter .15s,transform .15s;filter:brightness(.62);box-shadow:0 7px 0 rgba(0,0,0,.25)}.pad.lit{filter:brightness(1.25);transform:scale(1.05)}.pz{border:0;padding:0;border-radius:10px;overflow:hidden;background:linear-gradient(160deg,#e8f6ff,#fff3d9);box-shadow:0 4px 0 rgba(0,0,0,.2)}.pz.sel{outline:5px solid #ffc21f;transform:scale(.94)}.pz.dn{box-shadow:0 0 0 3px #4cb86d}';document.head.appendChild(st);
function wrap(s){return '<div style="position:absolute;inset:0">'+s.replace('<svg ','<svg style="width:100%;height:100%" ')+'</div>'}
function reg(id,name,theme,main,col,ic,run){K.reg({id:id,name:name,theme:theme,main:main,col:col,icon:function(){return wrap(ic())},run:run})}
function stars(m,a,b){return m<=a?3:m<=b?2:1}
// memory
reg('memory','Memory','pink','#ff5e9a','linear-gradient(160deg,#ff9ac4,#e0407a)',function(){return K.animal(0)},function(id,l){
 var n=[2,3,4,6,8][l],cols=n===2?2:n===3?3:4;
 K.frame(id,l,'Find all the matching pairs');
 var cards=[];for(var i=0;i<n;i++){cards.push(i,i)}cards=sh(cards);var an=sh([0,1,2,3,4,5,6,7,8,9,10,11]);
 var h='<div class="mgrid" style="grid-template-columns:repeat('+cols+',1fr)">';cards.forEach(function(c,i){h+='<button class="mc" data-i="'+i+'">?</button>'});$('#stage').innerHTML=h+'</div>';
 var open=[],lock=false,moves=0,done=0,bs=document.querySelectorAll('.mc');
 bs.forEach(function(b){b.onclick=function(){var i=+b.getAttribute('data-i');if(lock||b.classList.contains('on')||b.classList.contains('dn'))return;
  b.classList.add('on');b.innerHTML=K.animal(an[cards[i]]);K.sTap();open.push(i);
  if(open.length===2){moves++;lock=true;var a=open[0],c=open[1];
   if(cards[a]===cards[c]){K.later(function(){[a,c].forEach(function(x){bs[x].className='mc dn'});K.sOk();K.react(true);done++;K.setProg(done/n);open=[];lock=false;if(done===n)K.later(function(){K.finish(id,l,stars(moves,n+Math.ceil(n/2),n*2+2))},700)},450)}
   else K.later(function(){[a,c].forEach(function(x){bs[x].className='mc';bs[x].textContent='?'});K.sBad();open=[];lock=false},900)}}});
});
// focus bubbles
reg('focus','Focus','blue','#2d8cff','linear-gradient(160deg,#6cc6ff,#2d78f0)',function(){return '<div style="position:absolute;left:10%;top:25%;width:42%;height:60%;border-radius:50%;background:#ff6fa8"></div><div style="position:absolute;left:48%;top:10%;width:36%;height:50%;border-radius:50%;background:#ffd21f"></div>'},function(id,l){
 var goal=[5,6,7,8,10][l],gap=[1000,900,800,700,620][l],dur=[7,6.5,6,5.5,5][l],tc=CS(),hits=0,miss=0,cols=K.COLORS.slice(0,5);
 function CS(){return pick(K.COLORS.slice(0,5))}
 K.frame(id,l,'Pop only the '+tc.n+' bubbles');
 $('#stage').innerHTML='<div id="fz" style="position:absolute;inset:0;overflow:hidden"></div>';
 function spawn(){var fz=$('#fz');if(!fz)return;var H=fz.clientHeight,W=fz.clientWidth;var c=rnd(2)?tc:pick(cols);
  var b=document.createElement('button');b.className='bub';b.style.cssText='left:'+rnd(Math.max(1,W-80))+'px;top:'+H+'px;background:'+c.c;fz.appendChild(b);
  setTimeout(function(){b.style.transitionDuration=dur+'s';b.style.transform='translateY(-'+(H+90)+'px)'},30);
  b.onpointerdown=function(e){e.preventDefault();if(b.classList.contains('pop'))return;b.classList.add('pop');
   if(c===tc){hits++;K.sPop();K.setProg(hits/goal);if(hits>=goal){K.later(function(){K.finish(id,l,miss<=1?3:miss<=4?2:1)},400);return}}else{miss++;K.sBad();K.react(false)}
   setTimeout(function(){b.remove()},250)};
  K.later(function(){b.remove()},dur*1000+300);
  K.later(spawn,gap)}
 K.later(spawn,500);
});
// simon
reg('simon','Simon Says','orange','#ff8c1a','linear-gradient(160deg,#ffb04d,#f0602e)',function(){return '<div style="position:absolute;left:8%;top:8%;width:40%;height:40%;border-radius:12px;background:#ee3b3b"></div><div style="position:absolute;right:8%;top:8%;width:40%;height:40%;border-radius:12px;background:#2d8cff"></div><div style="position:absolute;left:8%;bottom:8%;width:40%;height:40%;border-radius:12px;background:#34b84a"></div><div style="position:absolute;right:8%;bottom:8%;width:40%;height:40%;border-radius:12px;background:#ffd21f"></div>'},function(id,l){
 var C=['#ee3b3b','#2d8cff','#34b84a','#ffd21f'],F=[330,440,550,660],len=l+2,rounds=3,rd=0,mist=0,seq,pos,input=false;
 K.frame(id,l,'Watch, then repeat');
 $('#stage').innerHTML='<div class="mgrid" style="grid-template-columns:1fr 1fr;max-width:320px">'+C.map(function(c,i){return '<button class="pad" data-i="'+i+'" style="background:'+c+'"></button>'}).join('')+'</div>';
 var pads=document.querySelectorAll('.pad');
 function flash(i){pads[i].classList.add('lit');K.tone(F[i],.3,'sine',.25);K.later(function(){pads[i].classList.remove('lit')},320)}
 function show(){input=false;K.setPrompt('Watch');pos=0;seq.forEach(function(s,i){K.later(function(){flash(s)},700+i*650)});K.later(function(){input=true;K.setPrompt('Your turn!')},700+seq.length*650)}
 function newRound(){seq=[];for(var i=0;i<len;i++)seq.push(rnd(4));show()}
 pads.forEach(function(p,i){p.onpointerdown=function(){if(!input)return;flash(i);
  if(i===seq[pos]){pos++;if(pos===seq.length){input=false;rd++;K.setProg(rd/rounds);K.sOk();K.react(true);if(rd>=rounds)K.later(function(){K.finish(id,l,mist<=1?3:mist<=3?2:1)},900);else K.later(newRound,1400)}}
  else{mist++;input=false;K.sBad();K.react(false);K.later(show,1500)}}});
 K.later(newRound,500);
});
// jigsaw
reg('puzzle','Jigsaw','green','#16a85a','linear-gradient(160deg,#6be08a,#0f9d6a)',function(){return '<div style="position:absolute;inset:10%;display:grid;grid-template-columns:1fr 1fr;gap:3px"><div style="background:#ffd21f;border-radius:8px"></div><div style="background:#ff8c1a;border-radius:8px"></div><div style="background:#2d8cff;border-radius:8px"></div><div style="background:#34b84a;border-radius:8px"></div></div>'},function(id,l){
 var G=[[2,2],[2,2],[3,2],[3,3],[4,3]][l],cols=G[0],rows=G[1],t=rnd(12),src=K.animal(t),total=cols*rows,moves=0,sel=-1;
 K.frame(id,l,'Put the pieces in place');
 function tile(i){var cx=i%cols,cy=Math.floor(i/cols);return src.replace(/viewBox="[^"]*"/,'viewBox="'+(cx*100/cols)+' '+(cy*100/rows)+' '+(100/cols)+' '+(100/rows)+'"').replace('<svg ','<svg style="width:100%;height:100%;display:block" ')}
 var ord;do{ord=sh(Array.apply(null,Array(total)).map(function(_,i){return i}))}while(ord.every(function(v,i){return v===i}));
 $('#stage').innerHTML='<div style="width:64px;height:64px;background:#fff;border-radius:12px;padding:3px;box-shadow:0 4px 0 rgba(0,0,0,.2)">'+src+'</div><div class="mgrid" id="pz" style="grid-template-columns:repeat('+cols+',1fr);gap:4px;max-width:'+(cols>3?340:300)+'px"></div>';
 function render(){var h='';ord.forEach(function(v,i){h+='<button class="pz'+(i===sel?' sel':'')+(v===i?' dn':'')+'" data-i="'+i+'" style="aspect-ratio:'+(rows/cols)+'">'+tile(v)+'</button>'});$('#pz').innerHTML=h;
  document.querySelectorAll('.pz').forEach(function(b){b.onclick=function(){var i=+b.getAttribute('data-i');K.sTap();if(sel<0){sel=i;render();return}if(sel===i){sel=-1;render();return}
   var tmp=ord[sel];ord[sel]=ord[i];ord[i]=tmp;sel=-1;moves++;render();var ok=ord.filter(function(v,j){return v===j}).length;K.setProg(ok/total);
   if(ok===total){K.sOk();K.later(function(){K.finish(id,l,stars(moves,total,total*2))},800)}}})}
 render();
});
})();
