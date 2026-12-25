/* Little Joy Arcade engineering experiments. Units are explicitly stated.
   These are small, idealised physical systems, not engineering safety tools. */
const c=(name,unit,values)=>({name,unit,values});
const metric=(name,unit,tol,digits=1)=>({name,unit,tol,digits});
const m=(id,name,icon,tagline,description,rule,controls,metrics,model,solutions,drawing,colors)=>({
 id,name,icon,tagline,description,rule,controls,metrics,model,solutions,drawing,colors,
 levels:solutions.map((answer,i)=>({name:['First experiment','Tighter tolerances','Precision workshop'][i],answer,target:model(answer.map((k,j)=>controls[j].values[k]),i)}))
});
export const games=[
m('hydraulic-harvest','Hydraulic Harvest','🌾','Lift the crate with the right piston pair.','Choose piston areas and hand-pump travel to raise a farm crate. Pressure is transmitted through oil, exchanging force for travel.','Force scales with piston area; output travel scales inversely. Pump force is fixed at 40 N. Match both lifting force and height.',[
 c('Pump area','cm²',[2,3,4,5]),c('Lift area','cm²',[8,10,12,16]),c('Pump stroke','cm',[10,14,18,24])
],[metric('Lift force','N',7),metric('Lift height','cm',.35)],([a,b,s])=>[40*b/a,s*a/b],[[0,1,2],[2,3,3],[1,2,1]],'hydraulic',['#e9cc89','#436c59']),
m('capillary-conservatory','Capillary Conservatory','🌿','Raise water in a tiny garden wick.','Change tube bore and liquid properties, then watch liquid climb against gravity. Narrow tubes can pull water higher, but carry less volume.','Rise is proportional to surface tension and wetting factor, and inversely proportional to tube radius. Volume rises with tube area. Match both.',[
 c('Radius','mm',[.3,.5,.75,1]),c('Surface tension','mN/m',[50,60,72]),c('Wetting factor','',[.5,.75,1])
],[metric('Rise','cm',.22,2),metric('Liquid volume','mm³',2,1)],([r,t,w])=>{let h=2*t*w/(1000*r/1000*9.81)/10;return [h,Math.PI*r*r*h*10]},[[1,2,2],[0,1,1],[2,0,2]],'capillary',['#99dfb1','#316a82']),
m('insulation-inn','Insulation Inn','🏠','Keep the room warm without waste.','Arrange two layers of insulation in a little cabin model. Run a temperature test and compare heat loss with material thickness.','Heat loss = temperature difference divided by summed thermal resistance. Each layer thickness divided by its conductivity adds resistance.',[
 c('Outer foam','cm',[2,4,6,8]),c('Inner wool','cm',[1,3,5,7]),c('Indoor setpoint','°C',[18,20,22,24])
],[metric('Heat loss','W/m²',.7),metric('Thickness','cm',.2)],([a,b,t],i)=>[(t-[0,-5,-10][i])/(a/100/.035+b/100/.055),a+b],[[1,1,1],[2,0,2],[0,3,3]],'insulation',['#ffc789','#5d453a']),
m('resonance-ribbons','Resonance Ribbons','🎗️','Tune a silent vibrating ribbon.','Explore standing waves in a stretched ribbon. Adjust its length, tension and linear mass to match the target fundamental frequency and wave speed. No audio plays the tone.','Wave speed = √(tension / linear mass); fundamental frequency = speed / (2 × length). The visual wave is slowed for viewing.',[
 c('Ribbon length','m',[.5,.75,1,1.25]),c('Tension','N',[4,9,16,25]),c('Mass per length','kg/m',[.02,.04,.08])
],[metric('Wave speed','m/s',.5),metric('Fundamental','Hz',.4)],([l,t,m])=>{let v=Math.sqrt(t/m);return[v,v/(2*l)]},[[2,2,1],[1,0,0],[3,3,2]],'wave',['#c6adff','#53487c']),
m('lensless-lighthouse','Lensless Lighthouse','🌈','Bend light through a transparent prism.','Choose the prism angle and glass index to bend a beam into the marked receiver without oversteering. A second measured angle must also match.','At each surface use Snell’s law. Incidence is fixed at 30°, except in later experiments. Total internal reflection cannot reach the receiver.',[
 c('Prism angle','°',[25,35,45,55]),c('Glass index','',[1.3,1.4,1.5,1.6])
],[metric('Deviation','°',1),metric('Exit angle','°',1)],([a,n],i)=>{let inAngle=[30,35,40][i],r=Math.asin(Math.sin(inAngle*Math.PI/180)/n),r2=a*Math.PI/180-r,s=n*Math.sin(r2);if(Math.abs(s)>1)return[999,999];let e=Math.asin(s)*180/Math.PI;return[inAngle+e-a,e]},[[2,2],[1,1],[3,1]],'prism',['#c5ffdc','#5378a6']),
m('induction-island','Induction Island','🧲','Wind a generator for the right output.','Turn a magnet past a hand-wound coil and compare ideal alternating peak voltage to the cycle rate. The scope is visual only.','Peak EMF = turns × area × field × angular speed. Cycle rate = rotations per second. Larger coils increase the voltage without increasing speed.',[
 c('Coil turns','',[50,100,150,200]),c('Field','T',[.1,.15,.2,.3]),c('Rotation','Hz',[2,3,4,5])
],[metric('Peak voltage','V',.25,2),metric('Cycle rate','Hz',.1)],([n,b,f])=>[n*.015*b*2*Math.PI*f,f],[[1,2,2],[3,0,1],[0,3,3]],'induction',['#f0ab8d','#355a77']),
m('ohm-orchard','Ohm Orchard','⚡','Balance two branches on a safe virtual circuit.','Set two resistors and battery voltage; watch current split between two parallel branches. Match branch current and total current.','Branch current = voltage / resistance. The battery supplies the sum of both currents. Current is shown in milliamps for this virtual low-voltage model.',[
 c('Branch A','Ω',[100,150,220,330]),c('Branch B','Ω',[100,150,220,330]),c('Battery','V',[1.5,3,4.5,6])
],[metric('Branch A','mA',1),metric('Total current','mA',1.3)],([a,b,v])=>[1000*v/a,1000*v*(1/a+1/b)],[[1,2,1],[3,0,2],[0,3,0]],'circuit',['#eff28a','#35634b']),
m('cantilever-cottage','Cantilever Cottage','🏗️','Build a tiny shelf that will not droop.','Choose shelf length, beam stiffness and the load on its tip. Watch the beam bend in an ideal cantilever test.','Deflection scales with load × length³ / stiffness. Root bending moment scales with load × length. The challenge is to match both, not merely make the stiffest shelf.',[
 c('Length','m',[.3,.4,.5,.6]),c('Bending stiffness','N·m²',[5,10,15,20]),c('Load','N',[5,10,15,20])
],[metric('Deflection','mm',1.5),metric('Root moment','N·m',.25)],([l,k,f])=>[1000*f*l**3/(3*k),f*l],[[1,1,1],[2,2,2],[3,3,0]],'cantilever',['#eec39a','#806750']),
m('spring-nest','Spring Nest','🪺','Arrange two springs for a delicate package.','Choose two spring constants and whether they connect end-to-end or side by side. Press the same weight down and see the compression.','Series springs have reciprocal combined stiffness; parallel stiffness is their sum. Compression is force divided by combined stiffness.',[
 c('Spring A','N/m',[100,200,300,400]),c('Spring B','N/m',[100,200,300,400]),c('Connection','',['Series','Parallel'])
],[metric('Stiffness','N/m',5),metric('Compression','cm',.35)],([a,b,mode],i)=>{let k=mode==='Series'?a*b/(a+b):a+b;return[k,[6,8,10][i]/k*100]},[[0,1,0],[1,2,1],[3,2,0]],'springs',['#f4c4a7','#596b6f']),
m('flywheel-foundry','Flywheel Foundry','🛞','Store the specified energy in a turning disk.','Choose flywheel mass, radius and rotation rate. Run a visual energy-storage trial and match both stored energy and angular momentum.','For a solid disk, inertia = mass × radius² / 2. Energy = inertia × angular speed² / 2. Momentum = inertia × angular speed.',[
 c('Mass','kg',[1,2,3,4]),c('Radius','m',[.2,.3,.4,.5]),c('Speed','rad/s',[4,6,8,10])
],[metric('Energy','J',.22,2),metric('Momentum','kg·m²/s',.12,2)],([m,r,w])=>{let j=m*r*r/2;return[j*w*w/2,j*w]},[[1,2,2],[2,1,3],[3,3,0]],'flywheel',['#edba8e','#5d536c']),
m('buoyancy-barge','Buoyancy Barge','⛵','Load a floating rectangular barge.','Choose deck size and parcel mass, then place the barge in liquids of different density. Match both draft depth and freeboard.','Floating displaced mass equals total mass. For this rectangular model, draft = total mass / (fluid density × length × width). Hull depth is 0.5 m.',[
 c('Deck area','m²',[.8,1,1.2,1.5]),c('Cargo mass','kg',[80,120,180,240]),c('Fluid density','kg/m³',[850,1000,1100])
],[metric('Draft','cm',.9),metric('Cargo fraction','%',1.2)],([a,m,d])=>[100*(80+m)/(d*a),100*m/(80+m)],[[1,2,1],[2,3,2],[3,1,0]],'barge',['#a7dff4','#416991']),
m('venturi-village','Venturi Village','🌊','Design the throat of a water channel.','Adjust inlet width, throat width and inlet speed. Run an ideal incompressible flow trial and observe the change in speed and pressure at the narrow section.','Continuity gives throat speed = inlet speed × area ratio. Bernoulli gives pressure drop = ½ density × (throat speed² − inlet speed²). Water density is 1,000 kg/m³.',[
 c('Inlet area','cm²',[8,10,12,16]),c('Throat area','cm²',[3,4,5,6]),c('Inlet speed','m/s',[.4,.6,.8,1])
],[metric('Throat speed','m/s',.11,2),metric('Pressure drop','kPa',.2,2)],([a,b,v])=>{let w=v*a/b;return[w,(w*w-v*v)/2]},[[2,3,2],[0,1,3],[3,2,1]],'venturi',['#9de3d4','#346c8b']),
m('mixing-marsh','Mixing Marsh','🫙','Make an exact water sample by mixing two jars.','Choose both water volumes and the warm-water temperature. Stir the virtual jars and match final volume and temperature, assuming no heat loss.','Equal-density water has weighted-average temperature. Add both volumes and weight each temperature by its own volume. Cold jar stays at 12°C.',[
 c('Cold water','mL',[100,150,200,250]),c('Warm water','mL',[100,150,200,250]),c('Warm temperature','°C',[30,40,50,60])
],[metric('Final volume','mL',1),metric('Temperature','°C',.8)],([a,b,t])=>[a+b,(12*a+t*b)/(a+b)],[[1,2,1],[3,0,3],[0,3,2]],'mix',['#f9cda0','#4e85aa']),
m('shadow-sundial','Shadow Sundial','☀️','Set a sundial mast in a little courtyard.','Choose a mast height and sun elevation, then watch its shadow travel across paving. Match shadow length and sun-ray angle on a projection card.','Horizontal shadow length = mast height / tangent(sun elevation). The shadow bearing is opposite the sun bearing.',[
 c('Mast','m',[.6,.8,1,1.2]),c('Sun elevation','°',[25,35,45,55]),c('Sun bearing','°',[30,60,90,120,150])
],[metric('Shadow length','m',.055,2),metric('Shadow bearing','°',.5)],([h,e,b])=>[h/Math.tan(e*Math.PI/180),(b+180)%360],[[2,1,2],[0,0,0],[3,3,4]],'shadow',['#ffe39d','#6a7555']),
m('diffraction-dock','Diffraction Dock','🔭','Space stripes on an optical screen.','Set a virtual wavelength, grating line spacing and screen distance. Observe a first-order light pattern on a distant screen. Match its angle and stripe spacing.','A grating gives sin(angle) = wavelength / line spacing. The first stripe appears at distance × tangent(angle). Wavelengths are in nanometres, grating spacing in micrometres.',[
 c('Wavelength','nm',[450,520,590,650]),c('Grating spacing','µm',[1.5,2,2.5,3]),c('Screen distance','m',[.3,.5,.7,.9])
],[metric('Angle','°',.7),metric('Stripe spacing','cm',.8)],([w,g,d])=>{let a=Math.asin(w/(g*1000));return[a*180/Math.PI,100*d*Math.tan(a)]},[[1,2,2],[3,1,1],[0,0,3]],'diffraction',['#bcaffc','#4e497a']),
m('belt-drive-barn','Belt Drive Barn','⚙️','Set two pulleys for a millstone.','Connect driver and driven pulleys with a belt. Choose diameters and input speed, then compare output rotation and ideal torque multiplication.','Belt speed is equal on both pulleys. Output rpm = input rpm × driver diameter / driven diameter. Torque multiplication is the inverse speed ratio.',[
 c('Driver diameter','cm',[4,6,8,10]),c('Driven diameter','cm',[10,12,16,20]),c('Input speed','rpm',[60,90,120,150])
],[metric('Output','rpm',1.5),metric('Torque multiplier','×',.08,2)],([a,b,s])=>[s*a/b,b/a],[[1,2,3],[2,0,1],[0,3,2]],'belt',['#e7bc93','#5b6868']),
m('wheel-track-workshop','Wheel Track Workshop','🚲','Choose a wheelbase for a tight test turn.','Set the wheelbase, steering angle and speed of a little four-wheel trolley. Run an ideal bicycle-model turning trial and match its radius and turn rate.','Turning radius = wheelbase / tangent(steering angle). Angular turn rate = speed / radius. This is a low-speed visual model, not driving instruction.',[
 c('Wheelbase','m',[.4,.6,.8,1]),c('Steering angle','°',[15,25,35,45]),c('Speed','m/s',[.3,.5,.7,.9])
],[metric('Turn radius','m',.06,2),metric('Turn rate','°/s',1.5)],([l,a,v])=>{let r=l/Math.tan(a*Math.PI/180);return[r,180/Math.PI*v/r]},[[1,2,1],[2,3,2],[0,1,0]],'turn',['#a9d8f1','#5d6874'])
];
export const getGame=id=>games.find(g=>g.id===id);
export function evaluate(g,level,settings){
 const lab=g.levels[level],values=settings.map((k,i)=>g.controls[i].values[k]);
 const result=g.model(values,level);
 return {values,result,win:result.every((x,i)=>Number.isFinite(x)&&Math.abs(x-lab.target[i])<=g.metrics[i].tol)};
}
export function configurations(g){
 let combos=[[]];for(const ctl of g.controls)combos=combos.flatMap(a=>ctl.values.map((_,i)=>[...a,i]));return combos;
}
