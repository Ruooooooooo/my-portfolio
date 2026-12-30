# Build in a clean background process. X forward, Y left, Z height.
import sys,json,math,bpy
from pathlib import Path
from mathutils import Matrix,Vector,Quaternion
argv=sys.argv[sys.argv.index('--')+1:]
src,dst=(Path(p).resolve() for p in argv[:2])
if bpy.data.filepath or not bpy.app.background:raise RuntimeError('Use a new background process')
dst.mkdir(exist_ok=False,parents=True)
doc=json.loads(src.read_text(encoding='utf-8-sig'))
poses=doc['poses'];F=doc['fps']
if F!=24 or len(poses)!=49:raise ValueError('Expected 49 samples at 24 fps')
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.fps=F;sc.frame_start=0;sc.frame_end=48
def obj(name,m):
    o=bpy.data.objects.new(name,m);sc.collection.objects.link(o);return o
def pos(p,k,y=0.):return Vector((p[k][0],y,p[k][1]))
def diagram(p):
    lines={}
    def add(name,h,t,parent=None,connected=False):lines[name]=(h,t,parent,connected)
    base=Vector((0,0,0))
    add('ROOT',base,Vector((0,0,.22)))
    add('Body',pos(p,'hip'),pos(p,'shoulder'),'ROOT')
    pivot=pos(p,'head')-Vector((.018,0,0))
    add('Neck',pos(p,'shoulder'),pivot,'Body',True)
    add('Hub',pivot,pos(p,'head'),'Neck',True)
    add('Face',pos(p,'head'),pos(p,'head')+Vector((.18*math.cos(.33*p['theta']),0,-.18*math.sin(.33*p['theta']))),'Hub',True)
    for sign,side in ((-1,'.R'),(1,'.L')):
        def P(k):return pos(p,k,sign*.13)
        def A(k):return pos(p,k,sign*.255)
        add('Thigh'+side,P('hip'),P('knee'),'Body')
        add('Shin'+side,P('knee'),P('ankle'),'Thigh'+side,True)
        add('Boot'+side,P('ankle'),P('ankle')+Vector((.21,0,0)),'Shin'+side,True)
        add('Upper'+side,A('shoulder'),A('elbow'),'Body')
        add('Fore'+side,A('elbow'),A('hand'),'Upper'+side,True)
        add('Grip'+side,A('hand'),A('hand')+Vector((.078,0,0)),'Fore'+side,True)
    for name in ('Cargo_CTL','Cargo'):
        add(name,pos(p,'box'),pos(p,'box')+Vector((0,0,.24)),'ROOT')
    return lines
rest=diagram(poses[0])
rig=obj('Scale07',bpy.data.armatures.new('Harbor Rig'))
bpy.context.view_layer.objects.active=rig;rig.select_set(True)
rig.show_in_front=True;rig.data.display_type='STICK'
bpy.ops.object.mode_set(mode='EDIT')
for name,(a,b,parent,linked) in rest.items():
    bone=rig.data.edit_bones.new(name)
    bone.head=a;bone.tail=b
    if parent:
        bone.parent=rig.data.edit_bones[parent]
        bone.use_connect=linked
    bone.align_roll(Vector((0,1,0)))
    bone.use_deform=name not in ('ROOT','Cargo_CTL','Hub')
bpy.ops.object.mode_set(mode='POSE')
pb=rig.pose.bones
follow=pb['Cargo'].constraints.new('COPY_TRANSFORMS')
follow.name='Follow the crate control in pose space'
follow.target=rig;follow.subtarget='Cargo_CTL'
follow.owner_space='POSE';follow.target_space='POSE'
bpy.ops.object.mode_set(mode='OBJECT')
bind={n:rig.data.bones[n].matrix_local.copy() for n in rest}
def angle(a,b):return math.atan2(b.z-a.z,b.x-a.x)
def delta(a,b,c,d):
    return Matrix.Translation(c)@Matrix.Rotation(angle(a,b)-angle(c,d),4,'Y')@Matrix.Translation(-a)
def makepose(p):
    current=diagram(p)
    pose={}
    for n,(a,b,parent,_) in rest.items():
        c,d=current[n][:2]
        if abs((d-c).length-(b-a).length)>1e-5:raise ValueError('bone length '+n)
        pose[n]=delta(a,b,c,d)@bind[n]
    return pose
# Keys hold changes from the parent-relative bind pose.
last={}
for f,p in enumerate(poses):
    final=makepose(p)
    for name,(_,_,parent,_) in rest.items():
        if name in ('ROOT','Cargo'):continue
        bp=pb[name]
        local_bind=bind[parent].inverted()@bind[name]
        local_pose=final[parent].inverted()@final[name]
        basis=local_bind.inverted()@local_pose
        loc,q,scale=basis.decompose()
        if max(abs(v-1) for v in scale)>1e-5:raise ValueError('unexpected scale')
        if name in last and last[name].dot(q)<0:q.negate()
        last[name]=q.copy()
        bp.rotation_mode='QUATERNION'
        bp.location=loc if name in ('Body','Cargo_CTL') else Vector((0,0,0))
        bp.rotation_quaternion=q
        if name in ('Body','Cargo_CTL'):bp.keyframe_insert(data_path='location',frame=f,group=name)
        bp.keyframe_insert(data_path='rotation_quaternion',frame=f,group=name)
act=rig.animation_data.action;act.name='Lift_'+doc['mode']+'_24fps'
curves=0
for layer in act.layers:
    for strip in layer.strips:
        for bag in strip.channelbags:
            for curve in bag.fcurves:
                curves+=1
                for key in curve.keyframe_points:key.interpolation='LINEAR'
if not curves:raise RuntimeError('No animation curves')
for name,frame in [('Touch',8),('Clear',poses[0]['leaves']+1),('Peak',max(range(49),key=lambda i:poses[i]['box'][1])),('End',48)]:
    sc.timeline_markers.new(name,frame=frame)
result={'mode':doc['mode'],'fps':F,'channels':curves,'rest':{},'frames':[]}
def rows(m):return [list(r) for r in m]
for n in rest:result['rest'][n]={'parent':rest[n][2],'bind':rows(bind[n]),'length':rig.data.bones[n].length}
worst=0
for frame,p in enumerate(poses):
    sc.frame_set(frame);bpy.context.view_layer.update()
    ev=rig.evaluated_get(bpy.context.evaluated_depsgraph_get())
    current=diagram(p);error=0
    for name,(a,b,_,_) in current.items():
        bone=ev.pose.bones[name]
        error=max(error,(a-bone.head).length,(b-bone.tail).length)
    worst=max(worst,error)
    result['frames'].append({'f':frame,'error':error,'bones':{n:rows(ev.pose.bones[n].matrix) for n in rest}})
if worst>.00002:raise AssertionError('endpoints error '+str(worst))
print('Pose match',worst,'metres',len(rest),'bones',curves,'curves')
(dst/'Checks.json').write_text(json.dumps(result),encoding='utf8')
sc.frame_set(0)

PALETTE={'ink':'122c35','deep':'21474b','teal':'39746a','jade':'75b8a0','gold':'edaa43','bright':'ffc86c',
         'wax':'ffe3a0','eye':'abffe9','red':'be4829','fire':'ef7437','wood':'bd673a','strap':'8a432c',
         'timber':'83563a','floor':'c2b391','gap':'8b8167','bg':'698f93','steel':'809493','blue':'366777','cream':'fff2cf'}
def paint(k,h):
    m=bpy.data.materials.new(k)
    if not m.node_tree:m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    c=tuple((n/255)**2.2 for n in bytes.fromhex(h))+(1.,)
    b.inputs['Base Color'].default_value=c;m.diffuse_color=c
    b.inputs['Roughness'].default_value=.41 if k in ('deep','teal','gold','red') else .65
    b.inputs['Metallic'].default_value=.36 if k in ('gold','steel','brass','ink') else .02
    if k=='eye':
        b.inputs['Emission Color'].default_value=c
        b.inputs['Emission Strength'].default_value=2.4
    return m
paints={k:paint(k,v) for k,v in PALETTE.items()}
identity=Quaternion((1,0,0,0))
def yrot(a):return Quaternion((0,1,0),a)
def piece(label,bone,col,vertices,faces,rounding=0):
    m=bpy.data.meshes.new(label);m.from_pydata(vertices,[],faces);m.update();m.materials.append(paints[col])
    o=obj(label,m)
    if bone:
        w=o.vertex_groups.new(name=bone);w.add(list(range(len(vertices))),1.,'REPLACE')
        a=o.modifiers.new('Rigid link','ARMATURE');a.object=rig
        o['source_bone']=bone
    if rounding>0:
        b=o.modifiers.new('Small edge catch','BEVEL');b.width=rounding;b.segments=3
        b.limit_method='ANGLE';b.angle_limit=.62;b.harden_normals=True
        o.modifiers.new('Face shading','WEIGHTED_NORMAL')
    return o
def box(label,bone,col,center,dims,r=.005,q=identity):
    corner=[(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]
    vs=[Vector(center)+q@Vector(tuple(u*v/2 for u,v in zip(k,dims))) for k in corner]
    faces=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    return piece(label,bone,col,vs,faces,r)
def roll(label,bone,col,center,rad,length,q=identity):
    n=20
    vs=[Vector(center)+q@Vector((rad*math.cos(i*2*math.pi/n),j*length/2,rad*math.sin(i*2*math.pi/n))) for j in (-1,1) for i in range(n)]
    faces=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]
    for i in range(n):
        u=(i+1)%n;faces.append((i,i+n,u+n,u))
    return piece(label,bone,col,vs,faces,min(.004,length*.22))
def bar(n,r,c):
    a,b=rest[n][:2];d=b-a;q=yrot(-angle(a,b))
    box(n+'_strut',n,'ink',a+d*.50,(d.length*.91,r*.84,r*.8),.012,q)
    box(n+'_cover',n,c,a+d*.35,(d.length*.55,r*1.04,r*1.21),.018,q)
    box(n+'_cuff',n,'gold',a+d*.612,(.033,r*1.09,r*1.28),.006,q)
    box(n+'_rod',n,'steel',a+d*.75,(d.length*.23,r*.64,r*.89),.012,q)
def hub(n,s,rad):
    a=rest[n][0]
    roll(n+'_axle',n,'ink',a,rad,.136)
    roll(n+'_rim',n,'gold',a+Vector((0,s*.071,0)),rad*.76,.022)
    roll(n+'_cap',n,'deep',a+Vector((0,s*.086,0)),rad*.44,.014)
    box(n+'_slot',n,'wax',a+Vector((0,s*.094,0)),(rad*.50,.005,.007),.001)
theta=poses[0]['theta'];p=poses[0]
def local(label,bone,c,offset,size,r=.006):
    q=yrot(theta if bone=='Body' else theta*.33)
    a=rest[bone][0]
    return box(label,bone,c,a+q@Vector(offset),size,r,q)
local('Boiler','Body','teal',(0,0,.239),(.256,.36,.412),.05)
local('Shoulder yoke','Body','deep',(0,0,.417),(.245,.422,.117),.032)
local('Hip belt','Body','red',(0,0,.028),(.27,.37,.088),.022)
local('Vent plate','Body','gold',(.126,0,.238),(.042,.29,.251),.017)
for i in range(5):local('Chest vent','Body','deep',(.152,0,.148+i*.043),(.014,.194,.018),.004)
local('Pack','Body','wood',(-.164,0,.247),(.094,.31,.299),.031)
for z in (.156,.33):local('Pack ring','Body','bright',(-.17,0,z),(.102,.329,.023))
bar('Neck',.10,'steel')
local('Head','Face','gold',(0,0,.003),(.26,.319,.223),.049)
local('Visor','Face','ink',(.092,0,-.005),(.106,.344,.13),.03)
local('Cap','Face','red',(-.012,0,.107),(.255,.32,.076),.031)
local('Cap brim','Face','bright',(.021,0,.075),(.356,.373,.027),.011)
for s,side in ((-1,'.R'),(1,'.L')):
    local('Lamp','Face','eye',(.148,s*.073,-.001),(.012,.032,.062),.005)
    roll('Ear','Face','deep',pos(p,'head')+Vector((-.054,.165*s,.0)),.055,.053)
    roll('Ear trim','Face','bright',pos(p,'head')+Vector((-.054,.197*s,.0)),.036,.023)
    for name,size,col in [('Thigh',.117,'red'),('Shin',.124,'teal'),('Upper',.087,'gold'),('Fore',.106,'fire')]:
        bar(name+side,size,col);hub(name+side,s,size*.64)
    hub('Boot'+side,s,.063);hub('Grip'+side,s,.045)
    x0=rest['Boot'+side][0]
    box('Boot'+side,'Boot'+side,'gold',x0+Vector((.014,0,-.04)),(.431,.202,.102),.03)
    box('Tread'+side,'Boot'+side,'ink',x0+Vector((.014,0,-.096)),(.448,.212,.032),.012)
    box('Toe'+side,'Boot'+side,'deep',x0+Vector((.175,0,-.032)),(.084,.219,.082),.021)
    grip=rest['Grip'+side][0]
    for z in (-.034,.034):
        box('Pincer'+side,'Grip'+side,'gold',grip+Vector((.025,0,z)),(.113,.058,.018),.007)
load=pos(p,'box')
def crate(label,c,delta,dims,r=.004):return box(label,'Cargo',c,load+Vector(delta),dims,r)
crate('Crate','wood',(0,0,0),(.358,.383,.336),.01)
for s in (-1,1):
    crate('Crate strap','strap',(s*.13,0,0),(.041,.395,.34))
    crate('Crate stripe','gold',(s*.13,0,.171),(.015,.395,.008),.002)
    for z in (-.086,.086):crate('Crate line','strap',(0,s*.193,z),(.344,.004,.009),.001)
    for x in (-.076,.076):
        crate('Lug','ink',(x,s*.221,0),(.026,.075,.029),.005)
    crate('Handle','gold',(0,s*.255,0),(.176,.029,.028))
    crate('Parcel label','cream',(0,s*.197,.102),(.088,.007,.054),.002)
    for x in (-.025,0,.025):crate('Mark','strap',(x,s*.201,.102),(.011,.005,.03),.001)
# The top face of the trestle is at 0.36 m.
box('Bench',None,'timber',(.63,0,.331),(.525,.636,.058),.011)
for s in (-1,1):
    for sy in (-1,1):box('Foot',None,'deep',(.63+s*.178,sy*.211,.150),(.083,.082,.30),.011)
box('Crossbar',None,'teal',(.63,0,.098),(.401,.41,.074))
box('Floor base',None,'gap',(0,0,-.133),(14,14,.2))
for i in range(-10,11):box('Pier deck',None,'floor',(.292*i,0,-.021),(.29,10,.042),.004)
box('Sea',None,'bg',(0,3.4,.45),(18,.15,3.1))
for j in range(2):box('Glint',None,'jade',(0,3.29,.55+.062*j),(17,.04,.02))
for i in range(-5,6):
    box('Rail post',None,'deep',(1.3*i,1.54,.384),(.092,.08,.768))
    box('Post cap',None,'gold',(1.3*i,1.54,.79),(.129,.10,.056))
for h in (.41,.681):box('Rail',None,'teal',(0,1.524,h),(17,.062,.062))
world=bpy.data.worlds.new('Outdoor sky');world.use_nodes=True
bg=world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(.68,.81,.88,1);bg.inputs['Strength'].default_value=.68;sc.world=world
def light(name,energy,size,pos,col):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=col
    o=obj(name,d);o.location=pos;o.rotation_euler=(Vector((.2,0,.9))-o.location).to_track_quat('-Z','Y').to_euler()
light('Key',252,2.83,(2.8,-2.6,4.2),(1,.81,.59))
light('Rim',285,2.6,(-1,2,3.4),(.91,.98,1))
cam=obj('Lift Camera',bpy.data.cameras.new('Study camera'))
cam.location=(3.5,-6.1,2.33);cam.rotation_euler=(Vector((.22,0,.85))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=2.33;sc.camera=cam
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.engine='CYCLES';sc.cycles.samples=9;sc.cycles.use_denoising=True
sc.render.resolution_x=800;sc.render.resolution_y=740;sc.render.resolution_percentage=100
sc.render.filepath='//Frames/Shot_'
sc.frame_set(16)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active;space.clip_start=.006
            space.shading.color_type='MATERIAL';space.region_3d.view_perspective='CAMERA'
            space.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(dst/'Scale07.blend'),compress=True)
for f in (() if 'rig-only' in argv[2:] else (16,34,0,8,25,42)):
    sc.frame_set(f)
    sc.render.filepath=str(dst/('Frame%02d.png'%f))
    bpy.ops.render.render(write_still=True)
