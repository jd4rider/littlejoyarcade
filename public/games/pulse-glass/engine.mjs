import {W,H,TAU,clamp,basic,tick,burst,finish,gradient,dotField,circle,text,meter} from '../_action-100-kit/helpers.mjs'
const COL=['#ffd190','#c3a9ff','#9af4e7','#ffadc9']
export function create(seed){return {...basic(seed),phase:0,miss:0,streak:0,flash:0,judge:'WAIT',round:0}}
export function step(s,i,dt){if(s.done)return;tick(s,dt);s.flash=Math.max(0,s.flash-dt);s.phase+=dt*(.82+s.score*.012)
 if(i.pressed){let diff=Math.abs(s.phase-.75);if(diff<=.135){s.score++;s.streak++;s.judge=diff<.055?'PERFECT':'GOOD';burst(s,180,246,COL[s.round%4],20)}else{s.miss++;s.streak=0;s.judge='EARLY / LATE'}s.round++;s.phase=0;s.flash=.38}else if(s.phase>1){s.miss++;s.streak=0;s.phase=0;s.round++;s.judge='MISSED';s.flash=.35}
 if(s.score>=25)finish(s,true,'The glass sings in colour');else if(s.miss>=5)finish(s,false,'Find the next pulse')
}
export function draw(c,s){gradient(c,'#4a5b99','#372c62');dotField(c,0,s.time,'#c3d7ff54');let col=COL[s.round%4],r=25+s.phase*142;for(let k=0;k<4;k++)circle(c,180,246,45+k*38,null,'#b9ccff29',1);circle(c,180,246,131,null,'#fff9e8',5);circle(c,180,246,121,null,col+'66',3);circle(c,180,246,r,col+'24',col,5);circle(c,180,246,35,s.flash?col:'#796aa6','#e5d9ff',2);text(c,s.judge,180,246,11,s.flash?'#352e60':'#f4edff','center');meter(c,'HITS',s.score,25,'#b4efe0');text(c,'Miss '+s.miss+'/5',345,23,12,'#ffe1f2','right');text(c,s.streak>1?'Streak ×'+s.streak:'Tap the glowing rim',180,417,15,'#f9d7f1','center')}
