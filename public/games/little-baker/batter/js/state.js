/* Game state machine — no DOM here. */
(function(){
const ORDER=['milk','flour','eggs','sugar','butter'];
const STATES=['MILK','FLOUR','EGGS','SUGAR','BUTTER','READY_TO_MIX','MIXING','BATTER_READY'];
class Game{
  constructor(){this.reset();}
  reset(){
    this.state='MILK';
    this.milkAdded=false;this.flourAdded=false;this.eggsAdded=false;this.sugarAdded=false;this.butterAdded=false;
    this.chocoAdded=false;   // اختياري (ومش المطلوب من ماما)
    this.mixingFinished=false;this.batterVisible=false;this.busy=false;
  }
  get selectedFlavor(){return this.chocoAdded?'chocolate':'vanilla';}
  get mixerUnlocked(){return this.milkAdded&&this.flourAdded&&this.eggsAdded&&this.sugarAdded&&this.butterAdded;}
  get showNext(){return this.mixingFinished&&this.batterVisible;}
  get nextIngredient(){return ORDER.find(k=>!this[k+'Added']);}
  canAdd(id){
    if(this.busy)return{ok:false,reason:'busy'};
    if(this[id+'Added'])return{ok:false,reason:'done'};
    if(id==='choco'){   // الشيكولاتة: بعد الـ 5 مكونات وقبل الخلط
      if(!this.mixerUnlocked)return{ok:false,reason:'locked'};
      return this.state==='READY_TO_MIX'?{ok:true}:{ok:false,reason:'mixed'};
    }
    return this.nextIngredient===id?{ok:true}:{ok:false,reason:'order'};
  }
  canMix(){
    if(this.busy)return{ok:false,reason:'busy'};
    if(!this.mixerUnlocked)return{ok:false,reason:'locked'};
    return this.state==='READY_TO_MIX'?{ok:true}:{ok:false,reason:'busy'};
  }
  begin(id){const c=this.canAdd(id);if(!c.ok)return false;this.busy=true;return true;}
  commit(id){
    this[id+'Added']=true;this.busy=false;
    const i=ORDER.indexOf(id);
    if(i>=0)this.state=STATES[i+1];
  }
  beginMix(){if(!this.canMix().ok)return false;this.busy=true;this.state='MIXING';return true;}
  finishMix(){this.mixingFinished=true;this.batterVisible=true;this.busy=false;this.state='BATTER_READY';}
}
window.Game=Game;window.GAME_ORDER=ORDER;
})();
