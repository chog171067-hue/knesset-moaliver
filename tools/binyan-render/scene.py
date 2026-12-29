import bpy,sys,os,math
S=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,S)
from geo import *
M=60.;D=30.
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def X(x):return x/M
def Z(y):return (H-y)/M
def mat(n,col,rough=.6,metal=0,spec=.5):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;return m
def stone(n,bump):
    m=mat(n,(1,1,1),.85);t=m.node_tree;b=t.nodes['Principled BSDF'];co=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value=(M/W,M/H,1);t.links.new(co.outputs['Object'],mp.inputs['Vector'])
    def im(f,cs):
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(S+f);i.image.colorspace_settings.name=cs;t.links.new(mp.outputs['Vector'],i.inputs['Vector']);return i
    t.links.new(im(f't_{n}.png','sRGB').outputs['Color'],b.inputs['Base Color'])
    u=t.nodes.new('ShaderNodeBump');u.inputs['Distance'].default_value=bump;u.inputs['Strength'].default_value=1
    t.links.new(im(f't_{n}_h.png','Non-Color').outputs['Color'],u.inputs['Height']);t.links.new(u.outputs['Normal'],b.inputs['Normal']);return m
ST,RO=stone('smooth',.012),stone('rough',.05)
DK=mat('dark',(.035,.037,.04),.45,.3);GL=mat('glass',(.012,.016,.024),.04);SI=mat('sill',(.72,.68,.58),.7);WD=mat('wood',(.10,.05,.028),.45)
def pts(s):
    k,a,b,c,d=s
    if k=='box':return [(a,b),(c,b),(c,d),(a,d)]
    r=(c-a)/2;n=20
    return [(a+r-r*math.cos(math.pi*i/n),b+r-r*math.sin(math.pi*i/n)) for i in range(n+1)]+[(c,d),(a,d)]
def curve(loops,m,y,ext,fill=True,bev=0):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='2D' if fill else '3D';c.fill_mode='BOTH' if fill else 'FULL';c.extrude=ext;c.bevel_depth=bev
    for l in loops:
        s=c.splines.new('POLY');s.points.add(len(l)-1);s.use_cyclic_u=True
        for p,(a,b) in zip(s.points,l):p.co=(X(a),Z(b),0,1)
    o=bpy.data.objects.new('c',c);o.rotation_euler=(math.pi/2,0,0);o.location.y=y;c.materials.append(m);sc.collection.objects.link(o);return o
def box(a,b,c,d,y1,y2,m):
    v=[(X(x),y,Z(z)) for x in(a,c) for y in(y1,y2) for z in(b,d)]
    me=bpy.data.meshes.new('b');me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);me.materials.append(m)
    o=bpy.data.objects.new('b',me);sc.collection.objects.link(o);return o
R=lambda a,b,c,d:[(a,b),(c,b),(c,d),(a,d)]
T=.25  # חצי עובי הקיר; פני החזית כולה ב-y=0
left=[s for s in smooth if s[1]<CX0]+doors;right=[s for s in smooth if s[1]>CX1]
curve([R(X0,TOP,CX0,BASE)]+[pts(s) for s in left],ST,T,T)
curve([R(CX1,TOP,X1,BASE)]+[pts(s) for s in right],ST,T,T)
curve([R(CX0,CTOP,CX1,BASE)]+[pts(s) for s in rough],RO,T,T)
box(X1-4,TOP,X1,BASE,.6,9,SI);box(X0,TOP,X0+4,BASE,.6,9,SI)
box(CX0,CTOP,CX0+4,TOP+30,.6,6,SI);box(CX1-4,CTOP,CX1,TOP+30,.6,6,SI)
for a,c,t in((X0-3,CX0,TOP),(CX1,X1+3,TOP),(CX0-3,CX1+3,CTOP)):
    box(a,t-2,c,t+PAR,-.05,9,DK);box(a-1,t-5,c+1,t-1,-.11,9,DK)
for s in smooth+rough:
    k,a,b,c,d=s;y=.17 if k=='arch' else .24
    curve([pts(s)],GL,y+.05,.005);curve([pts(s)],DK,y,.0,False,.035)
    if k=='arch':
        n=max(2,round((d-b)/(36 if c-a>30 else 58)))
        for i in range(1,n):
            z=b+(c-a)/2+(d-b-(c-a)/2)*i/n;box(a,z-1,c,z+1,y-.02,y+.04,DK)
        if c-a>30:
            m=(a+c)/2;box(m-1,b,m+1,d,y-.02,y+.04,DK)
        box(a-4,d,c+4,d+4,-.06,.2,SI)
        for q in(a,c):pass
    else: box(a,d-1,c,d+1,-.0,.2,DK)
for i,(k,a,b,c,d) in enumerate(doors):
    box(a,b,c,d,.32,.34,GL)
    tr=b+30;box(a,b,c,b+4,.2,.3,DK);box(a,tr-2,c,tr+2,.2,.3,DK);n=2 if i==0 else 4
    for j in range(n+1):
        x=a+(c-a)*j/n;box(max(a,x-1.6),b,min(c,x+1.6),d,.2,.3,DK)
    for j in range(n):
        pass
    m=(a+c)/2
    for x in(m-5,m+3):box(x,tr+42,x+2,tr+72,.12,.15,SI)
    box(a-6,b-9,c+6,b,-.04,.2,SI)
ST2=mat('st',(.085,.08,.075),.8);zs=[(700,628),(628,556),(556,484),(484,412),(412,340)]
for i,(z1,z2) in enumerate(zs):
    a,c=(136,180) if i%2==0 else (180,136)
    curve([[(a,z1),(c,z2),(c,z2+9),(a,z1+9)]],ST2,.195,.004)
for x,y in lamps:box(x-2.6,y-12,x+2.6,y+12,-.13,0,DK)
g=box(-2000,BASE,3500,BASE+1,-40,0,mat('gr',(.55,.48,.4),.9));g.visible_camera=False
L=bpy.data.lights.new('s','SUN');L.energy=2.55;L.angle=.012;L.color=(1,.95,.86);o=bpy.data.objects.new('s',L);sc.collection.objects.link(o)
from mathutils import Vector
o.rotation_euler=Vector((.62,.75,-.72)).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.62,.74,1,1);bg.inputs[1].default_value=.62
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
co.rotation_euler=(math.pi/2,0,0);cz=2.5;co.location=(W/2/M,-D,cz);cam.sensor_width=36;cam.lens=36*D/(W/M);cam.shift_y=(H/2/M-cz)/(W/M);cam.clip_end=500
r=sc.render;r.engine='CYCLES';r.resolution_x=W;r.resolution_y=H;r.resolution_percentage=int(sys.argv[1]);r.film_transparent=True
sc.cycles.samples=int(sys.argv[2]);sc.cycles.use_denoising=False;sc.view_settings.view_transform='Standard'
r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.filepath=S+'facade.png';bpy.ops.render.render(write_still=True)
