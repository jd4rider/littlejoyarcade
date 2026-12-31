import {THEMES} from './engine.mjs';
import {camera,Stage,fitCanvas,vignette} from '../_cozy-depth/scene.mjs?v=1.0.0';
const W=400,H=400;
const cam=camera({w:W,h:H,yaw:19,pitch:32,scale:34,cx:194,cy:225});
export function drawKitchen(canvas,ctx,theme,progress=0){if(!fitCanvas(canvas,ctx,W,H))return;const t=THEMES[theme],s=new Stage(ctx,cam),c=ctx;
 let sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#b6d0d3');sky.addColorStop(.55,t.wall);sky.addColorStop(1,t.floor);c.fillStyle=sky;c.fillRect(0,0,W,H);
 // Actual sloping floor plane, tile seams, two cutaway walls.
 s.plane([[-5.4,0,-4.2],[5.4,0,-4.2],[5.4,0,6.6],[-5.4,0,6.6]],t.floor);s.flush();
 for(let x=-5;x<=5;x++)s.line([x,.01,-4.2],[x,.01,6.6],t.trim+'50',.8);
 for(let z=-4;z<=6;z++)s.line([-5.4,.01,z],[5.4,.01,z],t.trim+'50',.8);s.flush();
 s.box(-5.4,0,-4.45,10.8,4.5,.25,t.wall);s.box(-5.4,0,-4.2,.24,4.5,4.1,t.wall);s.flush();
 s.box(-5.4,.0,-4.13,10.8,.13,.08,t.trim);s.box(-5.35,4.36,-4.13,10.7,.12,.1,t.trim);
 for(let x=-5;x<5;x+=.7){s.line([x,3.9,-4.13],[x+.58,3.9,-4.13],t.trim+'80',1)}
 // Window, snowy/mountain view, mullions and projecting sill.
 s.box(-2.34,2.39,-4.08,3.04,1.69,.13,t.counter);
 s.plane([[-2.18,2.53,-3.935],[.54,2.53,-3.935],[.54,3.94,-3.935],[-2.18,3.94,-3.935]],'#a9cfdd');
 s.plane([[-2.18,2.53,-3.925],[.54,2.53,-3.925],[.54,3.0,-3.925],[-.06,3.62,-3.925],[-.64,3.04,-3.925],[-1.43,3.48,-3.925],[-2.18,2.94,-3.925]],'#86b3a5');
 s.box(-.9,2.46,-3.9,.11,1.55,.07,t.counter);s.box(-2.23,3.18,-3.9,2.84,.10,.07,t.counter);
 s.box(-2.43,2.31,-4.17,3.3,.13,.49,t.counter);
 // Shelves with real depth and jars/cups; side wall hooks.
 for(let y of [2.53,3.5]){s.box(1.35,y,-4.13,3.62,.12,.62,t.counter);for(let i=0;i<5;i++){const x=1.69+i*.69;s.cylinder(x,y+.13,-3.9,.21,.39,[t.accent,'#e7b77d','#b5cdbd'][i%3]);s.cylinder(x,y+.51,-3.9,.24,.1,t.trim)}}
 s.line([-4.9,2.66,-3.8],[-4.9,2.66,-.48],t.trim,4);for(let z=-3.3;z<-.6;z+=.65){s.line([-4.86,2.66,z],[-4.86,2.1,z],t.trim,3);s.cylinder(-4.86,1.84,z,.13,.26,'#b99a6e')}
 // Deep refrigerator, separate doors, chunky handles and original sticker.
 s.shadow(-4.2,-2.75,1.25,1.08,.2);s.box(-5.05,0,-3.94,1.7,3.44,1.76,'#c7d7cc');
 s.box(-5.09,1.22,-2.2,1.77,2.15,.14,'#d5e2d7');s.box(-5.09,.12,-2.2,1.77,.96,.14,'#ccded5');
 s.box(-3.66,1.58,-2.04,.11,.59,.15,'#8f9e98');s.box(-3.66,.35,-2.04,.11,.5,.15,'#8f9e98');s.box(-4.83,2.56,-2.03,.41,.28,.04,t.accent);
 // Counter with separate recessed cabinet doors, base rails, marble ledge.
 let x0=-3.1,z0=-4.08,d=1.9;s.shadow(.8,-3.0,4,1.18,.15);s.box(x0,0,z0,8.0,1.62,d,t.cabinet);
 for(let i=0;i<5;i++){let x=x0+.14+i*1.54;s.box(x,.17,-2.15,1.34,1.24,.13,t.cabinet);s.box(x+.15,1.01,-1.99,.98,.07,.12,t.trim)}
 s.box(x0-.09,1.62,z0-.03,8.17,.19,d+.2,t.counter);s.box(x0,0,-2.08,8,.11,.1,t.trim);
 // Sink insert with metal rim, water, projecting faucet.
 s.box(-1.92,1.805,-3.66,1.65,.06,.98,'#8caaa8');s.box(-1.81,1.86,-3.56,1.43,.025,.78,'#638a8c');
 s.box(-1.7,1.89,-3.47,1.21,.02,.58,'#9ac2c3');s.cylinder(-1.08,1.79,-3.88,.10,.48,'#9cb6b8');s.line([-1.08,2.26,-3.88],[-1.08,2.26,-3.31],'#c4d5d4',5);s.line([-1.08,2.26,-3.31],[-1.08,2.08,-3.31],'#b8cbd1',4);
 // Stove and oven face, 4 visible burners and control knobs.
 s.box(2.45,1.82,-3.73,1.83,.10,1.25,'#53686b');
 for(let i=0;i<4;i++){let x=2.86+(i%2)*.93,z=-3.42+Math.floor(i/2)*.63;s.cylinder(x,1.93,z,.28,.065,'#313f41');s.cylinder(x,1.999,z,.15,.025,'#748889')}
 s.box(2.38,.27,-2.13,1.95,1.08,.14,'#5c7172');s.box(2.57,.48,-1.98,1.58,.6,.04,'#2b454a');s.box(2.55,1.16,-1.99,1.62,.08,.13,'#a8b9bb');
 for(let i=0;i<4;i++)s.cylinder(2.66+i*.45,1.42,-1.95,.08,.042,'#b5c8c8');
 // Thick island top and actual cabinet mass; top catches morning light.
 s.shadow(0,1.19,3.06,1.93,.25);s.box(-2.72,0,-.12,5.32,1.27,2.35,t.cabinet);
 for(let i=0;i<3;i++){let x=-2.54+i*1.72;s.box(x,.19,2.25,1.51,.92,.09,t.cabinet);s.box(x+.23,.91,2.37,1.02,.06,.11,t.trim)}
 s.box(-2.96,1.27,-.30,5.8,.19,2.74,t.counter);
 // Small herb pot, fruit bowl, rug and apron rail.
 s.cylinder(2.1,1.47,1.52,.31,.42,t.accent);s.cylinder(2.1,1.88,1.52,.36,.10,t.accent);
 for(let i=0;i<6;i++)s.ball(2.1+Math.cos(i)*.22,2.1+Math.sin(i*2)*.2,1.52+Math.sin(i)*.21,.22,'#6fa276');
 s.plane([[-3.7,.013,3.4],[.4,.013,3.4],[.4,.013,5.25],[-3.7,.013,5.25]],t.accent);
 for(let i=0;i<5;i++)s.line([-3.58,.019,3.55+i*.35],[.28,.019,3.55+i*.35],'#fff0d4a0',1.6);
 // Pendant lamp above the island, and warm highlights once sorting advances.
 s.line([3.95,4.55,-.5],[3.95,3.95,-.5],t.trim,2);s.cylinder(3.95,3.6,-.5,.36,.34,'#f1cb86');s.cylinder(3.95,3.56,-.5,.44,.09,'#d39d61');
 s.flush();
 let sun=c.createRadialGradient(124,110,1,124,110,235);sun.addColorStop(0,'#fff7c53a');sun.addColorStop(1,'#ffeecc00');c.fillStyle=sun;c.fillRect(0,0,W,H);
 if(progress>0){let gl=c.createRadialGradient(205,240,12,205,240,230);gl.addColorStop(0,'rgba(255,247,199,'+(progress/100*.14)+')');gl.addColorStop(1,'#fff5cc00');c.fillStyle=gl;c.fillRect(0,0,W,H)}vignette(c,W,H,'#ffffff00','#21444c22');
}
