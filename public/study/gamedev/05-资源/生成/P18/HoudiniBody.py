# Python SOP body. The MakeHDA script prepends City.py before embedding.
import hou
node=hou.pwd()
geo=node.geometry()
owner=node.parent()
def opt(key):
    return owner.evalParm('dw_'+key)
try:
    draw=district(**{k:opt(k) for k in ('seed','desired','bridges','style','pitch','lod','block','paint','anchor','look')})
except ValueError as err:
    raise hou.NodeError(str(err))
def point(dst,pos):
    p=dst.createPoint()
    p.setPosition(hou.Vector3(pos))
    return p
# Measure the host's winding on an isolated test triangle.
probe=hou.Geometry()
probe_face=probe.createPolygon()
for pos in [(0.,0.,0.),(1.,0.,0.),(0.,1.,0.)]:
    probe_face.addVertex(point(probe,pos))
sense=probe_face.normal()[2]
if abs(sense)<.5:raise hou.NodeError('Winding probe failed')
geo.clear()
cd=geo.addAttrib(hou.attribType.Point,'Cd',(1.0,1.0,1.0))
fields=['name','zone','build_part','shade','bays','style_id']
attrs=[geo.addAttrib(hou.attribType.Prim,k,0 if i>=4 else '') for i,k in enumerate(fields)]
rev=geo.addAttrib(hou.attribType.Global,'district_revision','')
geo.setGlobalAttribValue('district_revision',REV)
colors={name:linear_color(name) for name in palette}
for h in draw:
    for part in h['parts']:
        values=(h['id'],h['zone'],part[0],part[1],h['n'],h['variant'])
        positions,faces=model(part)
        points=[]
        for pos in positions:
            pt=point(geo,pos)
            pt.setAttribValue(cd,colors[part[1]])
            points.append(pt)
        for face in faces:
            prim=geo.createPolygon()
            for k in (face[::-1] if sense<0 else face):
                prim.addVertex(points[k])
            for attr,val in zip(attrs,values):
                prim.setAttribValue(attr,val)
