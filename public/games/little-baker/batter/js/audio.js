/* Locally generated sound effects (no audio files, no network). */
(function(){
let ctx=null;
const MIXER_SRC='../audio/electric mixer game.mp3';
function muted(){try{return !!JSON.parse(localStorage.getItem('cupcake.levelselect.v1')||'{}').muted;}catch(e){return false;}}
function C(){try{if(JSON.parse(localStorage.getItem('cupcake.levelselect.v1')||'{}').muted)return null;}catch(e){}if(!ctx){try{ctx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(ctx&&ctx.state==='suspended')ctx.resume();return ctx;}
function tone(f,d,type='sine',v=.15,when=0,slide=0){const c=C();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+when;
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(f+slide,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.05);}
function noise(d,freq=900,v=.12,q=.8){const c=C();if(!c)return;const n=c.sampleRate*d,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q;
  const g=c.createGain();g.gain.value=v;s.connect(f).connect(g).connect(c.destination);s.start();}
window.SFX={
  unlock(){C();},
  pour(){noise(1.2,700,.14);tone(300,1,'sine',.04,0,200);},
  powder(){noise(1.1,2500,.09,.4);},
  pop(){tone(520,.12,'sine',.18,0,300);},
  crack(){noise(.12,3000,.2,2);tone(180,.1,'square',.06);},
  plop(){tone(260,.15,'sine',.2,0,-120);},
  success(){[523,659,784].forEach((f,i)=>tone(f,.25,'triangle',.14,i*.1));},
  unlockFx(){[659,784,988,1319].forEach((f,i)=>tone(f,.3,'triangle',.13,i*.09));},
  wrong(){tone(220,.18,'sine',.12,0,-60);tone(190,.2,'sine',.1,.12,-40);},
  /* صوت الميكسر: ملف الـ mp3 بتاعك (audio/electric mixer.mp3) - نسخة متظبطة الصوت والبداية */
  mix(){
    if(muted())return null;
    let au;try{au=new Audio(encodeURI(MIXER_SRC));}catch(e){return null;}
    au.loop=true;au.volume=1;au.play().catch(()=>{});
    return()=>{try{let v=au.volume;const t=setInterval(()=>{v-=.12;if(v<=0){clearInterval(t);au.pause();au.src='';}else au.volume=v;},30);}catch(e){}};
  },
  done(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.35,'triangle',.14,i*.1));}
};
})();
