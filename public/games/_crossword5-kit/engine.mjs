import {slots} from './data.mjs?v=2';
const vowels=new Set('AEIOU');
export const key=(r,c)=>r+','+c;
export function coordinates(board,all=false){const list=[];for(let r=0;r<board.rows.length;r++)for(let c=0;c<board.rows[r].length;c++)if(all||board.rows[r][c]!=='.')list.push(key(r,c));return list}
export const letter=(board,k)=>{const [r,c]=k.split(',').map(Number);return board.rows[r][c]};
export function numbers(board){const map={},seen={};let n=1;for(const k of coordinates(board)){const ch=letter(board,k);seen[ch]??=n++;map[k]=seen[ch]}return map}
export function expected(game,board){return board.rows?Object.fromEntries(coordinates(board,game.mode==='diagram').map(k=>[k,letter(board,k)])):Object.fromEntries(board.entries.map((e,i)=>[String(i),e.answer]))}
export function fixed(game,board){const f={};if(!board.rows)return f;const ks=coordinates(board);
 if(game.mode==='vowels')for(const k of ks)if(!vowels.has(letter(board,k)))f[k]=letter(board,k);
 if(game.mode==='code'){let codes=numbers(board),first=new Set(Object.values(codes).slice(0,2));for(const k of ks)if(first.has(codes[k]))f[k]=letter(board,k)}
 if(game.mode==='square')for(const k of ks){const [r,c]=k.split(',').map(Number);if(r===0&&c===0)f[k]=letter(board,k)}
 return f;
}
export function initial(game,board){const cells={...fixed(game,board)};
 if(game.mode==='swap'){const ks=coordinates(board),ls=ks.map(k=>letter(board,k));const shift=2;ks.forEach((k,i)=>cells[k]=ls[(i+shift)%ls.length]);}
 return cells}
export function pool(game,board,cells,column=null){const p={};for(const k of coordinates(board)){if(column!==null&&k.split(',')[1]!==String(column))continue;const ch=letter(board,k);p[ch]=(p[ch]||0)+1}
 for(const [k,ch] of Object.entries(cells)){if(column!==null&&k.split(',')[1]!==String(column))continue;if(ch&&p[ch]!==undefined)p[ch]--}
 return p;
}
export function apply(game,board,cells,k,value){
 if(!board.rows)return {...cells,[k]:value};
 const exp=expected(game,board),f=fixed(game,board);
 if(!(k in exp)||k in f||game.mode==='swap'||game.mode==='fill')return null;
 if(value!==''&&!/^[A-Z]{1,2}$/.test(value)&&!(game.mode==='diagram'&&value==='.'))return null;
 if(game.mode==='vowels'&&value&&!vowels.has(value))return null;
 if(game.mode!=='rebus'&&value.length>1)return null;
 if(game.mode==='inventory'||game.mode==='drop'){
  const col=game.mode==='drop'?k.split(',')[1]:null;
  const p=pool(game,board,cells,col);
  if(value&&cells[k]!==value&&!(p[value]>0))return null;
 }
 const out={...cells};
 if(game.mode==='code'){const ns=numbers(board);for(const pos of Object.keys(ns))if(ns[pos]===ns[k])out[pos]=value}
 else if(game.mode==='square'){const [r,c]=k.split(',');out[k]=value;out[c+','+r]=value}
 else out[k]=value;
 return out;
}
export function fillSlot(game,board,cells,id,word){const all=slots(board),s=all.find(s=>s.id===id);if(!s||!all.some(t=>t.word===word)||s.cells.length!==word.length)return null;if(s.cells.some((k,i)=>cells[k]&&cells[k]!==word[i]))return null;if(all.some(t=>t.id!==s.id&&t.cells.map(k=>cells[k]??'').join('')===word))return null;const out={...cells};s.cells.forEach((k,i)=>out[k]=word[i]);return out}
export function swapCells(board,cells,a,b){if(a===b||!coordinates(board).includes(a)||!coordinates(board).includes(b))return null;return {...cells,[a]:cells[b],[b]:cells[a]}}
export const solved=(game,board,cells)=>Object.entries(expected(game,board)).every(([k,v])=>cells[k]===v);
export function hint(game,board,cells){
 const exp=expected(game,board),k=Object.keys(exp).find(k=>cells[k]!==exp[k]);if(k===undefined)return null;
 if(!board.rows)return {...cells,[k]:exp[k]};
 if(game.mode==='fill'){const s=slots(board).find(s=>s.cells.includes(k));if(!s)return null;const out={...cells};s.cells.forEach((k,i)=>out[k]=s.word[i]);return out}
 if(game.mode==='swap'){const k2=Object.keys(exp).find(t=>t!==k&&cells[t]===exp[k]&&cells[t]!==exp[t]);return k2?swapCells(board,cells,k,k2):null}
 if(game.mode==='inventory'||game.mode==='drop'){
  let out=apply(game,board,cells,k,exp[k]);if(out)return out;
  const col=game.mode==='drop'?k.split(',')[1]:null,other=Object.keys(exp).find(t=>t!==k&&cells[t]===exp[k]&&cells[t]!==exp[t]&&(col===null||t.split(',')[1]===col));
  if(other){out=apply(game,board,cells,other,'');return apply(game,board,out,k,exp[k])}
 }
 return apply(game,board,cells,k,exp[k]);
}
export function progress(game,board,cells){const exp=expected(game,board);return Object.keys(exp).filter(k=>cells[k]===exp[k]).length}
export function loadState(storage,game){try{const raw=JSON.parse(storage.getItem('lja:'+game.id+':v1'));if(!raw||!Number.isInteger(raw.level)||raw.level<0||raw.level>=game.boards.length)return null;const board=game.boards[raw.level],exp=expected(game,board),f=fixed(game,board),cells={...initial(game,board)};for(const [k,v]of Object.entries(raw.cells||{}))if(k in exp&&typeof v==='string'&&/^(?:[A-Z]{0,20}|\.)$/.test(v)&&!(k in f))cells[k]=v;return {level:raw.level,cells}}catch{return null}}
