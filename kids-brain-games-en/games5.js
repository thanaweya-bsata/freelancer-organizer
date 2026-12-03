(function(){
var K=window.K,N=K.N,rnd=K.rnd,pick=K.pick,sh=K.shuffle,t=K.t,$=K.$||function(s){return document.querySelector(s)};
function wrapi(s){return '<div style="position:absolute;inset:0">'+s.replace('<svg ','<svg style="width:100%;height:100%" ')+'</div>'}
function reg(id,cat,name,theme,main,col,ic,run){K.reg({id:id,cat:cat,name:name,theme:theme,main:main,col:col,icon:function(){return wrapi(ic())},run:run})}
function nums(c,pool){return K.opts(c,pool.filter(function(x){return x>=0&&x!==c})).map(function(x){return{h:N(x),ok:x===c}})}
function txt(x){return '<span style="font-size:26px">'+x+'</span>'}
var PAL=['#ee3b3b','#2d8cff','#34b84a','#ff8c1a','#9b4dde','#ff6fa8'];
function stars(m,a,b){return m<=a?3:m<=b?2:1}
function svgi(x){return '<svg viewBox="0 0 100 100">'+x+'</svg>'}
function dot(c,s){return '<div style="width:'+(s||70)+'px;height:'+(s||70)+'px;border-radius:50%;background:'+c+';box-shadow:inset 0 -6px 0 rgba(0,0,0,.2),inset 6px 6px 10px rgba(255,255,255,.4)"></div>'}
var st=document.createElement('style');st.textContent='.dp{width:64px;height:64px;border:0;border-radius:18px;background:rgba(255,255,255,.9);box-shadow:0 5px 0 rgba(0,0,0,.2);font:inherit;font-size:30px;font-weight:900;color:#5a2ec7}.dp:active{transform:translateY(3px)}.key{border:0;border-radius:0 0 16px 16px;min-height:150px;flex:1;box-shadow:inset 0 -10px 0 rgba(0,0,0,.2),0 4px 0 rgba(0,0,0,.2);transition:filter .12s,transform .12s;filter:brightness(.8)}.key.lit{filter:brightness(1.3);transform:translateY(5px)}.sq{aspect-ratio:1;border:0;border-radius:14px;background:#fff;box-shadow:0 4px 0 rgba(0,0,0,.2);padding:4px;font:inherit;font-size:40px;font-weight:900;color:#8d6bff}.sq svg{width:100%;height:100%}.sq.sel{outline:5px solid #ffc21f}.sq.fx{background:#e6dcff}.sq.bad{animation:shake .35s}';document.head.appendChild(st);
// 36 colour mixing
var MX=[{a:['Red','أحمر','#ee3b3b'],b:['Yellow','أصفر','#ffd21f'],r:['Orange','برتقالي','#ff8c1a']},{a:['Blue','أزرق','#2d8cff'],b:['Yellow','أصفر','#ffd21f'],r:['Green','أخضر','#34b84a']},{a:['Red','أحمر','#ee3b3b'],b:['Blue','أزرق','#2d8cff'],r:['Purple','بنفسجي','#9b4dde']},{a:['Red','أحمر','#ee3b3b'],b:['White','أبيض','#ffffff'],r:['Pink','وردي','#ff9ac4']},{a:['Blue','أزرق','#2d8cff'],b:['White','أبيض','#ffffff'],r:['Light Blue','أزرق فاتح','#8fd0ff']},{a:['Yellow','أصفر','#ffd21f'],b:['Blue','أزرق','#2d8cff'],r:['Green','أخضر','#34b84a']}];
reg('mix','shp',t('خلط الألوان','Color Mixing'),'pink','#e84a8a','linear-gradient(160deg,#ff9ac4,#e0407a)',function(){return svgi('<circle cx="34" cy="40" r="26" fill="#ee3b3b" opacity=".9"/><circle cx="66" cy="40" r="26" fill="#ffd21f" opacity=".85"/><circle cx="50" cy="66" r="26" fill="#2d8cff" opacity=".8"/>')},function(id,l){
 K.qEngine(id,l,function(l){var m=pick(MX.slice(0,l<2?3:6)),rev=l>=3&&rnd(2),nm=function(x){return t(x[1],x[0])};
  if(!rev){var oo=K.opts(m,MX.slice(0,6).filter(function(x,i,a){return a.findIndex(function(y){return y.r[0]===x.r[0]})===i}));
   var v='<div style="display:flex;align-items:center;gap:10px;direction:ltr">'+dot(m.a[2],80)+'<span class="plus">+</span>'+dot(m.b[2],80)+'<span class="eq">=</span><span class="eq">?</span></div>';
   return{p:t('ماذا ينتج من خلط اللونين؟','What color do you get?'),v:v,o:oo.map(function(x){return{h:dot(x.r[2],64),ok:x.r[0]===m.r[0]}})}}
  var pool=MX.filter(function(x){return x.r[0]!==m.r[0]}),o2=sh([m].concat(sh(pool).slice(0,2)));
  return{p:t('أي لونين يصنعان ','Which two colors make ')+nm(m.r),v:'<div style="display:flex;justify-content:center">'+dot(m.r[2],100)+'</div>',o:o2.map(function(x){return{h:'<div style="display:flex;gap:4px;direction:ltr">'+dot(x.a[2],44)+dot(x.b[2],44)+'</div>',ok:x===m}})}},7)});
// 37 shape count
reg('scount','shp',t('عدّ الأشكال','Shape Count'),'orange','#ff9f1c','linear-gradient(160deg,#ffd45c,#f08a00)',function(){return K.shape('triangle','#ee3b3b')+'<div style="position:absolute;left:46%;top:40%;width:44%;height:44%">'+K.shape('circle','#2d8cff')+'</div><div style="position:absolute;left:0;top:46%;width:40%;height:40%">'+K.shape('square','#34b84a')+'</div>'},function(id,l){
 K.qEngine(id,l,function(l){var kinds=sh(K.SHAPES.slice(0,6)).slice(0,[2,3,3,4,4][l]),tot=[6,8,10,12,15][l],list=[];for(var i=0;i<tot;i++)list.push(pick(kinds));var tg=pick(kinds),n=list.filter(function(x){return x===tg}).length;
  if(n===0){list[0]=tg;n=1}
  var v='<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:320px">'+list.map(function(s,i){return '<div style="width:46px;height:46px;transform:rotate('+(rnd(40)-20)+'deg)">'+K.shape(s.k,PAL[(i*5+kinds.indexOf(s)*2)%6])+'</div>'}).join('')+'</div>';
  return{p:t('كم عدد ','How many ')+t(tg.n,tg.n+'s')+'?',v:v,o:nums(n,[n-1,n+1,n+2,n-2])}},7)});
// 38 sizes
reg('sizes','shp',t('الكبير والصغير','Big and Small'),'green','#27ae60','linear-gradient(160deg,#6be08a,#0f9d6a)',function(){return '<div style="position:absolute;left:4%;bottom:6%;width:62%;height:78%">'+K.animal(0)+'</div><div style="position:absolute;right:4%;bottom:6%;width:30%;height:38%">'+K.animal(0)+'</div>'},function(id,l){
 K.qEngine(id,l,function(l){var n=l<2?3:4,a=rnd(12),sz=[];var tr=0;while(sz.length<n){var x=34+rnd(60);if(++tr>200){sz=[];tr=0;continue}if(sz.every(function(y){return Math.abs(y-x)>(l>=3?9:13)}))sz.push(x)}
  var ord=sz.slice().sort(function(a,b){return a-b}),mode=l<2?(rnd(2)?'max':'min'):['max','min','second'][rnd(3)],r=mode==='max'?ord[n-1]:mode==='min'?ord[0]:ord[n-2];
  var P={max:t('اضغط على الأكبر','Tap the BIGGEST'),min:t('اضغط على الأصغر','Tap the SMALLEST'),second:t('اضغط على ثاني أكبر واحد','Tap the 2nd biggest')};
  return{p:P[mode],o:sz.map(function(s){return{h:'<div style="width:'+s+'px;height:'+s+'px">'+K.animal(a)+'</div>',ok:s===r}})}},7)});
// 39 maze
reg('maze','adv',t('المتاهة','Maze Runner'),'purple','#7a4cf0','linear-gradient(160deg,#a58bff,#5b3be0)',function(){return svgi('<rect x="8" y="8" width="84" height="84" rx="10" fill="#fff" opacity=".9"/><path d="M8 34 H56 M34 56 H92 M56 56 V78 M20 78 H34" stroke="#7a4cf0" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="20" cy="20" r="8" fill="#ff8a1f"/><polygon points="76,66 76,84 90,75" fill="#34b84a"/>')},function(id,l){
 var n=[5,6,7,8,9][l],needKey=l>=2,cell=[],i,j;
 for(i=0;i<n*n;i++)cell.push({w:[1,1,1,1],v:0});
 (function carve(){var stack=[0];cell[0].v=1;while(stack.length){var c=stack[stack.length-1],x=c%n,y=Math.floor(c/n),nb=[];if(y>0&&!cell[c-n].v)nb.push([c-n,0,2]);if(x<n-1&&!cell[c+1].v)nb.push([c+1,1,3]);if(y<n-1&&!cell[c+n].v)nb.push([c+n,2,0]);if(x>0&&!cell[c-1].v)nb.push([c-1,3,1]);
  if(!nb.length){stack.pop();continue}var q=pick(nb);cell[c].w[q[1]]=0;cell[q[0]].w[q[2]]=0;cell[q[0]].v=1;stack.push(q[0])}})();
 var px=0,py=0,hasKey=!needKey,kx=rnd(n-2)+1,ky=rnd(n-2)+1,moves=0;
 K.frame(id,l,needKey?t('خذ المفتاح ثم اذهب إلى الباب','Grab the key, then reach the door'):t('اوصل إلى العلم','Reach the flag'));
 $('#stage').innerHTML='<canvas id="mz" style="touch-action:none;border-radius:18px;background:#fff;box-shadow:0 6px 0 rgba(0,0,0,.2)"></canvas><div style="display:grid;grid-template-columns:repeat(3,64px);gap:6px;direction:ltr"><span></span><button class="dp" data-d="0">▲</button><span></span><button class="dp" data-d="3">◀</button><button class="dp" data-d="2">▼</button><button class="dp" data-d="1">▶</button></div>';
 var cv=$('#mz'),S=Math.min(330,$('#stage').clientWidth-10,Math.max(220,$('#stage').clientHeight-200));S=Math.floor(S/n)*n;cv.width=cv.height=S;cv.style.width=cv.style.height=S+'px';var cs=S/n,ctx=cv.getContext('2d');
 function draw(){ctx.clearRect(0,0,S,S);for(var y=0;y<n;y++)for(var x=0;x<n;x++){ctx.fillStyle=(x+y)%2?'#f3ecff':'#fff';ctx.fillRect(x*cs,y*cs,cs,cs)}
  ctx.strokeStyle='#5a2ec7';ctx.lineWidth=Math.max(4,cs/9);ctx.lineCap='round';ctx.beginPath();
  for(var c=0;c<n*n;c++){var x0=(c%n)*cs,y0=Math.floor(c/n)*cs,w=cell[c].w;if(w[0]){ctx.moveTo(x0,y0);ctx.lineTo(x0+cs,y0)}if(w[1]){ctx.moveTo(x0+cs,y0);ctx.lineTo(x0+cs,y0+cs)}if(w[2]){ctx.moveTo(x0,y0+cs);ctx.lineTo(x0+cs,y0+cs)}if(w[3]){ctx.moveTo(x0,y0);ctx.lineTo(x0,y0+cs)}}ctx.stroke();
  var gx=(n-1)*cs,gy=(n-1)*cs;ctx.fillStyle=hasKey?'#34b84a':'#999';ctx.fillRect(gx+cs*.3,gy+cs*.15,cs*.08,cs*.7);ctx.beginPath();ctx.moveTo(gx+cs*.38,gy+cs*.15);ctx.lineTo(gx+cs*.8,gy+cs*.32);ctx.lineTo(gx+cs*.38,gy+cs*.5);ctx.fill();
  if(!hasKey){ctx.fillStyle='#ffc21f';ctx.beginPath();ctx.arc(kx*cs+cs*.4,ky*cs+cs*.5,cs*.18,0,6.3);ctx.fill();ctx.fillRect(kx*cs+cs*.5,ky*cs+cs*.46,cs*.3,cs*.08)}
  var cx=px*cs+cs/2,cy=py*cs+cs/2;ctx.fillStyle='#ff8a3d';ctx.beginPath();ctx.arc(cx,cy,cs*.32,0,6.3);ctx.fill();ctx.beginPath();ctx.moveTo(cx-cs*.3,cy-cs*.15);ctx.lineTo(cx-cs*.26,cy-cs*.45);ctx.lineTo(cx-cs*.05,cy-cs*.28);ctx.moveTo(cx+cs*.3,cy-cs*.15);ctx.lineTo(cx+cs*.26,cy-cs*.45);ctx.lineTo(cx+cs*.05,cy-cs*.28);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx-cs*.12,cy-cs*.04,cs*.08,0,6.3);ctx.arc(cx+cs*.12,cy-cs*.04,cs*.08,0,6.3);ctx.fill();ctx.fillStyle='#222';ctx.beginPath();ctx.arc(cx-cs*.12,cy-cs*.04,cs*.04,0,6.3);ctx.arc(cx+cs*.12,cy-cs*.04,cs*.04,0,6.3);ctx.fill()}
 function mv(d){var c=py*n+px;if(cell[c].w[d]){K.sBad();return}if(d===0)py--;else if(d===1)px++;else if(d===2)py++;else px--;moves++;K.sTap();
  if(!hasKey&&px===kx&&py===ky){hasKey=true;K.sCoin();K.setPrompt(t('أحسنت! الآن إلى الباب','Got it! Now the door'))}
  draw();K.setProg((px+py)/(2*n-2));if(px===n-1&&py===n-1){if(hasKey){K.sOk();K.later(function(){K.finish(id,l,moves<=n*n*0.9?3:moves<=n*n*1.6?2:1)},500)}else{K.sBad();K.setPrompt(t('تحتاج المفتاح أولًا','You need the key first'))}}}
 document.querySelectorAll('.dp').forEach(function(b){b.onpointerdown=function(e){e.preventDefault();mv(+b.getAttribute('data-d'))}});
 var kd=function(e){var m={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key];if(m!==undefined){e.preventDefault();mv(m)}};document.addEventListener('keydown',kd);K.onClear(function(){document.removeEventListener('keydown',kd)});
 var sx,sy;cv.onpointerdown=function(e){sx=e.clientX;sy=e.clientY};cv.onpointerup=function(e){var dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;mv(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0))};
 draw()});
// 40 rocket
reg('rocket','adv',t('الصاروخ','Rocket Flight'),'blue','#2d4cf0','linear-gradient(160deg,#5a6cff,#1b2a8a)',function(){return svgi('<rect width="100" height="100" fill="none"/><path d="M50 8 Q70 30 66 66 H34 Q30 30 50 8Z" fill="#fff"/><circle cx="50" cy="38" r="8" fill="#2d8cff"/><path d="M34 52 L18 72 L34 66Z M66 52 L82 72 L66 66Z" fill="#ee3b3b"/><path d="M42 68 Q50 92 58 68Z" fill="#ffc21f"/>')},function(id,l){
 var goal=[4,6,8,10,12][l],gapH=[170,150,135,125,115][l],spd=[110,125,140,155,170][l],lives=3,score=0,over=false;
 K.frame(id,l,t('المس الشاشة لترتفع واعبر من الفتحات','Tap to fly up and pass through the gaps'));
 $('#stage').innerHTML='<canvas id="rk" style="position:absolute;inset:0;width:100%;height:100%;touch-action:none"></canvas>';
 var cv=$('#rk'),W=cv.clientWidth,H=cv.clientHeight;cv.width=W;cv.height=H;var ctx=cv.getContext('2d'),y=H/2,vy=0,x=W*.28,obs=[],tt=0,last=0,myT=K.token(),inv=0,stars=[];for(var i=0;i<30;i++)stars.push([rnd(W),rnd(H),1+rnd(2)]);
 function tap(){vy=-300;K.sTap()}cv.onpointerdown=function(e){e.preventDefault();tap()};var kd=function(e){if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();tap()}};document.addEventListener('keydown',kd);K.onClear(function(){document.removeEventListener('keydown',kd)});
 function add(){var gy=gapH/2+30+rnd(H-gapH-60);obs.push({x:W+40,gy:gy,p:false})}add();
 function loop(n){if(myT!==K.token())return;var dt=Math.min(.04,(n-(last||n))/1000);last=n;if(over)return;tt+=dt;vy+=620*dt;y+=vy*dt;inv=Math.max(0,inv-dt);
  if(tt>1.7){tt=0;add()}obs.forEach(function(o){o.x-=spd*dt;if(!o.p&&o.x+30<x){o.p=true;score++;K.sCoin();K.setProg(score/goal);if(score>=goal){over=true;K.later(function(){K.finish(id,l,lives)},400)}}
   if(inv<=0&&x+16>o.x-30&&x-16<o.x+30&&(y-18<o.gy-gapH/2||y+18>o.gy+gapH/2)){hit()}});
  if(y>H-14||y<14){y=Math.max(14,Math.min(H-14,y));vy=0;if(inv<=0)hit()}
  obs=obs.filter(function(o){return o.x>-60});
  var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1b1f6b');g.addColorStop(1,'#6a55c9');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';stars.forEach(function(s){ctx.globalAlpha=.6;ctx.fillRect(s[0],s[1],s[2],s[2])});ctx.globalAlpha=1;
  obs.forEach(function(o){function pil(y0,y1){var gr=ctx.createLinearGradient(o.x-30,0,o.x+30,0);gr.addColorStop(0,'#7a6bd0');gr.addColorStop(.5,'#b9a8ff');gr.addColorStop(1,'#6a5ac0');ctx.fillStyle=gr;ctx.beginPath();ctx.roundRect?ctx.roundRect(o.x-30,y0,60,y1-y0,14):ctx.rect(o.x-30,y0,60,y1-y0);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=3;ctx.stroke()}pil(-20,o.gy-gapH/2);pil(o.gy+gapH/2,H+20)});
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.max(-.5,Math.min(.6,vy/500)));if(inv>0&&Math.floor(inv*10)%2)ctx.globalAlpha=.4;
  ctx.fillStyle='#ffc21f';ctx.beginPath();ctx.moveTo(-14,-6);ctx.lineTo(-34-Math.random()*8,0);ctx.lineTo(-14,6);ctx.fill();ctx.fillStyle='#ee3b3b';ctx.beginPath();ctx.moveTo(-6,-10);ctx.lineTo(-16,-22);ctx.lineTo(8,-10);ctx.moveTo(-6,10);ctx.lineTo(-16,22);ctx.lineTo(8,10);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,0,22,12,0,0,6.3);ctx.fill();ctx.fillStyle='#2d8cff';ctx.beginPath();ctx.arc(8,-1,6,0,6.3);ctx.fill();ctx.restore();
  ctx.fillStyle='#fff';ctx.font='900 22px system-ui';ctx.fillText(Array(lives+1).join('♥ '),10,26);ctx.textAlign='right';ctx.fillText(score+'/'+goal,W-10,26);ctx.textAlign='left';
  K.raf(loop)}
 function hit(){lives--;K.sHurt();inv=1.4;vy=-200;if(lives<=0){over=true;K.sFail();K.later(function(){K.play(id,l)},1200)}}
 K.raf(loop)});
// 41 feed the pet
reg('feed','num',t('أطعم الحيوان','Feed the Pet'),'orange','#ff7a2e','linear-gradient(160deg,#ffb04d,#f0602e)',function(){return K.animal(8)},function(id,l){
 var round=0,miss=0,rounds=3;K.frame(id,l,'');
 function go(){K.setProg(round/rounds);var a=rnd(12),k=pick(K.ITEMS),n=[2,4,6,8,11][l]+rnd(2),have=0,pile=n+3;
  K.setPrompt(t('أعطِ ','Give ')+K.ANAMES[a]+' '+N(n)+t(' قطع',' of these')+'!');
  $('#stage').innerHTML='<div style="width:130px;height:130px">'+K.animal(a)+'</div><div id="pl" style="min-height:70px;min-width:240px;background:rgba(255,255,255,.85);border-radius:0 0 90px 90px;border:4px solid #c9a46a;padding:8px 18px 14px;display:flex;flex-wrap:wrap;justify-content:center;gap:2px"></div><div id="pp" style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:330px">'+Array(pile+1).join('<button class="it2" style="border:0;background:none;width:50px;height:50px;padding:0">'+K.item(k)+'</button>')+'</div><button class="bigbtn" id="dn">'+t('تم','Done')+'</button>';
  document.querySelectorAll('.it2').forEach(function(b){b.onclick=function(){if(b.parentNode.id!=='pp')return;$('#pl').appendChild(b);have++;K.sPop();K.setPrompt(t('عندك ','Plate: ')+N(have)+' / '+N(n))}});
  $('#dn').onclick=function(){if(have===n){K.sOk();K.react(true);round++;K.later(function(){round>=rounds?K.finish(id,l,stars(miss,1,3)):go()},900)}else{miss++;K.sBad();K.react(false);K.later(function(){K.setPrompt(t('أعطِ ','Give ')+K.ANAMES[a]+' '+N(n)+t(' قطع',' of these')+'!')},1300)}}}
 go()});
// 42 echo piano
reg('piano','mem',t('البيانو','Echo Piano'),'pink','#d63ba0','linear-gradient(160deg,#ff9ad8,#b02ed6)',function(){return svgi('<rect x="8" y="30" width="84" height="56" rx="8" fill="#fff"/><g fill="#ee3b3b"><rect x="8" y="30" width="17" height="56" rx="4" opacity=".9"/></g><g fill="#2d8cff"><rect x="42" y="30" width="17" height="56" opacity=".9"/></g><g fill="#34b84a"><rect x="75" y="30" width="17" height="56" rx="4" opacity=".9"/></g><g fill="#222"><rect x="23" y="30" width="12" height="32" rx="3"/><rect x="57" y="30" width="12" height="32" rx="3"/></g>')},function(id,l){
 var C=['#ee3b3b','#ff8c1a','#ffd21f','#34b84a','#2d8cff'],F=[262,330,392,440,523],target=[3,4,5,6,8][l],seq=[],pos=0,input=false,mist=0;
 K.frame(id,l,t('استمع ثم كرّر النغمات','Listen, then play it back'));
 $('#stage').innerHTML='<div style="display:flex;gap:6px;width:100%;max-width:380px;direction:ltr">'+C.map(function(c,i){return '<button class="key" data-i="'+i+'" style="background:'+c+'"></button>'}).join('')+'</div>';
 var ks=document.querySelectorAll('.key');function fl(i){ks[i].classList.add('lit');K.tone(F[i],.4,'triangle',.28);K.later(function(){ks[i].classList.remove('lit')},350)}
 function play(){input=false;pos=0;K.setPrompt(t('استمع','Listen'));seq.forEach(function(s,i){K.later(function(){fl(s)},700+i*640)});K.later(function(){input=true;K.setPrompt(t('دورك!','Your turn!'))},700+seq.length*640)}
 function grow(){seq.push(rnd(5));K.setProg(seq.length/target);play()}
 ks.forEach(function(k,i){k.onpointerdown=function(e){e.preventDefault();if(!input)return;fl(i);if(i===seq[pos]){pos++;if(pos===seq.length){input=false;if(seq.length>=target){K.sOk();K.later(function(){K.finish(id,l,mist<=1?3:mist<=3?2:1)},800)}else{K.sOk();K.later(grow,1000)}}}else{mist++;input=false;K.sBad();K.later(play,1200)}}});
 seq=[rnd(5),rnd(5)];K.later(play,500)});
// 43 remember the order
reg('order2','mem',t('تذكّر الترتيب','Remember the Order'),'teal','#14b8a6','linear-gradient(160deg,#5de3d0,#0e9aa8)',function(){return '<div style="position:absolute;left:4%;top:20%;width:40%;height:50%">'+K.animal(0)+'</div><div style="position:absolute;right:4%;top:20%;width:40%;height:50%">'+K.animal(3)+'</div>'},function(id,l){
 var c=[3,3,4,5,6][l],tm=[1200,1000,900,800,700][l],pool=sh([0,1,2,3,4,5,6,7,8,9,10,11]),seq=pool.slice(0,c),opts=sh(pool.slice(0,Math.min(12,c+3))),k=0,miss=0;
 K.frame(id,l,t('شاهد الترتيب جيدًا','Watch the order'));
 $('#stage').innerHTML='<div id="shw" style="width:170px;height:170px;background:#fff;border-radius:30px;padding:10px;box-shadow:0 6px 0 rgba(0,0,0,.2)"></div>';
 seq.forEach(function(a,i){K.later(function(){$('#shw').innerHTML=K.animal(a);K.sPop();K.setProg(i/(c*2))},500+i*(tm+300));K.later(function(){$('#shw').innerHTML=''},500+i*(tm+300)+tm)});
 K.later(function(){K.setPrompt(t('اضغط بنفس الترتيب','Tap them in the same order'));var cols=opts.length>6?4:3;$('#stage').innerHTML='<div class="mgrid" style="grid-template-columns:repeat('+cols+',1fr);max-width:'+(cols*100)+'px">'+opts.map(function(a){return '<button class="cell2" data-a="'+a+'">'+K.animal(a)+'</button>'}).join('')+'</div>';
  document.querySelectorAll('.cell2').forEach(function(b){b.onclick=function(){if(b.classList.contains('ok'))return;if(+b.getAttribute('data-a')===seq[k]){b.classList.add('ok');k++;K.sPop();K.setProg(.5+k/(c*2));if(k>=c){K.sOk();K.later(function(){K.finish(id,l,stars(miss,0,2))},700)}}else{miss++;b.classList.remove('bad');void b.offsetWidth;b.classList.add('bad');K.sBad()}}})},500+c*(tm+300)+200)});
// 44 matrix
function tok(s,c){return K.shape(['circle','square','triangle','star','heart'][s],['#ee3b3b','#2d8cff','#34b84a','#ffc21f','#9b4dde'][c])}
reg('matrix','puz',t('أكمل الشبكة','Complete the Grid'),'purple','#7a4cf0','linear-gradient(160deg,#a58bff,#5b3be0)',function(){return svgi('<g stroke="#7a4cf0" stroke-width="2"><rect x="8" y="8" width="26" height="26" rx="5" fill="#fff"/><rect x="37" y="8" width="26" height="26" rx="5" fill="#fff"/><rect x="66" y="8" width="26" height="26" rx="5" fill="#fff"/><rect x="8" y="37" width="26" height="26" rx="5" fill="#fff"/><rect x="37" y="37" width="26" height="26" rx="5" fill="#fff"/><rect x="66" y="37" width="26" height="26" rx="5" fill="#fff"/><rect x="8" y="66" width="26" height="26" rx="5" fill="#fff"/><rect x="37" y="66" width="26" height="26" rx="5" fill="#fff"/><rect x="66" y="66" width="26" height="26" rx="5" fill="#ffe45c" stroke-dasharray="4"/></g><circle cx="21" cy="21" r="8" fill="#ee3b3b"/><rect x="43" y="43" width="14" height="14" fill="#2d8cff"/><polygon points="79,70 87,87 71,87" fill="#34b84a"/>')},function(id,l){
 K.qEngine(id,l,function(l){var so=sh([0,1,2]),co=sh([0,1,2]),f;
  if(l===0)f=function(r,c){return{s:so[c],c:co[0]}};
  else if(l===1)f=function(r,c){return{s:so[(r+c)%3],c:co[0]}};
  else if(l===2)f=function(r,c){return{s:so[r],c:co[c]}};
  else if(l===3)f=function(r,c){return{s:so[(r+c)%3],c:co[c]}};
  else f=function(r,c){return{s:so[(r+c)%3],c:co[(2*r+c)%3]}};
  var ans=f(2,2),cells='';for(var r=0;r<3;r++)for(var c=0;c<3;c++){cells+=(r===2&&c===2)?'<div style="border:3px dashed #8d6bff;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:900;color:#8d6bff">?</div>':'<div style="background:#fff;border-radius:12px;padding:4px">'+tok(f(r,c).s,f(r,c).c)+'</div>'}
  var os=[ans],tries=0;while(os.length<4&&tries++<40){var d={s:ans.s,c:ans.c};if(rnd(2))d.s=(d.s+1+rnd(2))%3;else d.c=(d.c+1+rnd(2))%3;if(!os.some(function(x){return x.s===d.s&&x.c===d.c}))os.push(d)}
  return{p:t('ما الشكل الناقص؟','Which one is missing?'),v:'<div style="display:grid;grid-template-columns:repeat(3,64px);grid-auto-rows:64px;gap:6px;direction:ltr">'+cells+'</div>',o:sh(os).map(function(x){return{h:tok(x.s,x.c),ok:x.s===ans.s&&x.c===ans.c}})}},6)});
// 45 mini sudoku
reg('sudoku','puz',t('سودوكو الحيوانات','Animal Sudoku'),'green','#16a85a','linear-gradient(160deg,#6be08a,#0f9d6a)',function(){return svgi('<g stroke="#fff" stroke-width="3" fill="none"><rect x="10" y="10" width="80" height="80" rx="8"/><path d="M50 10V90M10 50H90"/><path d="M30 10V90M70 10V90M10 30H90M10 70H90" stroke-width="1.5"/></g><circle cx="20" cy="20" r="7" fill="#ffc21f"/><circle cx="40" cy="20" r="7" fill="#ee3b3b"/><circle cx="60" cy="40" r="7" fill="#2d8cff"/><circle cx="80" cy="60" r="7" fill="#34b84a"/>')},function(id,l){
 var base=[[0,1,2,3],[2,3,0,1],[1,2,3,0],[3,0,1,2]],perm=sh([0,1,2,3]),an=sh([0,1,2,3,4,5,6,7,8,9,10,11]).slice(0,4),sol=base.map(function(r){return r.map(function(v){return perm[v]})});
 if(rnd(2)){var tmp=sol[0];sol[0]=sol[1];sol[1]=tmp}
 var grid=sol.map(function(r){return r.slice()}),fixed=[],rem=[5,7,9,11,12][l],idx=sh([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]);for(var i=0;i<rem;i++)grid[Math.floor(idx[i]/4)][idx[i]%4]=-1;
 var sel=-1,miss=0,empties=rem;K.frame(id,l,t('كل صف وعمود وصندوق فيه الحيوانات الأربعة مرة واحدة','Each row, column and box has all four animals once'));
 function render(){var h='<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;width:100%;max-width:300px;box-sizing:border-box;padding:6px;background:#8d6bff;border-radius:18px">';
  for(var r=0;r<4;r++)for(var c=0;c<4;c++){var v=grid[r][c],p=r*4+c;h+='<button class="sq'+(v>=0&&idx.indexOf(p)>=rem?' fx':'')+(p===sel?' sel':'')+'" data-p="'+p+'" style="'+(c===1?'box-shadow:5px 4px 0 -1px #5a2ec7;':'')+(r===1?'margin-bottom:0;':'')+'min-width:0;'+'">'+(v>=0?K.animal(an[v]):'')+'</button>'}
  h+='</div><div style="display:flex;gap:10px">'+an.map(function(a,i){return '<button class="sq pal" data-v="'+i+'" style="width:64px;margin-top:10px">'+K.animal(a)+'</button>'}).join('')+'</div>';$('#stage').innerHTML=h;
  document.querySelectorAll('.sq:not(.pal)').forEach(function(b){b.onclick=function(){var p=+b.getAttribute('data-p');if(grid[Math.floor(p/4)][p%4]>=0)return;sel=p;K.sTap();render()}});
  document.querySelectorAll('.pal').forEach(function(b){b.onclick=function(){if(sel<0){K.sBad();return}var v=+b.getAttribute('data-v'),r=Math.floor(sel/4),c=sel%4;if(sol[r][c]===v){grid[r][c]=v;sel=-1;empties--;K.sOk();K.setProg(1-empties/rem);render();if(empties===0)K.later(function(){K.finish(id,l,stars(miss,1,4))},700)}else{miss++;K.sBad();K.react(false)}}})}
 render()});
})();
