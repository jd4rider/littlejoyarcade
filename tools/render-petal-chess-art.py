"""Original projected 3D art for Petal Parade and Copper Chess.

Run with Blender 4.3+:
  blender --background --factory-startup --python tools/render-petal-chess-art.py -- /tmp/petal-chess-art
The PNG sheets are transparent. The companion pack script crops the cells and
encodes small WebP images into the game modules; no Blender dependency is used at play time.
"""
import bpy, math, os, sys
from mathutils import Euler
from math import sin, cos, pi
OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/petal-chess-art'
os.makedirs(OUT,exist_ok=True)
TILE=208
COLS=6
ROWS=2
PITCH=2.45
palette=['#ff305e','#ffbf1c','#28cfa0','#ac55f1','#23bdfa','#e734ae','#f1d681','#ff853a','#6369f4','#a7d529']
petal_counts=[5,8,4,6,7,5,9,4,8,6]
def linear(x):
    return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
def rgb(s):
    s=s.lstrip('#');return tuple(linear(int(s[i:i+2],16)/255) for i in (0,2,4))
def material(name,color,roughness=.26,metallic=0,coat=.3,attribute=False):
    m=bpy.data.materials.new(name);m.use_nodes=True
    n=m.node_tree.nodes.get('Principled BSDF');n.inputs['Base Color'].default_value=(*rgb(color),1)
    n.inputs['Roughness'].default_value=roughness;n.inputs['Metallic'].default_value=metallic;n.inputs['Coat Weight'].default_value=coat;n.inputs['Coat Roughness'].default_value=.17
    if attribute:
        a=m.node_tree.nodes.new('ShaderNodeAttribute');a.attribute_name='petal_color';m.node_tree.links.new(a.outputs['Color'],n.inputs['Base Color'])
    return m
def mesh(name,verts,faces,mat,root,bevel=0):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
    ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);ob.parent=root
    if mat:ob.data.materials.append(mat)
    if bevel:
        mod=ob.modifiers.new('Soft hand-finished edges','BEVEL');mod.width=bevel;mod.segments=3
    for p in me.polygons:p.use_smooth=True
    return ob
def ellipsoid(name,loc,scale,mat,root):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=(0,0,0))
    o=bpy.context.object;o.name=name;o.parent=root;o.location=loc;o.scale=scale;o.data.materials.append(mat)
    for p in o.data.polygons:p.use_smooth=True
    return o
def box(name,loc,scale,mat,root,bevel=.025):
    # mesh coordinates rather than applying scale to cube's bevel
    x,y,z=scale
    verts=[(a*x,b*y,c*z) for a,b,c in [(-1,-1,-1),(-1,-1,1),(-1,1,-1),(-1,1,1),(1,-1,-1),(1,-1,1),(1,1,-1),(1,1,1)]]
    o=mesh(name,verts,[(0,4,6,2),(1,3,7,5),(0,1,5,4),(2,6,7,3),(0,2,3,1),(4,5,7,6)],mat,root,bevel);o.location=loc;return o
def lathe(name,profile,mat,root,steps=60,cap=True):
    verts=[(r*cos(i*2*pi/steps),r*sin(i*2*pi/steps),z) for z,r in profile for i in range(steps)]
    faces=[]
    for j in range(len(profile)-1):
        for i in range(steps):faces.append((j*steps+i,j*steps+(i+1)%steps,(j+1)*steps+(i+1)%steps,(j+1)*steps+i))
    # closed ends (can also use radius zero for enclosed profiles)
    if cap: faces.extend([tuple(range(steps-1,-1,-1)),tuple(range((len(profile)-1)*steps,len(profile)*steps))])
    return mesh(name,verts,faces,mat,root)
def root_at(i,angle=0,zshift=0):
    r=bpy.data.objects.new('Sprite '+str(i),None);bpy.context.collection.objects.link(r)
    r.location=((i%COLS-(COLS-1)/2)*PITCH,((ROWS-1)/2-i//COLS)*PITCH,zshift);r.rotation_euler=Euler((math.radians(angle),0,0));return r
def scene_setup():
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=32;s.cycles.use_denoising=False
    s.render.threads_mode='FIXED';s.render.threads=4
    s.render.resolution_x=COLS*TILE;s.render.resolution_y=ROWS*TILE;s.render.resolution_percentage=100;s.render.film_transparent=True
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.world=bpy.data.worlds.new('Soft studio world');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.43,.48,.58,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.48
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.35
    bpy.ops.object.camera_add(location=(0,0,28),rotation=(0,0,0));cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=COLS*PITCH;cam.data.lens=50;s.camera=cam
    # Wide studio cards cover the complete orthographic sheet.
    for loc,power,size,color in [((-9,8,18),4400,13,(1,.91,.78)),((10,-4,15),2700,10,(.77,.88,1)),((0,10,9),2400,8,(1,.73,.48))]:
        bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=color;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
    return s
def render(s,name):
    s.render.filepath=os.path.join(OUT,name+'.png');bpy.ops.render.render(write_still=True)
def flower(root,color,n):
    c=rgb(color);mat=material('Sculpted petal '+color,color,.26,0,.4,True)
    # Broad petal mesh with a raised rib, turned-out tip, and softly curled sides.
    for i in range(n):
        th=2*pi*i/n;co,si=cos(th),sin(th);verts=[];cols=[];faces=[];T,U=20,13
        for j in range(T):
            t=j/(T-1);wid=(.32 if n<6 else .285 if n<8 else .23)*(sin(pi*(.04+.93*t))**.69)
            for k in range(U):
                u=2*k/(U-1)-1;dr=.13+.87*t;du=wid*u
                z=.045+.15*sin(pi*t)+.13*t*t+.13*(1-u*u)*sin(pi*t)+.022*cos(u*pi*3)*sin(pi*t)
                verts.append((dr*co-du*si,dr*si+du*co,z))
                # Jewel-toned translucent-looking resin, with a warm luminous edge.
                white=.08+.15*(1-t)+.08*(abs(u)**3)+.03*sin(pi*t)
                shade=.72+.28*t
                cols.append(tuple(min(1,v*shade*(1-white)+white) for v in c))
        for j in range(T-1):
            for k in range(U-1):
                a=j*U+k;faces.append((a,a+U,a+U+1,a+1))
        o=mesh('Silk petal',verts,faces,mat,root)
        data=o.data.color_attributes.new(name='petal_color',type='FLOAT_COLOR',domain='POINT')
        for i,v in enumerate(cols):data.data[i].color=(*v,1)
        mod=o.modifiers.new('Petal thickness','SOLIDIFY');mod.thickness=.036
        mod=o.modifiers.new('Rounded petal edge','BEVEL');mod.width=.013;mod.segments=2
    gold=material('Golden flower eye','#e5ad45',.33,.1,.2);seed=material('Golden stamens','#ffe6a2',.29,.12,.18)
    ellipsoid('Flower center',(0,0,.22),(.285,.285,.125),gold,root)
    for i in range(14):
        a=i*2*pi/14;ellipsoid('Stamen',(.218*cos(a),.218*sin(a),.304),(.042,.042,.045),seed,root)
    for i in range(6):
        a=i*pi/3;ellipsoid('Stamen inner',(.112*cos(a),.112*sin(a),.34),(.036,.036,.035),seed,root)
s=scene_setup()
for i,(c,n) in enumerate(zip(palette,petal_counts)):
    r=root_at(i,angle=(-7 if i%2 else 8));flower(r,c,n)
render(s,'flowers')
s=scene_setup()
for i,c in enumerate(palette+['#c8b5bf']):
    r=root_at(i,angle=-65)
    mat=material('Blown jewel '+c,c,.18,.08,.55)
    gold=material('Fine vessel rim','#ead59e',.2,.62,.25)
    # Hollow, smoothly turned art-glass body with gently thickened rim.
    p=[(-.77,.0),(-.77,.39),(-.73,.48),(-.68,.55),(-.57,.65),(-.41,.7),(-.16,.69),(.04,.6),(.27,.4),(.45,.34),(.55,.35),(.6,.43),(.66,.44),(.69,.42),(.69,.31),(.65,.28),(.53,.28),(.38,.26),(.19,.44),(-.14,.56),(-.41,.54),(-.61,.38),(-.63,0)]
    lathe('Hollow sculpted vase',p,mat,r)
    lathe('Foot ring',[(-.78,.38),(-.78,.49),(-.74,.51),(-.68,.49),(-.68,.4)],gold,r,cap=False)
    lathe('Rim band',[(.61,.43),(.635,.45),(.67,.44),(.69,.42),(.685,.32)],gold,r,cap=False)
render(s,'vases')
s=scene_setup()
ivory=material('Ivory satin porcelain','#f9e6b8',.24,.06,.4)
ebony=material('Espresso walnut varnish','#3c2929',.22,.09,.45)
brass=material('Copper brass collars','#dc9c57',.23,.63,.32)
dark=material('Detail inlay dark','#56362a',.31,.1,.15)
light=material('Detail inlay light','#d5a77c',.31,.12,.18)
def piece(root,k,side):
    mat=ivory if side==0 else ebony;detail=dark if side==0 else light
    # Universal wide foot and ascending waist. Height sizes differ naturally.
    lathe('Turned circular foot',[(-.96,0),(-.96,.53),(-.90,.57),(-.84,.58),(-.78,.54),(-.73,.46),(-.69,.46),(-.63,.49),(-.58,.45),(-.57,0)],mat,root)
    lathe('Fine copper foot band',[(-.79,.55),(-.765,.55),(-.745,.50)],brass,root)
    if k==1:
        lathe('Pawn stem',[(-.58,.42),(-.47,.37),(-.28,.23),(-.12,.23),(-.05,.32),(.02,.32),(.08,.23)],mat,root)
        ellipsoid('Pawn spherical head',(0,0,.30),(.29,.29,.30),mat,root)
    elif k==2:
        # Horse silhouette in XZ plane with thickness and softened contours.
        outline=[(-.39,-.59),(.40,-.59),(.36,-.37),(.24,-.21),(.27,.09),(.17,.39),(.04,.60),(-.05,.83),(-.18,.55),(-.33,.49),(-.48,.20),(-.55,.04),(-.46,-.07),(-.24,-.02),(-.16,.12),(-.13,-.15),(-.27,-.35)]
        n=len(outline);verts=[(x,y,z) for y in [-.19,.19] for x,z in outline];faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]
        faces.extend([(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
        o=mesh('Carved pony knight',verts,faces,mat,root,.045)
        ellipsoid('Knight eye',(-.24,-.205,.29),(.048,.035,.051),detail,root)
        for i in range(4):ellipsoid('Mane notch',(.20+i*.025,-.19,.40-i*.15),(.07,.035,.075),brass,root)
    elif k==3:
        lathe('Bishop stem',[(-.58,.43),(-.43,.34),(-.13,.2),(.08,.18),(.18,.32),(.24,.33),(.30,.23)],mat,root)
        lathe('Bishop mitre',[(.28,.15),(.34,.27),(.47,.31),(.66,.25),(.84,.13),(.91,0)],mat,root)
        box('Bishop diagonal inlay',(.04,-.274,.57),(.026,.023,.18),detail,root,.015).rotation_euler[1]=-.48
        ellipsoid('Finial',(0,0,.91),(.1,.1,.1),brass,root)
    elif k==4:
        lathe('Rook tower',[(-.58,.42),(-.38,.35),(.16,.34),(.32,.43),(.45,.45),(.52,.38),(.58,.38)],mat,root)
        lathe('Rook parapet',[(.42,.35),(.46,.46),(.58,.47),(.62,.46),(.62,.30),(.48,.29)],mat,root)
        for i in range(6):
            a=i*pi/3;o=box('Castled merlon',(.385*cos(a),.385*sin(a),.665),(.11,.13,.11),mat,root,.018);o.rotation_euler[2]=a
        lathe('Rook brass collar',[(.32,.43),(.345,.445),(.38,.44)],brass,root)
    elif k in (5,6):
        lathe('Royal turned stem',[(-.58,.42),(-.40,.31),(-.14,.20),(.1,.19),(.21,.30),(.26,.33),(.33,.30),(.48,.24),(.53,.35),(.63,.37)],mat,root)
        lathe('Crown cup',[(.54,.3),(.59,.37),(.74,.34),(.78,.26),(.78,.13),(.62,.11)],mat,root)
        lathe('Royal brass ring',[(.52,.31),(.56,.36),(.60,.37)],brass,root)
        if k==5:
            for i in range(7):
                a=i*2*pi/7;ellipsoid('Crown point',(.30*cos(a),.30*sin(a),.82),(.065,.065,.095),brass,root)
            ellipsoid('Queen crown orb',(0,0,.90),(.15,.15,.15),mat,root)
        else:
            box('King cross vertical',(0,0,.89),(.074,.074,.27),mat,root,.024)
            box('King cross arms',(0,0,1.03),(.25,.07,.072),mat,root,.024)
for side in range(2):
    for k in range(1,7):
        r=root_at(side*6+k-1,angle=-66)
        piece(r,k,side)
render(s,'chess')
