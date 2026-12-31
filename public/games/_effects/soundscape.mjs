// Original local procedural audio. The small score and foley instruments below
// are composed for Little Joy Arcade; no samples, downloads or external calls.
// Audio is unlocked by the player's gesture; every bus has independent gain.
const KEY='lja:soundscape:v1';
const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
const finite=(value,fallback)=>typeof value==='number'&&Number.isFinite(value)?clamp(value):fallback;
export function readSoundscape(storage,legacySound=true){
 let value;try{value=JSON.parse(storage?.getItem(KEY))}catch{}
 return {music:typeof value?.music==='boolean'?value.music:legacySound,ambience:typeof value?.ambience==='boolean'?value.ambience:legacySound,
  effectsVolume:finite(value?.effectsVolume,.65),musicVolume:finite(value?.musicVolume,.30),ambienceVolume:finite(value?.ambienceVolume,.38)};
}
export function writeSoundscape(storage,prefs){try{storage?.setItem(KEY,JSON.stringify(prefs))}catch{}}
export const soundscapeKey=KEY;
const profiles={
 harbor:{name:'Harbor breeze',bpm:74,root:57,chords:[0,5,2,7],scale:[0,2,4,7,9,12,14],voice:'sine',ambience:'water',foley:'wood'},
 garden:{name:'Garden morning',bpm:84,root:60,chords:[0,4,5,2],scale:[0,2,4,7,9,12,16],voice:'sine',ambience:'garden',foley:'soft'},
 kitchen:{name:'Cozy kitchen',bpm:92,root:55,chords:[0,7,5,2],scale:[0,2,4,7,9,12,16],voice:'triangle',ambience:'room',foley:'glass'},
 word:{name:'Quiet reading nook',bpm:72,root:60,chords:[0,2,7,5],scale:[0,2,4,7,9,12,14],voice:'sine',ambience:'room',foley:'wood'},
 puzzle:{name:'Puzzle studio',bpm:86,root:53,chords:[0,5,7,2],scale:[0,2,3,5,7,10,12],voice:'triangle',ambience:'room',foley:'glass'},
 retro:{name:'Arcade evening',bpm:106,root:48,chords:[0,3,5,7],scale:[0,3,5,7,10,12,15],voice:'triangle',ambience:'air',foley:'digital'},
 flight:{name:'Sky ride',bpm:96,root:55,chords:[0,2,5,7],scale:[0,2,4,7,9,12,14],voice:'triangle',ambience:'air',foley:'soft'},
 sports:{name:'Courtside',bpm:108,root:48,chords:[0,5,3,7],scale:[0,2,3,5,7,10,12],voice:'triangle',ambience:'air',foley:'impact'},
 tabletop:{name:'Tabletop lounge',bpm:78,root:53,chords:[0,2,5,7],scale:[0,2,4,7,9,12,14],voice:'triangle',ambience:'room',foley:'wood'},
 space:{name:'Deep-space drift',bpm:70,root:45,chords:[0,3,7,5],scale:[0,3,5,7,10,12,15],voice:'sine',ambience:'air',foley:'digital'}
};
export function profileFor(title=''){
 const id=String(title).toLowerCase().replaceAll(' ','-');
 let name='puzzle';
 if(/space|nebula|galactic|cosmic|meteor|orbit|comet|lunar|echo-vault/.test(id))name='space';
 else if(/biplane|kite|airship|flight|sky-ride|glider|balloon|wing|cloudline/.test(id))name='flight';
 else if(/basket|hoop|shot|free-throw|tennis|ball-kick|soccer|court|hockey|sport|bowling/.test(id))name='sports';
 else if(/ferry|boat|harbor|harbour|canoe|raft|rowboat|river|buoy|ocean|dock|water|tide|sail|koi|reef|lake|marine|jellyfish|seaside/.test(id))name='harbor';
 else if(/chess|mahjong|domino|solitaire|backgammon|checkers|scopa|tabletop|card|reversi/.test(id))name='tabletop';
 else if(/word|letter|crossword|nectar-hex|meadow-wheel|rhyme|anagram|cipher|fern|lexicon|syllable|vowel|spelling/.test(id))name='word';
 else if(/kitchen|cottage|cafe|tea|bak|pantry|soup|pancake|orchard|fruit|sandglass|cup|cook|pastry|jam|juice|citrus|patisserie|motel|clinic/.test(id))name='kitchen';
 else if(/garden|meadow|plant|petal|flower|bee|honey|leaf|butterfly|moss|forest|animal|pet-|catnap/.test(id))name='garden';
 else if(/retro|rally|arcade|racer|nibble|shooter|duel|breakout|invader|action|neon|pinball|platform|runner/.test(id))name='retro';
 let hash=2166136261;for(const c of id){hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0}
 const p=profiles[name];return {...p,id:name,variation:hash%16,root:p.root+[0,2,-2,3][(hash>>>8)%4],bpm:p.bpm+[-4,-2,0,2,4][(hash>>>16)%5]};
}
export function scoreNote(profile,step){
 const pos=step%16,bar=Math.floor(step/16)%4,shift=profile.chords[bar];
 const sequence=[0,2,4,1,3,5,2,4,6,3,1,4,2,5,3,0];
 const degree=(sequence[(pos+profile.variation)%16]+bar)%profile.scale.length;
 return {note:profile.root+shift+profile.scale[degree],bass:profile.root+shift-12,
  melody:pos%4!==3,low:pos%8===0,harmony:pos%8===4};
}
const hz=note=>440*2**((note-69)/12);
export function createSoundscape({profile,AudioContextClass,random=Math.random,onError=()=>{}}){
 let context=null,master=null,buses=null,noise=null,wind=null,interval=null,next=0,step=0,disposed=false,engaged=false,generation=0;
 let prefs={sound:true,...readSoundscape(null)};
 const voices=new Set();
 function safe(fn){try{return fn()}catch(error){onError(error)}}
 function disposeVoice(voice){if(!voices.delete(voice))return;for(const n of voice.nodes)safe(()=>n.disconnect())}
 function stopVoice(voice){safe(()=>voice.source.stop());disposeVoice(voice)}
 function stopAll(){for(const voice of [...voices])stopVoice(voice);wind=null}
 function init(){
  if(context)return true;if(disposed||!AudioContextClass)return false;
  context=new AudioContextClass();master=context.createGain();master.gain.value=.7;
  const limiter=context.createDynamicsCompressor();limiter.threshold.value=-19;limiter.ratio.value=5;limiter.attack.value=.005;limiter.release.value=.13;
  master.connect(limiter).connect(context.destination);
  buses={effects:context.createGain(),music:context.createGain(),ambience:context.createGain()};
  for(const b of Object.values(buses)){b.gain.value=0;b.connect(master)}
  noise=context.createBuffer(1,Math.ceil(context.sampleRate*2.1),context.sampleRate);
  const d=noise.getChannelData(0);let brown=0;
  for(let i=0;i<d.length;i++){brown=(brown+.036*(random()*2-1))*.9975;brown=clamp(brown,-.8,.8);d[i]=brown*.55+(random()*2-1)*.26}
  return true;
 }
 function level(bus,value){if(!buses)return;const p=buses[bus].gain;p.cancelScheduledValues(context.currentTime);p.setTargetAtTime(value,context.currentTime,.018)}
 function syncGains(){level('effects',engaged&&prefs.sound?prefs.effectsVolume:0);level('music',engaged&&prefs.music?prefs.musicVolume:0);level('ambience',engaged&&prefs.ambience?prefs.ambienceVolume:0)}
 function voice({bus='effects',at=context.currentTime,length=.2,f=440,to=f,type='sine',volume=.15,attack=.008,release=length*.6,filter=0,noiseVoice=false}){
  if(!context||!engaged||voices.size>=46)return;
  const src=noiseVoice?context.createBufferSource():context.createOscillator(),amp=context.createGain(),nodes=[src,amp];
  if(noiseVoice){src.buffer=noise;src.loop=true}else{src.type=type;src.frequency.setValueAtTime(Math.max(20,f),at);src.frequency.exponentialRampToValueAtTime(Math.max(20,to),at+length)}
  let tail=src;
  if(filter){const filt=context.createBiquadFilter();filt.type='lowpass';filt.frequency.value=filter;filt.Q.value=.45;tail.connect(filt);tail=filt;nodes.push(filt)}
  tail.connect(amp).connect(buses[bus]);
  const v={source:src,nodes,bus};voices.add(v);src.onended=()=>disposeVoice(v);
  amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),at+Math.min(attack,length*.35));amp.gain.exponentialRampToValueAtTime(Math.max(.00019,volume*.53),at+Math.max(length*.38,length-release));amp.gain.exponentialRampToValueAtTime(.0001,at+length);
  try{src.start(at);src.stop(at+length+.01)}catch{stopVoice(v)}
 }
 function atmosphere(){
  if(wind||!prefs.ambience)return;
  const src=context.createBufferSource(),filter=context.createBiquadFilter(),amp=context.createGain(),lfo=context.createOscillator(),depth=context.createGain();
  src.buffer=noise;src.loop=true;filter.type='lowpass';filter.frequency.value=({water:650,garden:900,room:400,air:440})[profile.ambience]||440;
  amp.gain.value=.19;lfo.type='sine';lfo.frequency.value=profile.ambience==='water'?.19:.08;depth.gain.value=.07;
  lfo.connect(depth).connect(amp.gain);src.connect(filter).connect(amp).connect(buses.ambience);
  const v={source:src,nodes:[src,filter,amp,lfo,depth],bus:'ambience'};voices.add(v);const lv={source:lfo,nodes:[lfo,depth],bus:'ambience'};voices.add(lv);src.onended=()=>{disposeVoice(v);safe(()=>lfo.stop());disposeVoice(lv);if(wind===v)wind=null};lfo.onended=()=>disposeVoice(lv);
  src.start();lfo.start();wind=v;
 }
 function tick(){
  if(disposed||!engaged||!context||context.state!=='running')return;
  const now=context.currentTime;if(next<now-.05)next=now+.05;
  atmosphere();
  // Two eighth-note steps per beat. A title-specific offset gives each game
  // a different motif, while the four phrase harmonies remain coherent.
  const beat=60/profile.bpm/2;
  while(next<now+.20){
   const s=scoreNote(profile,step);
   if(prefs.music){
    if(s.melody)voice({bus:'music',at:next,length:beat*1.37,f:hz(s.note),type:profile.voice,volume:.105,attack:.018,filter:profile.id==='retro'?2400:4200});
    if(s.low)voice({bus:'music',at:next,length:beat*3.8,f:hz(s.bass),type:'sine',volume:.12,attack:.11});
    if(s.harmony)voice({bus:'music',at:next,length:beat*3.4,f:hz(s.bass+19),type:'sine',volume:.048,attack:.16});
    if(['retro','sports','kitchen'].includes(profile.id)&&step%8===4)voice({bus:'music',at:next,length:.09,noiseVoice:true,filter:profile.id==='kitchen'?2200:1000,volume:.035,attack:.007});
   }
   if(prefs.ambience&&step%32===7&&profile.ambience==='garden')voice({bus:'ambience',at:next,length:.18,f:1420,to:1860,volume:.027,attack:.03});
   if(prefs.ambience&&step%24===12&&profile.ambience==='water')voice({bus:'ambience',at:next,length:1.2,noiseVoice:true,filter:1200,volume:.048,attack:.28,release:.7});
   if(prefs.ambience&&profile.id==='kitchen'&&step%19===5)voice({bus:'ambience',at:next,length:.16,noiseVoice:true,filter:1800,volume:.042,attack:.02});
   if(prefs.ambience&&profile.id==='flight'&&step%40===16)voice({bus:'ambience',at:next,length:1.8,noiseVoice:true,filter:830,volume:.045,attack:.35,release:1.1});
   step++;next+=beat;
  }
 }
 function start(){
  if(disposed||!engaged||!context||context.state!=='running')return;
  syncGains();if(!interval){next=context.currentTime+.05;tick();interval=setInterval(()=>safe(tick),100)}
 }
 function unlock(){
  if(disposed||(!prefs.sound&&!prefs.music&&!prefs.ambience))return;
  engaged=true;const stamp=++generation;
  return safe(()=>{if(!init())return;syncGains();if(context.state==='running'){start();return Promise.resolve()}return Promise.resolve(context.resume()).then(()=>{if(stamp===generation&&engaged)start()}).catch(onError)})
 }
 function pause(){
  engaged=false;generation++;clearInterval(interval);interval=null;
  if(context){syncGains();stopAll();safe(()=>context.suspend().catch(onError))}
 }
 function update(value){
  prefs={...prefs,...value};syncGains();
  for(const bus of ['effects','music','ambience'])if(!(bus==='effects'?prefs.sound:prefs[bus])){
   for(const v of [...voices])if(v.bus===bus)stopVoice(v);if(bus==='ambience')wind=null;
  }
  if(!prefs.sound&&!prefs.music&&!prefs.ambience){pause();return}
  if(engaged&&context?.state==='running')start();
 }
 function play(kind){
  if(!engaged||!prefs.sound||!context||context.state!=='running')return false;
  const now=context.currentTime+.008,v=profile.foley,f=(v==='wood'?320:v==='glass'?710:v==='impact'?105:v==='digital'?590:460)*(.97+random()*.06);
  safe(()=>{
   if(kind==='select'){
    voice({at:now,length:v==='impact'?.13:.10,f,to:f*.67,type:v==='wood'||v==='impact'?'triangle':'sine',volume:.19});
    voice({at:now,length:.052,noiseVoice:true,filter:v==='glass'?3900:1000,volume:.10});
   }else if(kind==='blocked'){
    voice({at:now,length:.18,f:164,to:85,type:'triangle',volume:.19});
    voice({at:now,length:.10,noiseVoice:true,filter:550,volume:.085});
   }else if(kind==='match'){
    voice({at:now,length:.20,f:f*1.15,to:f*1.1,type:'sine',volume:.18});
    voice({at:now+.055,length:.25,f:f*1.7,type:'sine',volume:.14});
    voice({at:now,length:.105,noiseVoice:true,filter:2000,volume:.085});
   }else if(kind==='complete'){
    // An original four-note celebration with a soft sparkle tail.
    [0,4,9,14].forEach((n,i)=>voice({at:now+i*.09,length:.38+i*.025,f:hz(profile.root+12+n),type:'sine',volume:.16-i*.018,attack:.012}));
    voice({at:now+.18,length:.36,noiseVoice:true,filter:3400,volume:.06,attack:.05});
   }
  });
  return true;
 }
 function dispose(){if(disposed)return;pause();disposed=true;safe(()=>context?.close().catch(onError));context=null}
 return {unlock,pause,update,play,dispose,get state(){return {engaged,running:context?.state==='running',voiceCount:voices.size,profile:profile.id}}};
}
