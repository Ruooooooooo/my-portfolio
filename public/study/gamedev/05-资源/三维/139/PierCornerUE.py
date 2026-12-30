"""UE 5.5 Python Editor Script Plugin, test level only. Import does not modify the level.
import PierCornerUE as pc
pc.plan(2400,1800,1200)
pc.apply(2400,1800,1200,confirm=True)
"""
def plan(run=2400,turn=1800,pitch=1200):
    if not (all(type(i) is int for i in [run,turn,pitch]) and 400<=run<=24000 and
            (turn==0 or 400<=turn<=24000) and 400<=pitch<=2400):
        raise ValueError('Expected 400..24000 mm segments (turn can be zero), pitch 400..2400 mm')
    parts=[]
    for code,L,corner in [('X',run,False),('Y',turn,True)]:
        if L==0:continue
        n=(L+pitch-1)//pitch
        step=L/n
        for i in range(int(corner),n+1):
            parts.append((code+'P'+str(i),(run if corner else i*step,i*step if corner else 0,540),(100,100,1080)))
        for i in range(n):
            for row,z in enumerate((460,920)):
                mid=step*(i+.5)
                parts.append((code+'B'+str(i)+'_'+str(row),(run if corner else mid,mid if corner else 0,z),
                              (60 if corner else step-100,step-100 if corner else 60,60)))
    return parts

def apply(run=2400,turn=1800,pitch=1200,confirm=False):
    parts=plan(run,turn,pitch)
    if not confirm:return {'boxCount':len(parts),'triangleEstimate':12*len(parts)}
    if len(parts)>100:raise ValueError('Prototype limit: 100 boxes')
    import unreal as ue
    ed=ue.get_editor_subsystem(ue.EditorActorSubsystem)
    selection=ed.get_selected_level_actors()
    if len(selection)!=1:raise RuntimeError('Select one level actor as a position marker')
    origin=selection[0].get_actor_location()
    cube=ue.load_asset('/Engine/BasicShapes/Cube.Cube')
    if not cube:raise RuntimeError('A centred 100 cm cube is required')
    created=[]
    with ue.ScopedEditorTransaction('Tide Pier: L rail snapshot'):
        try:
            for name,(x,y,z),size in parts:
                where=ue.Vector(origin.x+x*.1,origin.y+y*.1,origin.z+z*.1)
                actor=ed.spawn_actor_from_class(ue.StaticMeshActor,where)
                if not actor:raise RuntimeError('Could not spawn '+name)
                created.append(actor);actor.modify()
                comp=actor.static_mesh_component;comp.modify()
                if not comp.set_static_mesh(cube) and comp.get_editor_property('static_mesh')!=cube:
                    raise RuntimeError('Cube unavailable')
                actor.set_actor_enable_collision(False)
                actor.set_actor_scale3d(ue.Vector(*(v/1000 for v in size)))
                actor.set_actor_label('Quay_'+name)
        except Exception:
            for actor in reversed(created):
                if not ed.destroy_actor(actor):ue.log_warning('Please check leftover preview actors')
            raise
        finally:ed.set_selected_level_actors(selection)
    return len(created)

if __name__=='__main__':
    for x,y,p,expected in [(2400,1800,1200,13),(2400,0,1200,7),(2400,2401,1200,16),(2400,2400,1200,13)]:
        parts=plan(x,y,p);assert len(parts)==expected
        assert len([q for q in parts if q[1]==(x,0,540)])==1
        print(x,y,len(parts),apply(x,y,p))
