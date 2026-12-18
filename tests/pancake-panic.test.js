import { describe, expect, it } from "vitest";
import * as P from "../public/games/pancake-panic/physics.js";
const centered=(n,berry=false)=>Array.from({length:n},()=>({shift:0,berry}));

describe("Pancake Panic timing physics",()=>{
  it("predicts the actual ballistic collision at each stack height",()=>{
    for(let height=0;height<11;height++){
      const dt=P.impactTime(height);
      expect(P.LAUNCH_Y+P.LAUNCH_SPEED*dt+P.GRAVITY*.5*dt**2).toBeCloseTo(P.deckY(height),8);
      expect(P.LAUNCH_SPEED+P.GRAVITY*dt).toBeGreaterThan(0);
      expect(dt).toBeLessThan(1.5);
    }
  });
  it("serves centered flips across all four base tickets",()=>{
    for(let ticket=0;ticket<=4;ticket++){
      let stack=[];
      const order=P.order(ticket);
      for(let i=0;i<order.need;i++){
        const t=i*2;
        const result=P.place(t,ticket,stack,P.topX(t,ticket,stack));
        expect(result.kind).toBe("perfect");expect(stack).toHaveLength(i);stack=result.stack;
      }
      expect(stack).toHaveLength(order.need);
    }
  });
  it("makes blueberry pancakes smaller and applies their requested sequence",()=>{
    const stack=centered(1);
    expect(P.berry(0,1)).toBe(false);
    expect(P.berry(1,0)).toBe(false);
    expect(P.berry(1,1)).toBe(true);
    expect(P.berry(3,0)).toBe(true);
    expect(P.place(0,0,stack,P.topX(0,0,stack)+26).kind).toBe("land");
    expect(P.place(0,1,stack,P.topX(0,1,stack)+26).kind).toBe("miss");
  });
  it("topples a consistently off-center stack",()=>{
    let stack=[];
    for(let i=0;i<4;i++)stack=P.place(i,0,stack,P.topX(i,0,stack)+26).stack;
    expect(P.place(4,0,stack,P.topX(4,0,stack)+26).kind).toBe("topple");
  });
  it("matches the guide to impact and leaves both hit and miss windows",()=>{
    for(const [ticket,height] of [[0,0],[0,4],[1,1],[2,7],[3,10],[8,9]]){
      const stack=centered(height);
      let hit=0,miss=0,perfect=0;
      for(let t=.1;t<12;t+=.04){
        const p=P.prediction(t,ticket,stack);
        const r=P.place(t+p.dt,ticket,stack,p.x);
        expect(p.good).toBe(r.kind!=="miss");
        expect(p.perfect).toBe(r.kind==="perfect");
        if (p.good) hit++; else miss++;
        if(p.perfect)perfect++;
      }
      expect(miss).toBeGreaterThan(10);
      expect(hit).toBeGreaterThan(10);
      expect(perfect).toBeGreaterThan(4);
    }
  });
});
