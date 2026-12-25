import {createEffects} from '../_effects/effects.mjs?fx=1';
export const $=id=>document.getElementById(id);
export function h(tag,attrs={},text=''){const e=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>{if(k==='class') e.className=v;else if(k==='style')e.style.cssText=v;else if(k==='disabled')e.disabled=v;else if(k==='click')e.addEventListener('click',v);else e.setAttribute(k,v)});e.textContent=text;return e}
export function load(key,init){try{let s=JSON.parse(localStorage.getItem(key));if(s&&s.state&&Array.isArray(s.history)&&s.mode)return s}catch{}return {state:init(),mode:'solo',history:[]}}
export function save(key,x){try{localStorage.setItem(key,JSON.stringify(x))}catch{}}
export const clone=x=>JSON.parse(JSON.stringify(x));
export function setup(key,init,render,ai,modes=[['solo','Solo'],['two','Pass & play']]){
 const effects=createEffects({host:document.querySelector('header')});
 let x=load(key,init),busy=false,timer=0;
 function refresh(){clearTimeout(timer);busy=x.mode==='solo'&&x.state.turn===2&&!x.state.end;save(key,x);render(x.state,busy,x.mode,act);$('undo').disabled=!x.history.length;$('status').dataset.busy=String(busy);if(busy)timer=setTimeout(()=>{let n=ai(x.state);if(n)commit(n,false);else{busy=false;render(x.state,busy,x.mode,act)}},260)}
 function commit(n,record=true){if(!n)return; if(record)x.history.push(clone(x.state));x.state=n;effects.emit(n.end?'complete':'select',document.activeElement?.closest('#board')?document.activeElement:$('board'));refresh()}
 function act(n){if(!busy)commit(n)}
 $('help').onclick=()=>$('rules').showModal();$('close').onclick=()=>$('rules').close();
 const label=h('label',{},'Match '),select=h('select',{'aria-label':'Match type'});for(const [v,t] of modes)select.append(h('option',{value:v},t));select.value=x.mode;label.append(select);$('controls').replaceChildren(label,h('span',{id:'score'},''));
 select.onchange=()=>{x.mode=select.value;x.state=init();x.history=[];refresh()}
 $('restart').onclick=()=>{x.state=init();x.history=[];refresh()}
 $('undo').onclick=()=>{if(x.history.length){x.state=x.history.pop();refresh()}};
 refresh();return {get:()=>x,refresh}
}
export function grid(n,cls='grid'){return h('div',{class:cls,style:'grid-template-columns:repeat('+n+',1fr)'})}
