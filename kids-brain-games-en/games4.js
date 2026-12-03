(function(){
var K=window.K,N=K.N,rnd=K.rnd,pick=K.pick,sh=K.shuffle,t=K.t,$=K.$||function(s){return document.querySelector(s)};
function wrapi(s){return '<div style="position:absolute;inset:0">'+s.replace('<svg ','<svg style="width:100%;height:100%" ')+'</div>'}
function reg(id,cat,name,theme,main,col,ic,run){K.reg({id:id,cat:cat,name:name,theme:theme,main:main,col:col,icon:function(){return wrapi(ic())},run:run})}
function nums(c,pool){return K.opts(c,pool.filter(function(x){return x>=0&&x!==c})).map(function(x){return{h:N(x),ok:x===c}})}
function txt(x){return '<span style="font-size:28px">'+x+'</span>'}
var PAL=['#ee3b3b','#2d8cff','#34b84a','#ff8c1a','#9b4dde','#ff6fa8'];
function stars(m,a,b){return m<=a?3:m<=b?2:1}
function svgi(x){return '<svg viewBox="0 0 100 100">'+x+'</svg>'}
var st=document.createElement('style');st.textContent='.fl{position:absolute;width:48px;height:48px;margin-left:-24px}.bsk{position:absolute;bottom:6px;width:100px;height:62px;margin-left:-50px}.cell2{border:0;padding:4px;border-radius:14px;background:#fff;box-shadow:0 4px 0 rgba(0,0,0,.2);display:flex;align-items:center;justify-content:center;aspect-ratio:1}.cell2 svg{width:100%;height:100%}.cell2.bad{animation:shake .35s;opacity:.4}.cell2.ok{background:#b8f2c4}.sld{background:linear-gradient(160deg,#e8f6ff,#fff3d9);border:0;padding:0;border-radius:8px;overflow:hidden;box-shadow:0 3px 0 rgba(0,0,0,.25);transition:transform .15s}.sld.e{background:rgba(255,255,255,.25);box-shadow:none}';document.head.appendChild(st);
// 26 odd crowd
reg('crowd','foc',t('ابحث في الزحام','Find it in the Crowd'),'teal','#0ea5a4','linear-gradient(160deg,#5de3d0,#0e8fa6)',function(){return svgi('<g><circle cx="22" cy="24" r="13" fill="#ffc21f"/><circle cx="50" cy="24" r="13" fill="#ffc21f"/><circle cx="78" cy="24" r="13" fill="#ffc21f"/><circle cx="22" cy="54" r="13" fill="#ffc21f"/><circle cx="50" cy="54" r="13" fill="#ff6fa8"/><circle cx="78" cy="54" r="13" fill="#ffc21f"/><circle cx="22" cy="84" r="13" fill="#ffc21f"/><circle cx="50" cy="84" r="13" fill="#ffc21f"/><circle cx="78" cy="84" r="13" fill="#ffc21f"/></g>')},function(id,l){
 var C=[3,4,5,6,6][l],R=[3,4,5,6,7][l],round=0,miss=0,rounds=3;
 K.frame(id,l,t('اضغط على الشكل المختلف','Tap the one that is different'));
 function go(){K.setProg(round/rounds);var odd=rnd(C*R),a=rnd(12),b;do{b=rnd(12)}while(b===a);var s=pick(K.SHAPES).k,hue=rnd(360),fn;
  if(l<2)fn=function(o){return K.animal(o?b:a)};
  else if(l===2)fn=function(o){return K.shape(s,o?'hsl('+((hue+70)%360)+',80%,55%)':'hsl('+hue+',80%,55%)')};
  else if(l===3)fn=function(o){return K.shape(s,o?'hsl('+((hue+22)%360)+',80%,55%)':'hsl('+hue+',80%,55%)')};
  else fn=function(o){return '<div style="width:100%;height:100%;transform:'+(o?'scaleX(-1)':'none')+'">'+K.animal(a)+'</div>'};
  var h='<div class="mgrid" style="grid-template-columns:repeat('+C+',1fr);gap:'+(C>4?6:10)+'px;max-width:'+(C*(C>4?58:80))+'px">';for(var i=0;i<C*R;i++)h+='<button class="cell2" data-i="'+i+'">'+fn(i===odd)+'</button>';$('#stage').innerHTML=h+'</div>';
  document.querySelectorAll('.cell2').forEach(function(c){c.onclick=function(){if(+c.getAttribute('data-i')===odd){c.classList.add('ok');K.sOk();K.react(true);round++;K.later(function(){round>=rounds?K.finish(id,l,stars(miss,1,4)):go()},800)}else{miss++;c.classList.add('bad');K.sBad()}}})}
 go()});
// 27 falling stars
reg('catch','foc',t('التقط النجوم','Catch the Stars'),'blue','#3a7bff','linear-gradient(160deg,#6aa0ff,#4a5cf0)',function(){return svgi('<polygon points="30,8 36,22 52,24 40,34 44,50 30,42 16,50 20,34 8,24 24,22" fill="#ffc21f" stroke="#e08a00" stroke-width="2"/><polygon points="72,30 77,41 90,42 80,50 83,63 72,56 61,63 64,50 54,42 67,41" fill="#ffc21f" stroke="#e08a00" stroke-width="2"/><path d="M14 66 H86 L78 92 H22 Z" fill="#b9733a" stroke="#7a4a22" stroke-width="3"/><rect x="14" y="62" width="72" height="9" rx="4" fill="#d98f4a"/>')},function(id,l){
 var goal=[8,10,12,14,16][l],spd=[130,160,190,220,250][l],gap=[900,780,680,600,520][l],bomb=[0,.15,.22,.28,.34][l],got=0,lives=3,bx=0,items=[],lastT=0,spawnT=0,over=false,myT=K.token();
 K.frame(id,l,t('حرّك السلة والتقط النجوم، وتجنّب القنابل','Move the basket, catch stars, avoid bombs'));
 $('#stage').innerHTML='<div id="fz" style="position:absolute;inset:0;overflow:hidden;touch-action:none"><div class="bsk" id="bk"><svg viewBox="0 0 100 62" style="width:100%;height:100%"><path d="M4 8 H96 L84 58 H16 Z" fill="#b9733a" stroke="#7a4a22" stroke-width="4"/><rect x="2" y="2" width="96" height="14" rx="6" fill="#e0a05a" stroke="#7a4a22" stroke-width="3"/><path d="M26 18 L30 54 M50 18 V56 M74 18 L70 54" stroke="#8a5a2b" stroke-width="4"/></svg></div></div><div id="hr" style="position:absolute;top:0;inset-inline-start:6px;font-size:26px;color:#ff5a7a;font-weight:900"></div>';
 var fz=$('#fz'),bk=$('#bk'),W=fz.clientWidth,H=fz.clientHeight;bx=W/2;bk.style.left=bx+'px';
 function hr(){$('#hr').textContent=Array(lives+1).join('♥ ')}hr();
 function mv(x){var r=fz.getBoundingClientRect();bx=Math.max(50,Math.min(W-50,x-r.left));bk.style.left=bx+'px'}
 fz.onpointermove=function(e){mv(e.clientX)};fz.onpointerdown=function(e){mv(e.clientX)};
 var keys={};function kd(e){if(e.key==='ArrowLeft')keys.l=1;if(e.key==='ArrowRight')keys.r=1}function ku(e){if(e.key==='ArrowLeft')keys.l=0;if(e.key==='ArrowRight')keys.r=0}
 document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);K.onClear(function(){document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku)});
 function loop(n){if(myT!==K.token())return;var dt=Math.min(.05,(n-(lastT||n))/1000);lastT=n;if(over)return;
  if(keys.l)mv(bx-360*dt+fz.getBoundingClientRect().left);if(keys.r)mv(bx+360*dt+fz.getBoundingClientRect().left);
  spawnT+=dt*1000;if(spawnT>gap){spawnT=0;var isB=Math.random()<bomb,e=document.createElement('div');e.className='fl';e.style.left=(30+rnd(Math.max(1,W-60)))+'px';e.style.top='-50px';e.innerHTML=isB?'<svg viewBox="0 0 100 100"><circle cx="50" cy="58" r="34" fill="#333"/><circle cx="38" cy="46" r="8" fill="#777"/><path d="M62 28 Q72 14 82 18" stroke="#c97d00" stroke-width="6" fill="none"/><circle cx="84" cy="16" r="8" fill="#ff8c1a"/></svg>':K.item('star');fz.appendChild(e);items.push({e:e,y:-50,b:isB,x:parseFloat(e.style.left)})}
  items=items.filter(function(it){it.y+=spd*dt;it.e.style.top=it.y+'px';if(it.y>H-70&&it.y<H-20&&Math.abs(it.x-bx)<60){it.e.remove();if(it.b){lives--;K.sHurt();hr();if(lives<=0){over=true;K.sFail();K.later(function(){K.play(id,l)},1400);return false}}else{got++;K.sCoin();K.setProg(got/goal);if(got>=goal){over=true;K.later(function(){K.finish(id,l,lives)},400);return false}}return false}
   if(it.y>H){it.e.remove();return false}return true});
  K.raf(loop)}
 K.raf(loop)});
// 28 stroop
reg('ink','foc',t('لون الحبر','Ink Colors'),'pink','#e84a8a','linear-gradient(160deg,#ff9ac4,#e0407a)',function(){return svgi('<text x="50" y="42" font-size="30" font-weight="900" text-anchor="middle" fill="#2d8cff">'+t('أحمر','RED')+'</text><text x="50" y="80" font-size="30" font-weight="900" text-anchor="middle" fill="#ffe45c">'+t('أزرق','BLUE')+'</text>')},function(id,l){
 K.qEngine(id,l,function(l){var C=K.COLORS.slice(0,l<2?4:6),w=pick(C),ink=l===0?w:(function(){var x;do{x=pick(C)}while(x===w);return x})(),ask=(l>=2&&rnd(2))?'word':'ink';
  var v='<div style="font-size:64px;font-weight:900;color:'+ink.c+';text-shadow:0 3px 0 rgba(0,0,0,.25);background:rgba(255,255,255,.85);border-radius:24px;padding:8px 26px">'+w.n+'</div>';
  if(ask==='ink')return{p:t('ما لون الكتابة؟','What color is the writing?'),v:v,o:K.opts(ink,C).map(function(c){return{h:'<div style="width:70px;height:70px;border-radius:50%;background:'+c.c+';box-shadow:inset 0 -6px 0 rgba(0,0,0,.2)"></div>',ok:c===ink}})};
  return{p:t('ماذا تقول الكلمة؟','What does the word say?'),v:v,o:K.opts(w,C).map(function(c){return{h:txt(c.n),ok:c===w}})}},8)});
// 29 balance
reg('scale','num',t('الميزان','Balance Scale'),'orange','#ff8c1a','linear-gradient(160deg,#ffb04d,#f0602e)',function(){return svgi('<path d="M50 20 V84 M30 84 H70" stroke="#7a4a22" stroke-width="6" stroke-linecap="round"/><path d="M14 36 L86 28" stroke="#7a4a22" stroke-width="6" stroke-linecap="round"/><path d="M6 52 H30 Q28 62 18 62 Q8 62 6 52Z" fill="#ffc21f"/><path d="M72 46 H96 Q94 56 84 56 Q74 56 72 46Z" fill="#ffc21f"/>')},function(id,l){
 K.qEngine(id,l,function(l){var m=[6,9,12,20,40][l];function ex(){var a=1+rnd(m),b=1+rnd(m);return{a:a,b:b,s:a+b}}var L=ex(),R=ex();if(l>=3&&rnd(3)===0){R=ex();R.s=L.s;R.a=Math.max(1,L.s-L.b+1);R.b=L.s-R.a;if(R.b<1){R=L}}
  var res=L.s>R.s?0:L.s<R.s?1:2,pan=function(e,c){return '<div style="text-align:center"><div style="background:'+c+';border-radius:0 0 40px 40px;padding:8px 14px;font-size:30px;font-weight:900;color:#fff;box-shadow:0 5px 0 rgba(0,0,0,.2)">'+N(e.a)+' + '+N(e.b)+'</div></div>'};
  var v='<div style="display:flex;gap:24px;align-items:flex-end;direction:ltr">'+pan(L,'#2d8cff')+pan(R,'#ee3b3b')+'</div>';
  return{p:t('أي كفة أثقل؟','Which side is heavier?'),v:v,o:[{h:txt(t('اليسار','Left')),ok:res===0},{h:txt(t('اليمين','Right')),ok:res===1},{h:txt(t('متساويان','Equal')),ok:res===2}]}},8)});
// 30 bonds
reg('bonds','num',t('أكمل العدد','Number Bonds'),'green','#27ae60','linear-gradient(160deg,#6be08a,#0f9d6a)',function(){return svgi('<circle cx="50" cy="26" r="20" fill="#fff"/><circle cx="26" cy="72" r="18" fill="#ffe45c"/><circle cx="74" cy="72" r="18" fill="#ffe45c"/><path d="M42 42 L30 56 M58 42 L70 56" stroke="#fff" stroke-width="5"/><text x="50" y="35" font-size="24" font-weight="900" text-anchor="middle" fill="#0f9d6a">10</text>')},function(id,l){
 K.qEngine(id,l,function(l){var T=[5,10,10,20,[50,100][rnd(2)]][l],a=1+rnd(T-1),b=T-a,missL=rnd(2),sh2=l>=2&&missL,r=sh2?a:b,v='<span class="eq">'+(sh2?'? + '+N(b):N(a)+' + ?')+' = '+N(T)+'</span>';
  if(l<=1)v+='<div style="margin-top:6px">'+Array(a+1).join(K.item('apple').replace('class="it"','style="width:30px;height:30px"'))+'</div>';
  return{p:t('أكمل الناقص','Find the missing number'),v:v,o:nums(r,[r-1,r+1,r+2,r-2,r+(l>3?10:3),r-(l>3?10:3)])}},8)});
// 31 even odd
reg('evenodd','num',t('زوجي أم فردي','Even or Odd'),'purple','#9b5cf0','linear-gradient(160deg,#c39bff,#7a4cf0)',function(){return svgi('<circle cx="28" cy="34" r="14" fill="#fff"/><circle cx="72" cy="34" r="14" fill="#fff"/><circle cx="28" cy="72" r="14" fill="#ffe45c"/><circle cx="72" cy="72" r="14" fill="#ffe45c"/><circle cx="50" cy="52" r="11" fill="#ff6fa8"/>')},function(id,l){
 K.qEngine(id,l,function(l){var mx=[10,20,50,99,999][l],n=1+rnd(mx);
  if(l===4&&rnd(2)){var ev=rnd(2),x,o=[];while(o.length<3){x=1+rnd(mx);if(o.indexOf(x)<0&&(o.length===0?(x%2===0)===!!ev:true))o.push(x)}var okv=o[0];if(!o.some(function(z,i){return i>0&&(z%2===0)===!!ev}))return{p:t('أي عدد زوجي؟','Which number is even?'),v:'',o:sh(o).map(function(z){return{h:N(z),ok:z%2===0&&z===okv}})}}
  return{p:t('هل هذا العدد زوجي أم فردي؟','Is this number even or odd?'),v:'<div style="font-size:96px;font-weight:900;color:#7a4cf0">'+N(n)+'</div>',o:[{h:txt(t('زوجي','Even')),ok:n%2===0},{h:txt(t('فردي','Odd')),ok:n%2===1}]}},8)});
// 32 alphabet
var LA2='ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ع غ ف ق ك ل م ن ه و ي'.split(' '),LE2='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
reg('abc','let',t('ترتيب الحروف','Alphabet Order'),'orange','#ff9f1c','linear-gradient(160deg,#ffd45c,#f08a00)',function(){return svgi('<g font-weight="900" font-size="30" fill="#fff"><text x="8" y="40">'+t('أ','A')+'</text><text x="38" y="40">'+t('ب','B')+'</text><text x="68" y="40">'+t('ت','C')+'</text><text x="8" y="82">'+t('ث','D')+'</text><text x="38" y="82" fill="#7a4a00">?</text><text x="68" y="82">'+t('ح','F')+'</text></g>')},function(id,l){
 K.qEngine(id,l,function(l){var A=t(LA2,LE2),n=A.length,i=1+rnd(n-3),ctx,r;
  if(l<2){r=A[i];ctx=A.slice(i-1,i).concat(['?']);if(l===1){ctx=[A[i-1],'?',A[i+1]];}else ctx=[A[i-1],'?'];}
  else if(l===2){var j=2+rnd(n-5);r=A[j];ctx=[A[j-2],A[j-1],'?']}
  else if(l===3){var j2=1+rnd(n-3);r=A[j2];ctx=[A[j2-1],'?',A[j2+1]]}
  else{var j3=2+rnd(n-6);r=A[j3+2];ctx=[A[j3],A[j3+1],'?',A[j3+3]]}
  var v='<div style="display:flex;gap:10px;font-size:56px;font-weight:900;color:#7a4cf0;direction:'+(K.EN?'ltr':'rtl')+'">'+ctx.map(function(c){return '<span style="min-width:60px;text-align:center'+(c==='?'?';border:4px dashed #8d6bff;border-radius:14px':'')+'">'+c+'</span>'}).join('')+'</div>';
  var pool=[A[(A.indexOf(r)+1)%n],A[(A.indexOf(r)+2)%n],A[(A.indexOf(r)-1+n)%n],A[(A.indexOf(r)-2+n)%n]].filter(function(x){return x!==r&&ctx.indexOf(x)<0});
  return{p:t('أي حرف ينقص؟','Which letter is missing?'),v:v,o:K.opts(r,pool).map(function(x){return{h:x,ok:x===r}})}},8)});
// 33 picture name
reg('picname','let',t('ما اسم الصورة؟','Name the Picture'),'teal','#17b8a6','linear-gradient(160deg,#5de3d0,#0e9aa8)',function(){return K.animal(10)},function(id,l){
 K.qEngine(id,l,function(l){var i=rnd(12),pool=[0,1,2,3,4,5,6,7,8,9,10,11],oo=K.opts(i,pool);
  if(l>=3){oo=[i];sh(pool).forEach(function(x){if(x!==i&&oo.length<(l===3?4:6))oo.push(x)});oo=sh(oo)}
  return{p:t('ما اسم هذا الحيوان؟','What is this animal called?'),v:'<div style="width:'+(l>=3?130:160)+'px;height:'+(l>=3?130:160)+'px">'+K.animal(i)+'</div>',o:oo.map(function(x){return{h:txt(K.ANAMES[x]),ok:x===i}})}},8)});
// 34 slide puzzle
reg('slide','puz',t('الصورة المنزلقة','Slide Puzzle'),'green','#16a85a','linear-gradient(160deg,#6be08a,#0f9d6a)',function(){return svgi('<rect x="8" y="8" width="26" height="26" rx="5" fill="#ffc21f"/><rect x="37" y="8" width="26" height="26" rx="5" fill="#ff8c1a"/><rect x="66" y="8" width="26" height="26" rx="5" fill="#ee3b3b"/><rect x="8" y="37" width="26" height="26" rx="5" fill="#2d8cff"/><rect x="37" y="37" width="26" height="26" rx="5" fill="#9b4dde"/><rect x="66" y="37" width="26" height="26" rx="5" fill="#34b84a"/><rect x="8" y="66" width="26" height="26" rx="5" fill="#ff6fa8"/><rect x="37" y="66" width="26" height="26" rx="5" fill="#16b8a6"/>')},function(id,l){
 var G=[[2,3],[3,3],[3,3],[3,4],[4,4]][l],C=G[0],R=G[1],tot=C*R,mv=[8,14,24,34,50][l],a=rnd(12),src=K.animal(a),moves=0,board=[],i;
 K.frame(id,l,t('حرّك القطع لتكتمل الصورة','Slide the pieces to finish the picture'));
 for(i=0;i<tot;i++)board.push(i);var e=tot-1,last=-1;
 for(i=0;i<mv;i++){var nb=[];var ex=e%C,ey=Math.floor(e/C);if(ex>0)nb.push(e-1);if(ex<C-1)nb.push(e+1);if(ey>0)nb.push(e-C);if(ey<R-1)nb.push(e+C);nb=nb.filter(function(x){return x!==last});var m=pick(nb);board[e]=board[m];board[m]=tot-1;last=e;e=m}
 function tile(v){var cx=v%C,cy=Math.floor(v/C);return src.replace(/viewBox="[^"]*"/,'viewBox="'+(cx*100/C)+' '+(cy*100/R)+' '+(100/C)+' '+(100/R)+'"').replace('<svg ','<svg style="width:100%;height:100%;display:block" ')}
 function render(){var h='<div style="width:60px;height:60px;background:#fff;border-radius:10px;padding:3px;box-shadow:0 4px 0 rgba(0,0,0,.2)">'+src+'</div><div class="mgrid" style="grid-template-columns:repeat('+C+',1fr);gap:3px;max-width:'+Math.min(330,C*100)+'px">';
  board.forEach(function(v,p){h+='<button class="sld'+(v===tot-1?' e':'')+'" data-p="'+p+'" style="aspect-ratio:'+(R/C)+'">'+(v===tot-1?'':tile(v))+'</button>'});$('#stage').innerHTML=h+'</div>';
  document.querySelectorAll('.sld').forEach(function(b){b.onclick=function(){var p=+b.getAttribute('data-p'),ep=board.indexOf(tot-1),px=p%C,py=Math.floor(p/C),qx=ep%C,qy=Math.floor(ep/C);if(Math.abs(px-qx)+Math.abs(py-qy)!==1){K.sBad();return}
   board[ep]=board[p];board[p]=tot-1;moves++;K.sTap();render();var ok=board.filter(function(v,j){return v===j}).length;K.setProg(ok/tot);if(ok===tot){K.sOk();K.later(function(){K.finish(id,l,stars(moves,mv+4,mv*2+8))},700)}}})}
 render()});
// 35 mirror
function fig(c1,c2){return '<svg viewBox="0 0 100 100" style="width:100%;height:100%"><path d="M16 8 H62 L50 30 H78 L78 52 L40 52 V92 H16 Z" fill="'+c1+'" stroke="rgba(0,0,0,.25)" stroke-width="3" stroke-linejoin="round"/><circle cx="28" cy="22" r="7" fill="'+c2+'"/><path d="M52 66 H84 L84 90 H52 Z" fill="'+c2+'" stroke="rgba(0,0,0,.25)" stroke-width="3"/></svg>'}
reg('mirror','shp',t('المرآة والتدوير','Mirror & Turn'),'purple','#7a4cf0','linear-gradient(160deg,#a58bff,#5b3be0)',function(){return fig('#ffc21f','#ee3b3b')},function(id,l){
 K.qEngine(id,l,function(l){var c1=pick(['#2d8cff','#34b84a','#ff8c1a','#9b4dde']),c2=pick(['#ee3b3b','#ffc21f','#ff6fa8']),F=fig(c1,c2),w=function(tr){return '<div style="width:86px;height:86px;transform:'+tr+'">'+F+'</div>'},rot=pick([90,180,270]),
  mir=l<3;
  var v='<div style="width:120px;height:120px">'+F+'</div>';
  if(mir)return{p:t('أي صورة هي انعكاس المرآة؟','Which one is the mirror image?'),v:v,o:sh([{h:w('scaleX(-1)'),ok:true},{h:w('none'),ok:false},{h:w('rotate(180deg)'),ok:false}])};
  var o=[{h:w('rotate('+rot+'deg)'),ok:true},{h:w('scaleX(-1)'),ok:false},{h:w('rotate('+rot+'deg) scaleX(-1)'),ok:false}];
  if(l===4)o.push({h:w('scaleY(-1)'),ok:false});
  return{p:t('أي صورة هي نفس الشكل بعد التدوير؟','Which one is the same shape, just turned?'),v:v,o:sh(o)}},7)});
})();
