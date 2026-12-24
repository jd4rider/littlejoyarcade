const dirs=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
export function initial(){let b=Array(64).fill(0);b[27]=b[36]=2;b[28]=b[35]=1;return {b,turn:1,end:false,pass:false}}
export function flips(b,i,p){if(b[i]!==0)return [];let a=[];for(let [dx,dy]of dirs){let x=i%8+dx,y=Math.floor(i/8)+dy,z=[];while(x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]===3-p){z.push(y*8+x);x+=dx;y+=dy}if(z.length&&x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]===p)a.push(...z)}return a}
export const legal=(b,p)=>b.map((_,i)=>i).filter(i=>flips(b,i,p).length);
export function move(s,i){if(s.end)return null;let f=flips(s.b,i,s.turn);if(!f.length)return null;let b=s.b.slice();b[i]=s.turn;for(let j of f)b[j]=s.turn;let other=3-s.turn, pass=!legal(b,other).length, turn=pass?s.turn:other,end=pass&&!legal(b,turn).length;return {b,turn,pass,end}}
export function choose(s){return legal(s.b,s.turn).sort((a,b)=>score(b)-score(a))[0];function score(i){let t=move(s,i),corner=[0,7,56,63].includes(i),near=[1,8,9,6,14,15,48,49,57,54,55,62].includes(i);return (corner?40:0)-(near?7:0)+flips(s.b,i,s.turn).length-legal(t.b,3-s.turn).length*.5}}
