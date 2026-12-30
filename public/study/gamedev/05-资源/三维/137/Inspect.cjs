// node Inspect.cjs [Final/Booth.glb]   Scope: this specimen, no morphs, skin, sparse or Draco.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const file=path.resolve(process.argv[2]||path.join(__dirname,'Final','Booth.glb')),b=fs.readFileSync(file)
assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length)
const size=b.readUInt32LE(12);assert.equal(b.toString('ascii',16,20),'JSON')
let j=JSON.parse(b.toString('utf8',20,20+size)),o=20+size
assert.equal(b.toString('ascii',o+4,o+8),'BIN\0')
assert.equal(o+8+b.readUInt32LE(o),b.length)
let data=b.subarray(o+8)
function values(i){
 const a=j.accessors[i],v=j.bufferViews[a.bufferView],n={VEC2:2,VEC3:3,VEC4:4}[a.type]
 assert(n&&!a.sparse&&a.componentType===5126&&v.buffer===0)
 let stride=v.byteStride||4*n,base=(v.byteOffset||0)+(a.byteOffset||0)
 assert((a.byteOffset||0)+(a.count-1)*stride+n*4<=v.byteLength)
 return Array.from({length:a.count},(_,q)=>Array.from({length:n},(_,h)=>data.readFloatLE(base+q*stride+4*h)))
}
const primitives=j.meshes.flatMap(m=>m.primitives)
let tris=0,points=0
for(let p of primitives){
 assert((p.mode??4)===4);tris+=j.accessors[p.indices].count/3
 points+=j.accessors[p.attributes.POSITION].count
}
assert.equal(tris,684)
const sign=j.nodes.find(n=>n.name==='SM_Ticket_Emblem_A');assert(Object.keys(sign).every(k=>['mesh','name'].includes(k)))
const prim=j.meshes[sign.mesh].primitives[0],mat=j.materials[prim.material]
const at=prim.attributes,pos=values(at.POSITION),top=pos.findIndex(p=>p[1]===Math.max(...pos.map(v=>v[1])))
const uv=values(at.TEXCOORD_0)[top],N=values(at.NORMAL)[top]
assert(Math.abs(uv[1]-.0625)<1e-5&&Math.abs(pos[top][1]-3.222)<1e-5)
const pbr=mat.pbrMetallicRoughness
function image(slot){return slot?j.images[j.textures[slot.index].source].name:null}
console.log(JSON.stringify({nodeCount:j.nodes.length,primitives:primitives.length,triangles:tris,slotPositionCount:points,top:pos[top],normal:N,uv,base:image(pbr.baseColorTexture),normalMap:image(mat.normalTexture),pbr:image(pbr.metallicRoughnessTexture),ao:image(mat.occlusionTexture)},null,2))
