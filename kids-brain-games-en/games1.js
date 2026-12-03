(function(){
var K=window.K,N=K.N,rnd=K.rnd,pick=K.pick,sh=K.shuffle;
function wrap(s){return '<div style="position:absolute;inset:0">'+s.replace('<svg ','<svg style="width:100%;height:100%" ')+'</div>'}
function reg(id,name,theme,main,col,ic,gen,cnt){K.reg({id:id,name:name,theme:theme,main:main,col:col,icon:function(){return wrap(ic())},run:function(i,l){K.qEngine(i,l,gen,cnt||8)}})}
function nums(c,pool){return K.opts(c,pool.filter(function(x){return x>=0&&x!==c})).map(function(x){return{h:N(x),ok:x===c}})}
function txt(t){return '<span style="font-size:28px">'+t+'</span>'}
function items(k,n,sz){var s='';for(var i=0;i<n;i++)s+=K.item(k);return s}
function mini(k,n){var s='<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:2px;padding:6px;max-width:100%">';for(var i=0;i<n;i++)s+=K.item(k).replace('class="it"','style="width:26px;height:26px"');return s+'</div>'}
var CS=K.COLORS,SS=K.SHAPES;
// counting
reg('count','Counting','blue','#2d8cff','linear-gradient(160deg,#5cb3ff,#2d6cff)',function(){return K.item('apple')},function(l){
 var max=[4,6,8,10,12][l],n=1+rnd(max),k=pick(K.ITEMS);
 return{p:'How many are there?',v:items(k,n),o:nums(n,[n-2,n-1,n+1,n+2])}},8);
// arithmetic
reg('add','Math','green','#34b84a','linear-gradient(160deg,#6be08a,#1fae5a)',function(){return '<svg viewBox="0 0 100 100"><text x="50" y="70" font-size="64" font-weight="900" text-anchor="middle" fill="#fff">+</text></svg>'},function(l){
 var m=[3,4,5,7,9][l],a=1+rnd(m),b=1+rnd(m),sub=l>=3&&rnd(2),r,k=pick(K.ITEMS),v;
 if(sub){if(a<b){var t=a;a=b;b=t}if(a===b)a++;r=a-b}else r=a+b;
 if(l<2&&!sub)v=items(k,a)+'<span class="plus">+</span>'+items(k,b);
 else v='<span class="eq">'+N(a)+(sub?' − ':' + ')+N(b)+' = ?</span>';
 return{p:sub?'Subtract':'Add',v:v,o:nums(r,[r-2,r-1,r+1,r+2,r+3])}},8);
// shapes
reg('shapes','Shapes','purple','#9b4dde','linear-gradient(160deg,#c08bff,#7a4cf0)',function(){return K.shape('star','#ffc21f')},function(l){
 var s=pick(SS),c=pick(CS).c;
 if(l<2||(l>2&&rnd(2))){var oo=K.opts(s,SS);return{p:'What is this shape called?',v:'<div style="width:110px;height:110px">'+K.shape(s.k,c)+'</div>',o:oo.map(function(x){return{h:txt(x.n),ok:x===s}})}}
 var o2=K.opts(s,SS);return{p:'Pick the '+s.n,o:o2.map(function(x){return{h:K.shape(x.k,c),ok:x===s}})}},8);
// colours
reg('colors','Colors','pink','#ff6fa8','linear-gradient(160deg,#ff9ac4,#ff5e9a)',function(){return K.shape('circle','#ff6fa8')+'<div style="position:absolute;left:6%;top:50%;width:40%;height:40%">'+K.shape('circle','#2d8cff')+'</div>'},function(l){
 var c=pick(CS),s=l>=3?pick(SS).k:'circle';
 if(l%2===0){var oo=K.opts(c,CS);return{p:'What color is this?',v:'<div style="width:110px;height:110px">'+K.shape(s,c.c)+'</div>',o:oo.map(function(x){return{h:txt(x.n),ok:x===c}})}}
 var o2=K.opts(c,CS);return{p:'Pick '+c.n,o:o2.map(function(x){return{h:K.shape(s,x.c),ok:x===c}})}},8);
// patterns
reg('patterns','Patterns','orange','#ff8c1a','linear-gradient(160deg,#ffb04d,#ff7a2e)',function(){return K.shape('circle','#ee3b3b')+'<div style="position:absolute;left:40%;top:30%;width:35%;height:35%">'+K.shape('square','#2d8cff')+'</div>'},function(l){
 var U=[[0,1],[0,0,1],[0,1,2],[0,0,1,1],[0,1,2,3]][l],n=Math.max.apply(null,U)+1,sk=sh(SS).slice(0,n),cc=sh(CS).slice(0,n);
 var tok=[];for(var i=0;i<n;i++)tok.push({k:sk[i].k,c:cc[i].c});
 var seq='';for(var j=0;j<U.length*2;j++){var t=tok[U[j%U.length]];seq+='<div style="width:46px;height:46px">'+K.shape(t.k,t.c)+'</div>'}
 seq+='<div style="width:46px;height:46px;border:3px dashed #9b4dde;border-radius:12px;font-size:34px;font-weight:900;color:#9b4dde;display:flex;align-items:center;justify-content:center">?</div>';
 var ans=tok[U[0]],pool=tok.filter(function(t){return t!==ans});
 while(pool.length<2){var e=pick(SS);pool.push({k:e.k,c:pick(CS).c})}
 pool=sh(pool).slice(0,2);var op=sh([ans].concat(pool));
 return{p:'What comes next?',v:seq,o:op.map(function(t){return{h:K.shape(t.k,t.c),ok:t===ans}})}},7);
// odd one out
reg('odd','Odd One Out','teal','#16b8a6','linear-gradient(160deg,#4fe0cf,#0e9aa8)',function(){return K.animal(0)},function(l){
 var odd=rnd(4),a,b,mk;
 if(l<2){a=rnd(12);do{b=rnd(12)}while(b===a);mk=function(x){return K.animal(x?b:a)}}
 else if(l<4){var s=pick(SS).k,c1=pick(CS).c,c2;do{c2=pick(CS).c}while(c2===c1);mk=function(x){return K.shape(s,x?c2:c1)}}
 else{var c=pick(CS).c,s1=pick(SS).k,s2;do{s2=pick(SS).k}while(s2===s1);mk=function(x){return K.shape(x?s2:s1,c)}}
 var o=[];for(var i=0;i<4;i++)o.push({h:mk(i===odd),ok:i===odd});
 return{p:'Which one is different?',o:o}},7);
// numbers & ordering
reg('order','Numbers','purple','#7a4cf0','linear-gradient(160deg,#a58bff,#5b3be0)',function(){return '<svg viewBox="0 0 100 100"><text x="50" y="72" font-size="66" font-weight="900" text-anchor="middle" fill="#fff">123</text></svg>'},function(l){
 var big=[10,10,12,14,20][l],st,p,r,v='';
 if(l<2){var s=sh([1,2,3,4,5,6,7,8,9,10]).slice(0,3),bg=l===0;r=bg?Math.max.apply(null,s):Math.min.apply(null,s);return{p:bg?'Which is bigger?':'Which is smaller?',o:s.map(function(x){return{h:N(x),ok:x===r}})}}
 if(l===4){var a=1+rnd(10),d=1+rnd(3);v='<span class="eq">'+N(a)+' , ? , '+N(a+2*d)+'</span>';r=a+d;return{p:'Which number is missing?',v:v,o:nums(r,[r-1,r+1,r+2,r-2])}}
 st=l===2?1:2;var a0=1+rnd(8);var q=[a0,a0+st,a0+2*st];r=a0+3*st;
 return{p:'What number comes next?',v:'<span class="eq">'+q.map(N).join(' , ')+' , ?</span>',o:nums(r,[r-1,r+1,r+st,r-st])}},8);
// letters
reg('letters','Letters','green','#27ae60','linear-gradient(160deg,#6be08a,#0f9d6a)',function(){return '<svg viewBox="0 0 100 100"><text x="50" y="74" font-size="70" font-weight="900" text-anchor="middle" fill="#fff">A</text></svg>'},function(l){
 var i=rnd(12),c=K.ALET[i],pool=[];K.ALET.forEach(function(x){if(pool.indexOf(x)<0&&x!==c)pool.push(x)});
 var oo=K.opts(c,pool);
 return{p:'Which letter does the name start with?',v:'<div style="width:100px;height:100px">'+K.animal(i)+'</div><b style="font-size:30px;margin:0 8px">'+K.ANAMES[i]+'</b>',o:oo.map(function(x){return{h:x,ok:x===c}})}},8);
// quick: more / less
reg('quick','Quick Thinking','blue','#3a7bff','linear-gradient(160deg,#6aa0ff,#4a5cf0)',function(){return K.item('star')},function(l){
 var top=[5,6,7,8,9][l],more=l%2===0,k=pick(K.ITEMS),base=2+rnd(top-1),set=[base];
 while(set.length<3){var x=Math.max(1,Math.min(9,base+rnd(5)-2));if(set.indexOf(x)<0)set.push(x)}
 set=sh(set);var best=more?Math.max.apply(null,set):Math.min.apply(null,set);
 return{p:more?'Which group has more?':'Which group has fewer?',o:set.map(function(x){return{h:mini(k,x),ok:x===best}})}},8);
// shadow
reg('shadow','Shadow Match','purple','#6a4cf0','linear-gradient(160deg,#8f7bff,#4a34b8)',function(){return '<div style="filter:brightness(0);opacity:.55;position:absolute;inset:8%">'+K.animal(2)+'</div>'},function(l){
 var i=rnd(12),oo=K.opts(i,[0,1,2,3,4,5,6,7,8,9,10,11]);
 return{p:'Whose shadow is this?',v:'<div style="width:120px;height:120px;filter:brightness(0);opacity:.8">'+K.animal(i)+'</div>',o:oo.map(function(x){return{h:K.animal(x),ok:x===i}})}},7);
})();
