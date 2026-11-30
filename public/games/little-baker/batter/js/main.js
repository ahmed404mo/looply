(function(){
'use strict';
const A=window.ASSETS, game=new Game(), $=id=>document.getElementById(id);
const I18N=window.BakerI18n||{T:x=>x,S:(k)=>k,withLang:u=>u};const T=I18N.T;
const stage=$('stage'),objectsEl=$('objects'),fxEl=$('effects');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const enc=p=>encodeURI(p).replace(/#/g,'%23');
const NEXT_PAGE='../microwav.html';   /* مرحلة التزيين */
const LEVELS_PAGE='../level_select/index.html';   /* شاشة المراحل */

/* ---------- Layouts (stage coordinates; cx/cy = centre of the visible part, w = visible width) ---------- */
const LAYOUTS={
 land:{W:1600,H:900,
  bowl:{cx:913,cy:540,w:430},
  milk:{cx:442,cy:453,w:283},flour:{cx:1335,cy:660,w:366},eggs:{cx:545,cy:222,w:283},
  sugar:{cx:590,cy:667,w:260},butter:{cx:892,cy:190,w:240},mixer:{cx:1330,cy:205,w:326},
  list:{cx:158,cy:478,w:248},choco:{cx:1315,cy:436,w:250},
  toastY:716}
};
let L=LAYOUTS.land;
const ITEM_ASSET={milk:'jug',flour:'flourCup',eggs:'eggPlate',sugar:'sugarCup',butter:'butterPlate',mixer:'mixer',choco:'chocoPlate'};
const STEP_TEXT={milk:T('Step 1: Add the Milk!'),flour:T('Step 2: Add the Flour!'),eggs:T('Step 3: Add the Eggs!'),sugar:T('Step 4: Add the Sugar!'),butter:T('Step 5: Add the Butter!')};
const OK_TEXT={milk:T('Great Job! Milk Added!'),flour:T('Perfect! Flour Added!'),eggs:T('Wonderful! Eggs Added!'),sugar:T('Awesome! Sugar Added!'),butter:T('Excellent! Butter Added!')};
const NICE={milk:'milk',flour:'flour',eggs:'eggs',sugar:'sugar',butter:'butter'};

/* ---------- Image helpers: place an asset so its VISIBLE bbox fits a given width ---------- */
function mkImg(key,cls){const a=A[key],i=new Image();i.draggable=false;i.src=enc(a.src);i.alt='';if(cls)i.className=cls;i.onerror=()=>reportMissing(a.src);return i;}
function fit(img,key,visW){const a=A[key],bw=a.bb[2]-a.bb[0],bh=a.bb[3]-a.bb[1],k=visW/bw;
  img.style.width=a.w*k+'px';img.style.height=a.h*k+'px';img.style.left=-a.bb[0]*k+'px';img.style.top=-a.bb[1]*k+'px';return{w:visW,h:bh*k,k};}
function visH(key,w){const a=A[key];return w*(a.bb[3]-a.bb[1])/(a.bb[2]-a.bb[0]);}
function reportMissing(src){const e=$('assetError');e.classList.remove('hidden');e.textContent+=T('Missing asset: ')+src+'  ';console.error('Missing asset:',src);}

/* ---------- Background ---------- */
$('bg').style.backgroundImage='url("'+enc(A.bg.src)+'")';

/* ---------- Bowl (layered states) ---------- */
const bowlEl=document.createElement('div');bowlEl.className='bowl';objectsEl.appendChild(bowlEl);
const BOWL_KEYS=['bowlEmpty','bowlMilk','bowlFlour','bowlEggs','bowlSugar','bowlButter','bowlVanilla','bowlChocoAdded','bowlChocoReady'];
const bowlImgs={};BOWL_KEYS.forEach(k=>{bowlImgs[k]=mkImg(k);bowlEl.appendChild(bowlImgs[k]);});
let bowlKey='bowlEmpty';
function layoutBowl(){const b=L.bowl,h0=visH('bowlEmpty',b.w);
  bowlEl.style.left=(b.cx-b.w/2)+'px';bowlEl.style.top=(b.cy-h0/2)+'px';bowlEl.style.width=b.w+'px';bowlEl.style.height=h0+'px';
  BOWL_KEYS.forEach(k=>{const h=visH(k,b.w),im=bowlImgs[k];fit(im,k,b.w);im.style.top=(parseFloat(im.style.top)+(h0-h))+'px';});} /* bottoms aligned */
function setBowl(k){bowlKey=k;BOWL_KEYS.forEach(x=>bowlImgs[x].classList.toggle('on',x===k));}
const bowlCentre=()=>({x:L.bowl.cx,y:L.bowl.cy-50});

/* ---------- Objects ---------- */
const objs={};
function makeObj(id){
  const key=ITEM_ASSET[id],el=document.createElement('div');el.className='obj';el.dataset.id=id;
  const img=mkImg(key);el.appendChild(img);objectsEl.appendChild(el);
  objs[id]={id,key,el,img,tx:0,ty:0,rot:0};
  el.addEventListener('pointerdown',e=>onDown(e,id));
}
function layoutObj(id){const o=objs[id],c=L[id],r=fit(o.img,o.key,c.w);
  o.el.style.width=r.w+'px';o.el.style.height=r.h+'px';o.el.style.left=(c.cx-r.w/2)+'px';o.el.style.top=(c.cy-r.h/2)+'px';o.w=r.w;o.h=r.h;}
function setT(o,tx,ty,rot=0){o.tx=tx;o.ty=ty;o.rot=rot;o.el.style.transform=`translate(${tx}px,${ty}px) rotate(${rot}deg)`;}
['bowl'].length;['milk','flour','eggs','sugar','butter','choco','mixer'].forEach(makeObj);

/* lock badge on the mixer */
const lockEl=document.createElement('div');lockEl.className='lock';
lockEl.innerHTML='<svg width="52" height="52" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="3" fill="#9b6df0"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#9b6df0" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="15.5" r="1.7" fill="#fff"/></svg>';
objs.mixer.el.appendChild(lockEl);objs.mixer.el.classList.add('locked');

/* ---------- Stars (progress): نجوم مرسومة بالكود ---------- */
const starBox=$('stars'),starEls=[];
function starPath(cx,cy,R,r){let d='';for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rad=k%2?r:R;d+=(k?'L':'M')+(cx+rad*Math.cos(a)).toFixed(2)+' '+(cy+rad*Math.sin(a)).toFixed(2);}return d+'Z';}
const STAR_D=starPath(50,53,43,22);
const defs=document.createElementNS('http://www.w3.org/2000/svg','svg');defs.setAttribute('width','0');defs.setAttribute('height','0');defs.style.position='absolute';
defs.innerHTML='<defs><linearGradient id="gsOn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a0"/><stop offset=".55" stop-color="#ffc928"/><stop offset="1" stop-color="#ff9d0a"/></linearGradient><linearGradient id="gsOff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf6ff"/><stop offset="1" stop-color="#dccdf5"/></linearGradient></defs>';
document.body.appendChild(defs);
for(let i=0;i<4;i++){const d=document.createElement('div');d.className='star';
  d.innerHTML='<svg viewBox="0 0 100 100"><path class="off" d="'+STAR_D+'" fill="url(#gsOff)" stroke="#a98be6" stroke-width="7" stroke-linejoin="round"/>'
   +'<g class="on"><path d="'+STAR_D+'" fill="url(#gsOn)" stroke="#f08a00" stroke-width="7" stroke-linejoin="round"/>'
   +'<path d="M36 36 Q42 24 50 20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/><circle cx="31" cy="44" r="3.2" fill="#fff" opacity=".9"/></g></svg>';
  starBox.appendChild(d);starEls.push(d);}
let starsLit=0;
function starCentre(i){const el=starEls[i];return{x:starBox.offsetLeft+4+el.offsetLeft+el.offsetWidth/2,y:starBox.offsetTop+4+el.offsetTop+el.offsetHeight/2};}
function setStars(n){const prev=starsLit;starsLit=n;
  starEls.forEach((el,i)=>{el.classList.toggle('lit',i<n);
    if(i>=prev&&i<n){el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');const c=starCentre(i);sparkles(c.x,c.y,9,55);}});}

/* ---------- قايمة المكونات (list.png) + علامة صح ---------- */
const stepsEl=$('steps'),listImg=mkImg('list');stepsEl.appendChild(listImg);
const LIST_ORDER=['milk','flour','eggs','sugar','butter','mixer'];
const LIST_ROW_Y={milk:122,flour:186,eggs:251,sugar:316,butter:381,mixer:445};   /* مركز كل سطر جوه الصورة */
const LIST_PILL={x0:97,x1:391,h:54},TICK={x:362,s:42};
const tickEls={},hiEls={};
LIST_ORDER.forEach(k=>{
  const hi=document.createElement('div');hi.className='row-hi';stepsEl.appendChild(hi);hiEls[k]=hi;
  const t=document.createElement('div');t.className='tick';
  t.innerHTML='<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#4cc760" stroke="#fff" stroke-width="3.5"/><path d="M13 25.5 L21 33 L35.5 16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  stepsEl.appendChild(t);tickEls[k]=t;});
function layoutList(){const c=L.list,r=fit(listImg,'list',c.w),k=r.k,bb=A.list.bb;
  stepsEl.style.width=r.w+'px';stepsEl.style.height=r.h+'px';stepsEl.style.left=(c.cx-r.w/2)+'px';stepsEl.style.top=(c.cy-r.h/2)+'px';
  LIST_ORDER.forEach(id=>{const y=(LIST_ROW_Y[id]-bb[1])*k,t=tickEls[id],h=hiEls[id];
    t.style.width=t.style.height=TICK.s*k+'px';t.style.left=(TICK.x-bb[0]-TICK.s/2)*k+'px';t.style.top=y-TICK.s*k/2+'px';
    h.style.left=(LIST_PILL.x0-bb[0])*k+'px';h.style.width=(LIST_PILL.x1-LIST_PILL.x0)*k+'px';h.style.height=LIST_PILL.h*k+'px';h.style.top=y-LIST_PILL.h*k/2+'px';});}
function setTick(id,on=true){tickEls[id].classList.toggle('on',on);}
function markCurrent(id){LIST_ORDER.forEach(k=>hiEls[k].classList.toggle('on',k===id));}
function layoutStars(){}

/* ---------- NEXT button: نفس زرار الشات (CSS) ---------- */
const nextBtn=$('nextBtn');
function layoutNext(){}

/* ---------- UI text ---------- */
let toastTimer=0;
function toast(text,kind){const t=$('toast');t.textContent=text;t.className='show'+(kind==='warn'?' warn':'');t.style.top=(L.toastY-30)+'px';clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),kind==='warn'?2200:2000);}
function instr(title,sub=''){$('instrTitle').textContent=title;$('instrSub').textContent=sub;const e=$('instruction');e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');}

/* ---------- Hints: glow + hand pointer ---------- */
let handEl=null;
function clearHint(){Object.values(objs).forEach(o=>o.el.classList.remove('glow'));if(handEl){handEl.remove();handEl=null;}}
function hint(id){
  clearHint();const o=objs[id];if(!o)return;o.el.classList.add('glow');
  const c=L[id];let key='hand',w=Math.max(80,L.bowl.w*.22),cls='hand';
  if(id==='milk'){key='handDrag';w=L.bowl.w*.5;cls='hand drag';}
  const h=mkImg(key,cls);const r=fit(h,key,w);
  const box=document.createElement('div');box.style.cssText='position:absolute;z-index:44;pointer-events:none;width:'+r.w+'px;height:'+r.h+'px';
  box.style.left=(id==='milk'?c.cx-r.w*.25:c.cx-r.w*.1)+'px';box.style.top=(id==='milk'?c.cy-o.h/2-r.h*.55:c.cy-r.h*.15)+'px';
  h.style.animation=id==='milk'?'slide 1.6s ease-in-out infinite':'tap 1s ease-in-out infinite';box.appendChild(h);fxEl.parentNode.insertBefore(box,fxEl);handEl=box;
}

/* ---------- Effects ---------- */
function sparkles(x,y,n=14,spread=110){for(let i=0;i<n;i++){const s=document.createElement('div');s.className='spark';const z=14+Math.random()*22;s.style.cssText=`width:${z}px;height:${z}px;left:${x-z/2}px;top:${y-z/2}px`;fxEl.appendChild(s);
  const a=Math.random()*6.28,d=spread*(.4+Math.random());s.animate([{transform:'translate(0,0) scale(.3) rotate(0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(1) rotate(180deg)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*d*1.1}px,${Math.sin(a)*d*1.1+20}px) scale(0) rotate(240deg)`,opacity:0}],{duration:900+Math.random()*400,easing:'ease-out'}).onfinish=()=>s.remove();}}
function fxImg(key,w){const i=mkImg(key,'fx');const r=fit(i,key,w);const b=document.createElement('div');b.style.cssText=`position:absolute;width:${r.w}px;height:${r.h}px;left:0;top:0;pointer-events:none`;b.className='fxbox';b.appendChild(i);fxEl.appendChild(b);b._w=r.w;b._h=r.h;return b;}
function fly(key,w,from,to,dur,{lift=120,spin=200,endScale=.7,fade=true}={}){
  const b=fxImg(key,w),hw=b._w/2,hh=b._h/2;
  const f=`translate(${from.x-hw}px,${from.y-hh}px)`,m=`translate(${(from.x+to.x)/2-hw}px,${Math.min(from.y,to.y)-lift-hh}px)`,t=`translate(${to.x-hw}px,${to.y-hh}px)`;
  const an=b.animate([{transform:f+' rotate(0) scale(1)',opacity:1},{transform:m+` rotate(${spin/2}deg) scale(1.05)`,opacity:1,offset:.5},{transform:t+` rotate(${spin}deg) scale(${endScale})`,opacity:1,offset:.92},{transform:t+` rotate(${spin}deg) scale(${endScale*.6})`,opacity:fade?0:1}],{duration:dur,easing:'ease-in-out',fill:'forwards'});
  return new Promise(r=>an.onfinish=()=>{b.remove();r();});}
function falling(key,w,anchor,landY,n,dur,jitter=16){
  for(let i=0;i<n;i++){setTimeout(()=>{const b=fxImg(key,w*(.7+Math.random()*.6)),x=anchor.x+(Math.random()-.5)*jitter*2;
    b.animate([{transform:`translate(${x-b._w/2}px,${anchor.y}px) rotate(0)`,opacity:0},{opacity:1,offset:.15},{transform:`translate(${x+(Math.random()-.5)*20-b._w/2}px,${landY}px) rotate(${Math.random()*200-100}deg)`,opacity:1,offset:.9},{transform:`translate(${x-b._w/2}px,${landY+8}px) scale(.5)`,opacity:0}],{duration:dur*.6+Math.random()*dur*.4,easing:'ease-in'}).onfinish=()=>b.remove();},i*(dur*.9/n));}}

/* ---------- Pour animation for cups (milk/flour/sugar) ---------- */
async function pour(id,streamKind){
  const o=objs[id],c=L[id],ROT=-38,th=ROT*Math.PI/180;
  const lx=-o.w*.44,ly=-o.h*.2;  // spout/rim point in local coords
  const rx=lx*Math.cos(th)-ly*Math.sin(th),ry=lx*Math.sin(th)+ly*Math.cos(th);
  const anchor={x:L.bowl.cx+15,y:L.bowl.cy-178};
  const tcx=anchor.x-rx,tcy=anchor.y-ry;
  o.el.classList.remove('glow','snap','dragging');o.el.classList.add('anim');
  setT(o,tcx-c.cx,tcy-c.cy,ROT);await sleep(750);
  if(streamKind==='milk'){
    SFX.pour();const w=L.bowl.w*.4,b=fxImg('milkStream',w);const a=A.milkStream,bb=a.bb,k=w/(bb[2]-bb[0]);
    b.style.left=(anchor.x-w)+'px';b.style.top=(anchor.y-4)+'px';b.style.transformOrigin='100% 0';
    b.animate([{transform:'scaleY(.05)',opacity:0},{transform:'scaleY(1)',opacity:1,offset:.25},{transform:'scaleY(1)',opacity:1,offset:.85},{opacity:0}],{duration:1500,fill:'forwards'}).onfinish=()=>b.remove();
    await sleep(900);setBowl('bowlMilk');await sleep(700);
  }else{
    SFX.powder();falling(streamKind==='flour'?'flourPile':'sugarPile',streamKind==='flour'?34:28,anchor,L.bowl.cy-45,streamKind==='flour'?22:26,1100,12);
    await sleep(700);setBowl(streamKind==='flour'?'bowlFlour':'bowlSugar');await sleep(700);
  }
  setT(o,0,0,0);await sleep(650);o.el.classList.remove('anim');
}
async function addEggs(){
  const o=objs.eggs,c=L.eggs,bc=bowlCentre();
  for(let i=0;i<2;i++){
    SFX.pop();await fly('egg',L.bowl.w*.16,{x:c.cx+(i?35:-35),y:c.cy-10},{x:bc.x+(i?40:-40),y:bc.y-70},800,{lift:110,spin:i?160:-160,endScale:1,fade:false}).catch(()=>{});
    SFX.crack();const cb=fxImg('eggCracked',L.bowl.w*.34);cb.style.left=(bc.x+(i?30:-30)-cb._w/2)+'px';cb.style.top=(bc.y-30-cb._h/2)+'px';
    cb.animate([{transform:'scale(.2)',opacity:0},{transform:'scale(1.15)',opacity:1,offset:.35},{transform:'scale(1)',opacity:1,offset:.8},{transform:'scale(1)',opacity:0}],{duration:900}).onfinish=()=>cb.remove();
    sparkles(bc.x,bc.y-40,6,60);await sleep(i?700:500);
  }
  setBowl('bowlEggs');await sleep(600);
}
async function addPieces(key,w,count,from,nextBowl,lift){
  const bc=bowlCentre();
  for(let i=0;i<count;i++){SFX.plop();
    const to={x:bc.x+(Math.random()-.5)*150,y:bc.y+(Math.random()-.5)*50};
    fly(key,w,{x:from.x+(Math.random()-.5)*60,y:from.y+(Math.random()-.5)*30},to,750,{lift,spin:Math.random()*240-120,endScale:.8});
    await sleep(count>3?260:420);}
  await sleep(650);setBowl(nextBowl);await sleep(600);
}

/* ---------- Adding an ingredient ---------- */
async function addIngredient(id){
  if(!game.begin(id))return;clearHint();SFX.unlock();
  try{
    if(id==='milk')await pour('milk','milk');
    else if(id==='flour')await pour('flour','flour');
    else if(id==='sugar')await pour('sugar','sugar');
    else if(id==='eggs')await addEggs();
    else if(id==='butter')await addPieces('butterCube',L.bowl.w*.17,3,{x:L.butter.cx,y:L.butter.cy},'bowlButter',130);
    else if(id==='choco')await addPieces('chocoPiece',L.bowl.w*.2,5,{x:L.choco.cx,y:L.choco.cy-20},'bowlChocoAdded',170);
  }catch(e){console.error(e);}
  game.commit(id);objs[id].el.classList.add('done');onProgress(id);
}
function onProgress(id){
  const bc=bowlCentre();SFX.success();sparkles(bc.x,bc.y-30,12);
  if(id==='choco'){
    toast(T('Chocolate Added!'));instr(T("Let's Mix!"),T('Tap the mixer to make the batter'));
    markCurrent('mixer');hint('mixer');return;
  }
  toast(OK_TEXT[id]);setTick(id,true);
  if(id==='flour')setStars(1);if(id==='sugar')setStars(2);
  if(id==='butter'){
    setStars(3);unlockMixer();return;
  }
  const n=game.nextIngredient;markCurrent(n);setTimeout(()=>{if(game.nextIngredient!==n||game.busy)return;instr(STEP_TEXT[n]);hint(n);},900);
}
function unlockMixer(){
  const m=objs.mixer,c=L.mixer;lockEl.classList.add('gone');m.el.classList.remove('locked');
  setTimeout(()=>lockEl.classList.add('hidden'),600);SFX.unlockFx();sparkles(c.cx,c.cy,22,160);
  toast(T('All Ingredients Added! Your Mixer Is Ready!'));
  instr(T('Your Turn!'),T('Tap the mixer, or add the chocolate first'));
  m.el.classList.add('glow');objs.choco.el.classList.add('glow');markCurrent('mixer');   // اختيارين: من غير إيد بتشاور
}
/* ---------- Mixing ---------- */
async function startMix(){
  if(!game.beginMix())return;clearHint();SFX.unlock();
  const m=objs.mixer,c=L.mixer,bc=bowlCentre();
  const choco=game.chocoAdded;
  toast(choco?T('Chocolate Cupcakes!'):T('Vanilla Cupcakes!'));
  instr(T('Mixing Your Ingredients...'));
  /* put the beaters (lower-left of the mixer image) over the bowl */
  const bx=c.cx-m.w*.5+m.w*.24,by=c.cy-m.h*.5+m.h*.86;
  m.el.classList.add('anim');setT(m,bc.x-bx,bc.y-60-by,-8);await sleep(750);
  m.el.classList.remove('anim');m.el.classList.add('mixer-run');m.el.style.zIndex=41;
  bowlEl.classList.add('mixing');const sw=[];
  [[.62,.26],[.4,.16]].forEach(([wf,hf],i)=>{const s=document.createElement('div');s.className='swirl';const w=L.bowl.w*wf,h=L.bowl.w*hf;s.style.cssText=`width:${w}px;height:${h}px;left:${bc.x-w/2}px;top:${bc.y-h/2}px;animation-duration:${.7+i*.3}s${i?';animation-direction:reverse':''}`;fxEl.appendChild(s);sw.push(s);});
  const stopSnd=SFX.mix();
  await sleep(3300);
  setBowl(choco?'bowlChocoReady':'bowlVanilla');
  await sleep(900);
  if(stopSnd)stopSnd();sw.forEach(s=>s.remove());bowlEl.classList.remove('mixing');
  m.el.classList.remove('mixer-run');m.el.classList.add('anim');setT(m,0,0,0);
  await sleep(700);m.el.classList.remove('anim');m.el.style.zIndex='';m.el.classList.add('done');
  game.finishMix();onBatterReady();
}
function onBatterReady(){
  const bc=bowlCentre();setTick('mixer',true);markCurrent(null);setStars(4);SFX.done();sparkles(bc.x,bc.y,26,220);
  instr(T('Your Batter Is Ready!'),game.chocoAdded?T('Chocolate Cupcakes!'):T('Vanilla Cupcakes!'));
  toast(T('Your Batter Is Ready!'));
  if(game.showNext){nextBtn.classList.remove('hidden');}
}

/* ---------- Drag & drop / tap ---------- */
let scale=1,drag=null;
const toStage=(cx,cy)=>{const r=stage.getBoundingClientRect();return{x:(cx-r.left)/scale,y:(cy-r.top)/scale};};
function inBowl(p){const b=L.bowl,h=visH('bowlEmpty',b.w);return Math.abs(p.x-b.cx)<b.w*.62&&Math.abs(p.y-(b.cy-30))<h*.75;}
function onDown(e,id){
  if(drag||game.busy&&id!=='mixer')return;
  if(game.busy)return;
  SFX.unlock();const o=objs[id];e.preventDefault();
  try{o.el.setPointerCapture(e.pointerId);}catch(_){}
  drag={id,o,pid:e.pointerId,sx:e.clientX,sy:e.clientY,tx:o.tx,ty:o.ty,moved:false};
  o.el.classList.remove('snap');
  o.el.addEventListener('pointermove',onMove);o.el.addEventListener('pointerup',onUp);o.el.addEventListener('pointercancel',onUp);
}
function onMove(e){
  if(!drag||e.pointerId!==drag.pid)return;
  const dx=(e.clientX-drag.sx)/scale,dy=(e.clientY-drag.sy)/scale;
  if(!drag.moved&&Math.hypot(dx,dy)<9)return;
  if(!drag.moved){drag.moved=true;drag.o.el.classList.add('dragging');}
  setT(drag.o,drag.tx+dx,drag.ty+dy,0);
}
function onUp(e){
  if(!drag||e.pointerId!==drag.pid)return;
  const {id,o,moved}=drag;o.el.removeEventListener('pointermove',onMove);o.el.removeEventListener('pointerup',onUp);o.el.removeEventListener('pointercancel',onUp);
  try{o.el.releasePointerCapture(e.pointerId);}catch(_){}
  o.el.classList.remove('dragging');drag=null;
  const p=toStage(e.clientX,e.clientY),dropped=moved&&inBowl(p);
  if(moved&&!dropped){o.el.classList.add('snap');setT(o,0,0,0);return;}  // dropped elsewhere: just return home
  o.el.classList.add('snap');setT(o,0,0,0);attempt(id);   // tap OR drop on bowl
}
function shake(id){const el=objs[id].el;el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');setTimeout(()=>el.classList.remove('shake'),450);}
function attempt(id){
  if(id==='mixer'){
    const c=game.canMix();
    if(c.ok){startMix();return;}
    if(c.reason==='locked'){SFX.wrong();shake('mixer');toast(T('Add all 5 ingredients first!'),'warn');}
    return;
  }
  const c=game.canAdd(id);
  if(c.ok){addIngredient(id);return;}
  if(c.reason==='busy')return;
  SFX.wrong();shake(id);
  if(c.reason==='locked')toast(T('Add all 5 ingredients first!'),'warn');
  else if(c.reason==='mixed')toast(T('The batter is already mixed!'),'warn');
  else if(c.reason==='order'){const n=game.nextIngredient;toast(I18N.S('addFirst',{name:NICE[n]}),'warn');}
  else toast(T('Already added!'),'warn');
}

/* ---------- NEXT: يروح لمرحلة التزيين ---------- */
nextBtn.addEventListener('click',()=>{
  if(!game.showNext)return;SFX.pop();
  if(game.chocoAdded){showWrong();return;}   // ماما طالبة فانيليا -> رجوع لشاشة المراحل
  const detail={flavor:game.selectedFlavor};
  window.dispatchEvent(new CustomEvent('cupcake:next',{detail}));
  if(typeof window.onNextStage==='function'){window.onNextStage(detail);return;}
  location.href=I18N.withLang(NEXT_PAGE);
});

/* ---------- مكون غلط ---------- */
function showWrong(){
  nextBtn.classList.add('hidden');$('toast').classList.remove('show');
  $('wrong').classList.remove('hidden');
  if(window.CAudio)CAudio.lose();
  $('wrongBtn').focus();
}
$('wrongBtn').addEventListener('click',()=>{location.href=I18N.withLang(LEVELS_PAGE);});

function resetGame(){
  game.reset();clearHint();fxEl.innerHTML='';
  Object.values(objs).forEach(o=>{o.el.className='obj';o.el.style.transform='';o.el.style.zIndex='';o.tx=o.ty=0;});
  objs.mixer.el.classList.add('locked');lockEl.classList.remove('gone','hidden');
  nextBtn.classList.add('hidden');$('toast').classList.remove('show');
  bowlEl.classList.remove('mixing');setBowl('bowlEmpty');setStars(0);LIST_ORDER.forEach(k=>setTick(k,false));markCurrent('milk');
  instr(STEP_TEXT.milk,T("Let's Make Cupcakes!"));hint('milk');
}

/* ---------- Layout / scaling: مقاس الديسكتوب (16:9) على أي شاشة ---------- */
function relayout(){
  L=LAYOUTS.land;
  stage.style.width=L.W+'px';stage.style.height=L.H+'px';
  scale=$('frame').clientWidth/L.W;
  stage.style.transform=`scale(${scale})`;
  layoutBowl();Object.keys(objs).forEach(layoutObj);layoutList();
  $('toast').style.top=(L.toastY-30)+'px';
  if(handEl&&!game.busy){const cur=game.state==='READY_TO_MIX'?'mixer':game.nextIngredient;if(cur)hint(cur);}
}
addEventListener('resize',relayout);addEventListener('orientationchange',relayout);

/* ---------- Boot: preload every asset, then start ---------- */
function preload(){
  const keys=Object.keys(A);let n=0;
  return Promise.all(keys.map(k=>new Promise(res=>{const i=new Image();i.onload=i.onerror=()=>{if(!i.naturalWidth)reportMissing(A[k].src);$('loadingSub').textContent=I18N.S('loading',{pct:Math.round(++n/keys.length*100)});res();};i.src=enc(A[k].src);})));
}
relayout();setBowl('bowlEmpty');setStars(0);markCurrent('milk');
preload().then(()=>{
  relayout();$('loading').style.opacity=0;setTimeout(()=>$('loading').classList.add('hidden'),500);
  instr(STEP_TEXT.milk,T("Let's Make Cupcakes!"));hint('milk');
});
window.__cupcake={game,attempt,objs,get L(){return L;}};
})();
