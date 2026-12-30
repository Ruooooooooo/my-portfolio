// JSON.parse 先核语法；核对原文中每个对象的键，拒收重复与转义别名。
// 此接口只给本册定长整数配置。遇有小数、指数或超出安全范围的数拒收。
function plainTable(s,cap=35000,depth=24) {
 if(typeof s!=='string'||s.length>cap)throw Error('需 '+cap+' 字符以内的 JSON')
 s=s.replace(/^\uFEFF/,'')
 const tree=JSON.parse(s)
 let stack=[]
 let tokens=/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?|[{}[\]]/g,m
 while((m=tokens.exec(s))){
  let t=m[0],offset=m.index
  if(t==='{'||t==='['){
   stack.push(t==='{'?new Set():null)
   if(stack.length>depth)throw Error('层级超过 '+depth)
  }else if(t==='}'||t===']')stack.pop()
  else if(t.startsWith('"')){
    if(!/^\s*:/.test(s.slice(tokens.lastIndex)))continue
    const key=JSON.parse(t),scope=stack[stack.length-1]
    if(scope.has(key))throw Error('重复字段 '+key.slice(0,42)+'，偏移 '+offset)
    scope.add(key)
  }else if(!/^-?\d+$/.test(t)||!Number.isSafeInteger(Number(t)))throw Error('请用安全的十进制整数，偏移 '+offset)
 }
 return tree
}
function exactFields(v,fields,at){
 if(!v||Array.isArray(v)||typeof v!=='object')throw Error(at+' 需要对象')
 const names=fields.split(' ')
 for(let k of names)if(!Object.prototype.hasOwnProperty.call(v,k))throw Error(at+' 缺少字段 '+k)
 for(let k of Object.keys(v))if(!names.includes(k))throw Error(at+' 未知字段 '+k.slice(0,40))
}


const MirrorWorks=(()=>{
 const fields=['底釉','朱漆','金钉','灯珠','镜胎','镜沿','刻痕','横梁','红羽','羽轴','云头漆','螺钿']
 const initial=['#376a71','#dc5531','#d29543','#ffdf91','#376a71','#ffefcc','#afd9cd','#eab565','#dc5531','#ffefcc','#a4392d','#f7ca73']
 const flag=(slot,i)=>slot>=4&&slot<=6?10+i:[3,8,9].includes(slot)?3:0
 const title=['素镜','红羽镜']
 const ok=(v,s)=>{if(!v)throw Error(s)},clone=x=>JSON.parse(JSON.stringify(x))
 const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b
 function read(v){
    exactFields(v,'v revision colors parts','镜件')
    ok(v.v==='mirror-mm/1'&&int(v.revision,1,99999),'版号须为正整数')
    ok(Array.isArray(v.colors)&&v.colors.length===fields.length&&v.colors.every(x=>typeof x==='string'&&/^#[0-9a-fA-F]{6}$/.test(x)),'请给 12 色 RGB 色表')
    ok(Array.isArray(v.parts)&&v.parts.length===2,'须有素镜及红羽镜各一件')
    for(let [i,p] of v.parts.entries()){
       const label=title[i]
       exactFields(p,'id pivot xyz tri',label)
       ok(p.id===['plain','wing'][i],'部件顺序或名称不对')
       ok(Array.isArray(p.pivot)&&p.pivot.length===3&&p.pivot.every(k=>int(k,-50000,50000)),label+' 枢轴不正确')
       ok(Array.isArray(p.xyz)&&p.xyz.length%3===0&&p.xyz.length>=9&&p.xyz.length<=54000&&p.xyz.every(k=>int(k,-50000,50000)),label+' 需要整数毫米坐标，不超过 18000 个点')
       ok(Array.isArray(p.tri)&&p.tri.length%4===0&&p.tri.length>=4&&p.tri.length<=24000,label+' 需要三角面，不超过 6000 个面')
       let stop=p.tri.findIndex((k,j)=>!int(k,0,j%4===3?11:p.xyz.length/3-1))
       ok(stop===-1,label+' 第 '+(Math.floor(stop/4)+1)+' 面索引越界')
    }
    return clone(v)
 }
 const point=(p,i)=>p.xyz.slice(3*i,3*i+3)
 function face(p,j){
    let t=p.tri.slice(j*4,j*4+4)
    return {a:point(p,t[0]),b:point(p,t[1]),c:point(p,t[2]),slot:t[3]}
 }
 const minus=(x,y)=>x.map((u,j)=>u-y[j])
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 function depthAt(f,x,y){
    let {a,b,c}=f
    let d=minus(b,a),e=minus(c,a),r=minus([x,y,0],a),det=d[0]*e[1]-e[0]*d[1]
    if(!det)return null
    let l=(r[0]*e[1]-r[1]*e[0])/det,m=(r[1]*d[0]-r[0]*d[1])/det
    if(Math.min(l,m,1-l-m)<-1e-6)return null
    return {z:a[2]+l*d[2]+m*e[2],facing:Math.sign(det)}
 }
 function audit(v){
    let q=read(v),errors=[],review=[],parts=[]
    for(let [i,p] of q.parts.entries()){
       let id=p.id,faceCount=p.tri.length/4,used=new Set(),slots=Array(12).fill(0),cloth=0,seat=[],cover=[],span=0,dirty=0,dropped=0
       function issue(type,text,where=null,warning=false){
          let dest=warning?review:errors
          if(!dest.some(x=>x.id===id&&x.type===type))dest.push({id,type,text,where})
       }
       if(p.pivot.some(k=>Math.abs(k)>2))issue('pivot','转轴偏移超过 2 mm，查物体原点和工位。',p.pivot)
       if(faceCount>2300)issue('budget','单件超出 2300 个三角形，检查倒角分段。',faceCount)
       let min=[Infinity,Infinity,Infinity],max=min.map(()=>-Infinity)
       for(let j=0;j<faceCount;j++){
          let f=face(p,j),a=minus(f.b,f.a),b=minus(f.c,f.a),n=cross(a,b),area=Math.hypot(...n)*.5
          let {slot}=f
          slots[slot]++
          if(area<.1){dropped++;issue('area','退化面，毫米量化后顶点重合或共线。',j+1)}
          if(slot===0)seat.push(f.a,f.b,f.c)
          if(slot===4)cover.push(f)
          if(slot===8){
             cloth+=Math.abs(n[2])*.5
             if(Math.min(f.a[1],f.b[1],f.c[1])<1490)issue('low','红羽侵入镜面，检查高度。',j+1)
          }
          for(let k=0;k<3;k++){
             let idx=p.tri[j*4+k]
             if(used.has(idx))continue
             used.add(idx)
             let xyz=point(p,idx),[x,y,z]=xyz
             min=min.map((v,h)=>Math.min(v,xyz[h]));max=max.map((v,h)=>Math.max(v,xyz[h]))
             span=Math.max(span,Math.hypot(x,z))
             if(y<390||y>1980||Math.hypot(x,z)>899)issue('sweep','扫过安全包络外，检查单位、缩放和新增装饰。',idx+1)
          }
       }
       if(used.size!==p.xyz.length/3)issue('loose','存在未引用的顶点。',p.xyz.length/3-used.size,true)
       if(!seat.length||Math.abs(Math.min(...seat.map(t=>t[1]))-464)>2||[0,2].some(j=>Math.abs(Math.max(...seat.map(t=>Math.abs(t[j])))-397)>3||Math.abs(Math.max(...seat.map(t=>t[j]))+Math.min(...seat.map(t=>t[j])))>4))issue('seat','底釉的接头与共用托座不匹配。')
       for(let u of [-500,-240,0,240,500])for(let y of [660,1000,1310]){
          let a=cover.map(f=>depthAt(f,u,y)).filter(Boolean)
          if([-1,1].some(s=>!a.some(hit=>hit.facing===s&&Math.abs(hit.z-s*54)<=2))){
            dirty++;issue('beam','镜胎交点缺失、过厚或朝向相反。', [u,y])
          }
       }
       if(i===0&&(slots[8]||slots[9]))issue('wrong','素镜多出红羽标记。')
       if(i===1&&(!slots[8]||!slots[9]||cloth<40500))issue('mark','红羽标记缺失或正面三角面积不足。',Math.round(cloth))
       if(!slots[2]||!slots[1]||!slots[5]||!slots[6])issue('trim','缺少镜沿、刻痕、金钉或朱漆。')
       if(i===1){
          let [r,g,b]=q.colors[8].match(/[a-f0-9]{2}/gi).map(t=>parseInt(t,16))
          if(r<157||r-g<48||r-b<61)issue('color','红羽偏暗或偏灰，请在第三湾实际画面中判断。',q.colors[8],true)
       }
       parts.push({id,faces:faceCount,points:p.xyz.length/3,slots,min,max,radius:Math.ceil(span),checks:15-dirty,dropped,markArea:Math.round(cloth)})
    }
    return {revision:q.revision,errors,review,parts,valid:!errors.length}
 }
 function install(v,items,chart){
    for(let it of items){
       if(!/^Mirror\d+$/.test(it.name))continue
       let ix=+it.name.slice(6)
       let p=v.parts[+chart.seals.includes(ix)],faces=[]
       for(let j=0;j<p.tri.length/4;j++){
         let {a,b,c,slot}=face(p,j)
         faces.push([...a,...b,...c].map(k=>k*.001).concat(v.colors[slot],flag(slot,ix)))
       }
       it.faces=faces
    }
    return items
 }
 function make(c,builder){
    const items=builder.make(c,0).items
    let parts=['plain','wing'].map((id,i)=>{
       let xyz=[],tri=[],ids=new Map()
       const get=arr=>{
         let v=arr.map(x=>Math.round(x*1000)),k=v.join()
         if(!ids.has(k)){ids.set(k,xyz.length/3);xyz.push(...v)}
         return ids.get(k)
       }
       let m=items.find(v=>v.name==='Mirror'+i)
       for(let row of m.faces){
         let slot=initial.findIndex((col,j)=>col===row[9]&&flag(j,i)===row[10])
         ok(slot>=0,'无对应材质')
         for(let j=0;j<3;j++)tri.push(get(row.slice(3*j,3*j+3)))
         tri.push(slot)
       }
       return {id,pivot:[0,0,0],xyz,tri}
    })
    return {v:'mirror-mm/1',revision:1,colors:initial.slice(),parts}
 }
 return {fields,title,initial,read,clone,audit,face,install,make,flag,point,ok}
})()
if(typeof module!=='undefined')module.exports={...MirrorWorks,parse:plainTable}
