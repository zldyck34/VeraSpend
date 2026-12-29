import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
OUT=sys.argv[sys.argv.index('--')+1]; frames=[int(x) for x in sys.argv[sys.argv.index('--')+2:]]
N=45; s=reset(560,660,110); random.seed(7)
gold=mat('g',(.88,.56,.12),.24,1)
ink=mat('ink',(.22,.09,.01),.45,.6)
# coin
f=bpy.data.fonts.load('C:/Windows/Fonts/seguisb.ttf')
def coin():
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.5,depth=.085); c=bpy.context.object
    bpy.ops.object.modifier_add(type='BEVEL'); c.modifiers[0].width=.012; c.modifiers[0].segments=2; bpy.ops.object.modifier_apply(modifier='Bevel')
    parts=[]
    for sgn in (1,-1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.455,minor_radius=.022,major_segments=64,minor_segments=8,location=(0,0,sgn*.043)); parts.append(bpy.context.object)
        bpy.ops.object.text_add(location=(0,0,sgn*.05),rotation=(0 if sgn>0 else math.pi,0,0)); t=bpy.context.object; t.data.body='₹'; t.data.font=f; t.data.size=.78; t.data.extrude=.014; t.data.align_x='CENTER'; t.data.align_y='CENTER'
        bpy.ops.object.convert(target='MESH'); bpy.context.object.data.materials.clear(); bpy.context.object.data.materials.append(ink); parts.append(bpy.context.object)
    c.data.materials.append(gold)
    for p in parts:
        if not p.data.materials: p.data.materials.append(gold)
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    c.select_set(True); bpy.context.view_layer.objects.active=c; bpy.ops.object.join(); return c
base=coin()
R=1.3;H=3.0
def lathe(name,prof,m,n=96):
    bm=bmesh.new(); rings=[[bm.verts.new((r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z)) for i in range(n)] for r,z in prof]
    for a,b in zip(rings,rings[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    me=bpy.data.meshes.new(name); 
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); 
    for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new(name,me); me.materials.append(m); bpy.context.collection.objects.link(o); return o
glass=mat('glass',(.93,.97,1),.02); b=next(x for x in glass.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Transmission Weight'].default_value=1; b.inputs['IOR'].default_value=1.3
T=.07
jar=lathe('jar',[(.004,-T*1.6),(R-.15,-T*1.6),(R+T*.6,0),(R+T,.2),(R+T,H-.55),(R-.05,H-.12),(R-.05,H+.12),(R-.05-T,H+.12),(R-.05-T,H-.12),(R,H-.55),(R,.15),(R-.12,0),(.004,0)],glass)
rim=lathe('rim',[(R-.03,H-.02),(R+.07,H-.02),(R+.09,H+.06),(R+.07,H+.14),(R-.14,H+.14),(R-.14,H+.10),(R-.03,H+.10),(R-.03,H-.02)],gold)
bpy.ops.rigidbody.world_add()
# collider: ring of wall boxes and a floor, safer than a thin mesh
col=[]
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,-.5)); bpy.context.object.scale=(6,6,1); col.append(bpy.context.object)
for i in range(32):
    a=2*math.pi*i/32; bpy.ops.mesh.primitive_cube_add(size=1,location=((R+.25)*math.cos(a),(R+.25)*math.sin(a),7),rotation=(0,0,a)); o=bpy.context.object; o.scale=(.5,.4,16); col.append(o)
for o in col:
    bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.rigidbody.object_add(type='PASSIVE'); o.rigid_body.collision_shape='BOX'; o.rigid_body.friction=.4; o.hide_render=True
coins=[]
for i in range(N):
    o=base if i==0 else bpy.data.objects.new('c',base.data)
    if i: bpy.context.collection.objects.link(o)
    o.location=(random.uniform(-.6,.6),random.uniform(-.6,.6),.6+i*.28); o.rotation_euler=(random.uniform(-.9,.9),random.uniform(-.9,.9),random.uniform(0,6))
    bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.rigidbody.object_add(type='ACTIVE'); r=o.rigid_body; r.collision_shape='CYLINDER' ; r.friction=.45; r.restitution=.1; r.collision_margin=.004; r.use_margin=True; r.linear_damping=.1; coins.append(o)
CACHE=OUT+'/pos.json'
from mathutils import Matrix
if os.path.exists(CACHE): M=[Matrix(m) for m in json.load(open(CACHE))]
else:
    rw=s.rigidbody_world; rw.substeps_per_frame=20; rw.solver_iterations=30; rw.point_cache.frame_end=300; s.frame_end=300
    for fr in range(1,301): s.frame_set(fr)
    dg=bpy.context.evaluated_depsgraph_get(); M=[o.evaluated_get(dg).matrix_world.copy() for o in coins]
    json.dump([[list(r) for r in m] for m in M],open(CACHE,'w'))
bpy.ops.rigidbody.world_remove()
for o,m in zip(coins,M): o.matrix_world=m
order=sorted(coins,key=lambda o:o.matrix_world.translation.z); print('TOP',order[-1].matrix_world.translation.z,'OUT',sum(o.matrix_world.translation.xy.length>R for o in coins))
bg((.75,.85,1),.75)
for loc,e,sz,c in (((-4,-4,6),520,3,(1,.95,.86)),((4.5,-2,4),260,2.5,(.8,.9,1)),((0,4,5),320,3,(1,.9,.7)),((0,-5,1),60,2,(1,1,1))):
    bpy.ops.object.light_add(type='AREA',location=loc); o=bpy.context.object; o.data.energy=e; o.data.size=sz; o.data.color=c; o.rotation_euler=(Vector((0,0,1.2))-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(0,-10.5,4.2)); cam=bpy.context.object; s.camera=cam; cam.data.lens=85; cam.rotation_euler=(Vector((0,0,1.42))-cam.location).to_track_quat('-Z','Y').to_euler()
s.render.film_transparent=True; s.cycles.film_transparent_glass=True; s.view_settings.view_transform='AgX'
for n in (frames or range(N+1)):
    for i,o in enumerate(order): o.hide_render = i>=n
    s.render.filepath=f'{OUT}/c{n:02d}.png'; bpy.ops.render.render(write_still=True)
