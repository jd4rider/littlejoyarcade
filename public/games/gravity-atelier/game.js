import {clamp,circle,line,box,text,glow,background} from '../physics-100-kit/kit.js?fx=1';
export const levels=[
{name:'Studio',start:[0,0],exit:[0,3],walls:[[1,1],[2,1],[4,1],[4,2],[1,4],[2,4],[3,4],[5,4]]},
{name:'Gallery',start:[0,1],exit:[5,4],walls:[[0,3],[1,3],[3,2],[4,2],[5,2],[2,4],[4,4],[5,5]]},
{name:'Observatory',start:[1,0],exit:[2,5],walls:[[5,2],[1,5],[0,2],[2,0],[0,3],[4,0],[3,5],[1,3],[2,1],[3,4],[5,3]]}];
const N=6,x0=46,y0=78,cell=49;
export function init(i){let l=levels[i];return {i,l,x:l.start[0],y:l.start[1],rx:l.start[0],ry:l.start[1],tx:l.start[0],ty:l.start[1],rest:true,moves:0,won:false,drag:null,dir:[0,1]}}
export function slide(s,dx,dy){if(!s.rest||s.won||Math.abs(dx)+Math.abs(dy)!==1)return false;let x=s.x,y=s.y;const wall=(x,y)=>x<0||x>=N||y<0||y>=N||s.l.walls.some(w=>w[0]===x&&w[1]===y);while(!wall(x+dx,y+dy)){x+=dx;y+=dy}if(x===s.x&&y===s.y)return false;s.dir=[dx,dy];s.tx=x;s.ty=y;s.rest=false;s.moves++;return true}
export function step(s,dt){if(s.rest||s.won)return;let dx=s.tx-s.rx,dy=s.ty-s.ry,d=Math.hypot(dx,dy),v=7.4*dt;if(d<=v){s.rx=s.x=s.tx;s.ry=s.y=s.ty;s.rest=true;if(s.x===s.l.exit[0]&&s.y===s.l.exit[1])s.won=true;return}s.rx+=dx/d*v;s.ry+=dy/d*v}
function pointer(s,t,p){if(t==='down')s.drag=p;if(t==='up'&&s.drag){let dx=p.x-s.drag.x,dy=p.y-s.drag.y;if(Math.hypot(dx,dy)>13)slide(s,Math.abs(dx)>Math.abs(dy)?Math.sign(dx):0,Math.abs(dx)>Math.abs(dy)?0:Math.sign(dy));s.drag=null}if(t==='cancel')s.drag=null}
function key(s,k,d){if(!d)return;if(k.startsWith('Arrow'))slide(s,+(k==='ArrowRight')-+(k==='ArrowLeft'),+(k==='ArrowDown')-+(k==='ArrowUp'))}
function render(c,s){background(c,'#839e9e','#30454c');box(c,15,45,310,310,'#496771',14,'#b9d9cc');
 const px=x=>x0+x*cell,py=y=>y0+y*cell;
 for(let x=0;x<N;x++)for(let y=0;y<N;y++){box(c,px(x)-22,py(y)-22,44,44,'#9dbbb940',5,'#d9e5d622')}
 for(let [x,y] of s.l.walls){box(c,px(x)-20,py(y)-20,40,40,'#b9c2b4',6,'#7e9b94');line(c,px(x)-14,py(y)-12,px(x)+14,py(y)-12,'#e4e8ce',2)}
 let [x,y]=s.l.exit;glow(c,px(x),py(y),42,'#e4e6ac66');circle(c,px(x),py(y),17,'#345b65','#e8e6b3');text(c,'EXIT',px(x),py(y),'#ebefd4','bold 10px system-ui');
 circle(c,px(s.rx),py(s.ry),16,'#ebd4a4','#8caba0');circle(c,px(s.rx)-5,py(s.ry)-5,4,'#fff4d6');let [dx,dy]=s.dir;line(c,170,389,170+dx*20,389+dy*20,'#e9e4bb',4);circle(c,170+dx*20,389+dy*20,4,'#e9e4bb');text(c,'SWIPE TO TURN GRAVITY',170,425,'#dcece0','bold 12px system-ui');text(c,'GRAVITY ROOM',170,20,'#dbeddf','bold 13px system-ui')
}
export default {id:'gravity-atelier',levels,init,step,pointer,key,render,edge:'#30454c',lowerScore:true,score:s=>s.moves,metric:s=>s.moves+' turns',hint:s=>s.rest?'Swipe any direction · arrow keys':'Stone sliding…',result:s=>s.moves+' gravity turns to the exit!'};
