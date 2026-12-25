// Arcade hoverboard physics: fixed-speed course, spring hop and a steerable midair spin.
// Ground is continuous, not a platformer; success depends on clean landing and ring route.
export const CW=480,CH=360,PI2=Math.PI*2;
export const CRUISER_STAGES=[
 {name:'Harbor Promenade',subtitle:'Learn spring hops and a clean landing',speed:150,length:1450,goal:2,stuntGoal:0,shield:4,theme:['#2b416c','#f1ad93','#8be9dd'],rings:[245,525,865,1200],cones:[305,925],hill:1},
 {name:'Copper Ridge',subtitle:'Rolling ramps and one landed stunt',speed:164,length:1690,goal:3,stuntGoal:1,shield:4,theme:['#4e346f','#ffbd8e','#9bf0c9'],rings:[244,535,840,1160,1460],cones:[308,900,1220],hill:1.25},
 {name:'Aurora Skyline',subtitle:'Fast ramps, six gates and two landed stunts',speed:178,length:1920,goal:4,stuntGoal:2,shield:4,theme:['#173868','#9ab8fe','#ffd68a'],rings:[245,535,835,1135,1435,1730],cones:[310,605,905,1500],hill:1.45}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function groundY(stage,x){let h=CRUISER_STAGES[stage].hill;return 264+h*(17*Math.sin((x-30)*.012)+9*Math.sin(x*.025+1.3));}
export function slope(stage,x){return Math.atan2(groundY(stage,x+2)-groundY(stage,x-2),4)}
export function makeCruiser(stage=0){let l=CRUISER_STAGES[stage];return {stage,status:'ready',x:0,y:groundY(stage,0)-7,vy:0,angle:slope(stage,0),air:false,airT:0,spinRot:0,holdT:0,prevJump:false,health:l.shield,invuln:0,score:0,rings:l.rings.map((x,i)=>({x,y:groundY(stage,x)-112-(i%2)*8,taken:false})),cones:l.cones.map(x=>({x,hit:false})),taken:0,tricks:0,t:0,feedback:[],lastLand:'',streak:0};}
export function startCruiser(s){if(s.status==='ready')s.status='playing';return s}
function cue(s,kind,text,x=s.x,y=s.y){s.feedback.push({kind,text,x,y})}
function hit(s,text){if(s.invuln>0)return;s.health--;s.streak=0;s.invuln=1;s.score=Math.max(0,s.score-30);cue(s,'blocked',text);if(s.health<=0)s.status='lost'}
export function stepCruiser(s,input={},dt=1/60){s.feedback=[];if(s.status!=='playing')return s;dt=clamp(dt,0,.04);let l=CRUISER_STAGES[s.stage];s.t+=dt;s.invuln=Math.max(0,s.invuln-dt);s.x+=l.speed*dt;let gy=groundY(s.stage,s.x)-7,a=slope(s.stage,s.x);
 if(input.jump&&!s.prevJump&&!s.air){s.air=true;s.vy=-326;s.airT=0;s.holdT=0;s.spinRot=0;s.angle=a;cue(s,'select','Spring hop')}
 s.prevJump=!!input.jump;
 if(s.air){s.airT+=dt;if(input.jump&&s.holdT<.21){s.vy-=360*dt;s.holdT+=dt}if(input.spin){let turn=7.2*dt;s.angle+=turn;s.spinRot+=turn}else{let diff=wrapAngle(s.angle-a);if(Math.abs(diff)<1.65||gy-s.y<45){let align=clamp(diff,-6.8*dt,6.8*dt);s.angle-=align}}
  s.vy+=620*dt;s.y+=s.vy*dt;
  if(s.y>=gy&&s.vy>=0&&s.airT>.12){let err=Math.abs(wrapAngle(s.angle-a)),spins=Math.floor((s.spinRot+.44)/PI2);s.air=false;s.y=gy;s.angle=a;s.vy=0;
   if(err>1.04){s.lastLand='Hard landing';hit(s,'Hard landing')}
   else if(spins>0){s.tricks+=spins;s.streak++;s.score+=spins*170+s.streak*20;s.lastLand=spins+'× clean spin';cue(s,'match',s.lastLand)}
   else{s.lastLand='Clean landing';s.score+=10}
  }
 }else{s.y=gy;s.angle=a}
 for(let r of s.rings)if(!r.taken&&Math.abs(s.x-r.x)<25&&s.air&&Math.abs((s.y-18)-r.y)<58){r.taken=true;s.taken++;s.score+=100;cue(s,'match','Sky ring',r.x,r.y)}
 for(let b of s.cones)if(!b.hit&&Math.abs(s.x-b.x)<17){let floor=groundY(s.stage,b.x);if(s.y>floor-34){b.hit=true;hit(s,'Foam cone')} }
 if(s.status==='playing'&&s.x>=l.length){s.status=s.taken>=l.goal&&s.tricks>=l.stuntGoal?'won':'lost';if(s.status==='won'){s.score+=s.health*35;cue(s,'complete','Course cleared')}else cue(s,'blocked','Finish reached • goals missed')}
 return s
}
export function cruiserSummary(s){return {stage:s.stage,status:s.status,taken:s.taken,tricks:s.tricks,score:s.score,health:s.health}}
