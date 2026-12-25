import {rng,shuffled} from '../_casual-100-kit/common.mjs?fx=1';const gcd=(a,b)=>b?gcd(b,a%b):a;
const raw=[[1,2],[2,3],[3,4],[2,4],[1,3],[3,6],[4,6],[5,8],[2,5],[1,4],[4,8],[3,5],[5,6],[6,8],[2,8],[1,6],[7,8],[4,5],[3,8],[6,9],[8,12],[9,12],[10,12],[3,9]];
export const levels=raw.map(([num,den],i)=>{let g=gcd(num,den),right=[num/g,den/g],opts=[right];let candidates=shuffled([[1,2],[1,3],[1,4],[2,3],[3,4],[2,5],[3,5],[4,5],[5,6],[5,8],[7,8],[3,8],[1,6],[1,8],[1,12],[1,1]],rng(i+3));for(let x of candidates)if(x[0]*den!==x[1]*num&&opts.length<4)opts.push(x);return {num,den,options:shuffled(opts,rng(i*11+7)),right}})
export const create=(level=0,score=0)=>({level,score,picked:null});
export function choose(s,i){if(s.picked!==null)return s;let l=levels[s.level],a=l.options[i];if(!a)return s;return {...s,picked:i,score:s.score+(a[0]*l.den===a[1]*l.num?1:0)}}
export const correct=(l,i)=>l.options[i][0]*l.den===l.options[i][1]*l.num;
