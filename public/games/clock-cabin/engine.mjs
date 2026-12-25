export const levels=[[3,0],[7,30],[12,15],[4,45],[8,5],[10,20],[6,35],[2,50],[1,10],[9,55],[11,25],[5,40],[12,0],[3,15],[7,45],[8,30],[4,5],[10,50],[2,25],[11,40]];
export const create=(level=0)=>({level,h:levels[level][0]===12&&levels[level][1]===0?11:12,m:levels[level][0]===12&&levels[level][1]===0?55:0});
export function adjust(s,hand,d){return hand==='h'?{...s,h:((s.h-1+d+12)%12)+1}:{...s,m:(s.m+d+60)%60}}
export const won=s=>s.h===levels[s.level][0]&&s.m===levels[s.level][1];
export const fmt=(h,m)=>h+':'+String(m).padStart(2,'0');
