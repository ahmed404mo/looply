(function(){
'use strict';
/* ====== عدّل المحادثة من هنا ======
   from: 'mom' أو 'me'   |   text: الكلام   |   img: صورة (اختياري)  */
const I18N=window.BakerI18n||{T:x=>x,S:(k)=>k,withLang:u=>u};
const MOM_NAME=I18N.T('Mama');
const CUPCAKE_IMG='WhatsApp Image 2026-11-21 at 4.03.01 AM.webp';   // صورة الكيكة المطلوبة
const MSGS=[
  {voice:'intro_1',from:'mom',text:"Hi sweetie! 💜"},
  {voice:'intro_2',from:'me', text:"Hi Mama! 😊"},
  {voice:'intro_3',from:'mom',text:"Guess what I'm craving today?"},
  {voice:'intro_4',from:'me', text:"What is it?"},
  {voice:'intro_5',from:'mom',text:"Yummy cupcakes! 🧁"},
  {voice:'intro_6',from:'mom',text:"Can you bake some for me? You can do it all by yourself in the kitchen!"},
  {voice:'intro_7',from:'me', text:"Of course, Mama! But what should they look like?"},
  {voice:'intro_8',from:'mom',img:CUPCAKE_IMG,text:"Make it just like this one! Vanilla base, vanilla cream and a strawberry on top 🍓"},
  {voice:'intro_9',from:'me', text:"Perfect! I'm on it! 👩‍🍳"}
];

const $=id=>document.getElementById(id);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const box=$('intro'),body=$('chatBody'),btn=$('introNext');
let i=0,busy=false,started=false;
const enc=p=>encodeURI(p).replace(/#/g,'%23');
const clock=()=>new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
const scroll=()=>{body.scrollTop=body.scrollHeight;};

function bubble(m){
  const d=document.createElement('div');d.className='msg '+m.from;
  if(m.img){
    const im=new Image();im.alt=I18N.T('cupcake');im.src=enc(m.img);
    im.onload=scroll;
    im.onerror=()=>{const f=document.createElement('div');f.className='noimg';f.textContent='🧁';im.replaceWith(f);scroll();};
    d.appendChild(im);
  }
  const p=document.createElement('span');p.textContent=I18N.T(m.text);d.appendChild(p);
  const t=document.createElement('span');t.className='t';t.textContent=clock();d.appendChild(t);
  return d;
}
async function showNext(){
  if(busy)return;
  if(i>=MSGS.length){finish();return;}
  busy=true;btn.disabled=true;
  const m=MSGS[i++];
  if(m.from==='mom'){
    const ty=document.createElement('div');ty.className='typing';ty.innerHTML='<i></i><i></i><i></i>';
    body.appendChild(ty);scroll();await sleep(750+Math.min(m.text.length*8,700));ty.remove();
  }else await sleep(350);
  body.appendChild(bubble(m));scroll();
  if(window.CAudio)CAudio.msg(m.from);   // صوت الرسالة
  if(window.CVoice&&m.voice)CVoice.play('../audio/voice/'+m.voice+'.mp3');   // صوت ماما / البنت
  await sleep(250);
  btn.textContent=i>=MSGS.length?I18N.T("Let's Cook! ▶"):I18N.T('Next ▶');
  btn.disabled=false;busy=false;
}
function finish(){
  if(window.CVoice)CVoice.stop();
  box.classList.remove('show');
  setTimeout(()=>box.remove(),700);
  window.dispatchEvent(new CustomEvent('intro:done'));
}
function start(){
  if(started)return;started=true;
  $('chatName').textContent=MOM_NAME;
  box.classList.add('show');showNext();
}
btn.addEventListener('click',()=>{if(window.SFX)SFX.unlock();showNext();});
addEventListener('keydown',e=>{if(box.isConnected&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(!btn.disabled)btn.click();}});

const ld=$('loading');
const loadingDone=()=>!ld||ld.classList.contains('hidden')||ld.style.opacity==='0';
if(loadingDone())start();
else new MutationObserver((_,o)=>{if(loadingDone()){o.disconnect();start();}}).observe(ld,{attributes:true,attributeFilter:['class','style']});
})();
