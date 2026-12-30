const Delta=(()=>{
function hash(x,y,s,period=0){
 if(period){x=(x%period+period)%period;y=(y%period+period)%period}
 let v=Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca6b)^Math.imul(s+71,0x27d4eb2d)
 v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>15),0x119de1f3)
 return (v^(v>>>16))>>>0
}
const unit=(x,y,s)=>hash(x,y,s)/4294967296
const X=[0,42,84,112,154,196],Z=[0,32,64,96,128],vw=[4,4,4,4,4,4],hw=[4,4,6,4,4]
function road({bridges=7}={}){
 if(!Number.isInteger(bridges)||bridges<0||bridges>7)throw Error('bridge bits')
 let nodes=[],edges=[]
 function edge(a,b,w,bridge){
   let A=nodes[a],B=nodes[b],open=!bridge||!!(bridges&(1<<(A.j-1)))
   edges.push({id:'R'+a+'-'+b,a,b,w,bridge,open,len:Math.hypot(A.x-B.x,A.z-B.z)})
 }
 for(let j=0;j<5;j++)for(let i=0;i<6;i++){
  let k=j*6+i
  nodes.push({id:k,i,j,x:X[i],z:Z[j]})
  if(j)edge(k-6,k,vw[i],false)
  if(i>0&&(i!==3||(j>0&&j<4)))edge(k-1,k,hw[j],i===3)
 }
 return {nodes,edges}
}
function route({nodes,edges},from=12,to=17){
 if(!nodes[from]||!nodes[to])throw Error('bad station')
 let d=nodes.map(()=>Infinity),pre=d.map(()=>null),todo=new Set(nodes.map(n=>n.id))
 d[from]=0
 while(todo.size){
   let v=null,c=Infinity
   for(let i of todo)if(d[i]<c){v=i;c=d[i]}
   if(v===null||v===to)break
   todo.delete(v)
   for(let e of edges){
    if(!e.open||(e.a!==v&&e.b!==v))continue
    let j=e.a===v?e.b:e.a,k=c+e.len
    if(k<d[j]){pre[j]=v;d[j]=k}
   }
 }
 if(!Number.isFinite(d[to]))return {cost:null,path:[]}
 let path=[]
 for(let i=to;i!==null;i=pre[i])path.unshift(i)
 return {cost:d[to],path}
}
function town({seed=18,bridges=7,desired=10}={}){
 if(!Number.isInteger(seed)||!Number.isInteger(desired)||desired<7||desired>17)throw Error('seed / frontage')
 const r=road({bridges}),lots=[],blocks=[]
 for(let j=0;j<4;j++)for(let i of [0,1,3,4]){
   let id='B'+i+'_'+j,zone=i===0||i===4?'lane':(i===1&&j===1||i===3&&j===2)?'square':i===1?'shop':'yard'
   let x=X[i]+vw[i]/2+1,z=Z[j]+hw[j]/2+1,x1=X[i+1]-vw[i+1]/2-1,z1=Z[j+1]-hw[j+1]/2-1,w=x1-x,h=z1-z
   blocks.push({id,i,j,x,z,w,h,zone})
   if(zone==='square')continue
   let n=Math.min(Math.floor(w/7),Math.max(1,Math.round(w/desired)))
   for(let side of [0,1]){
     let addr=(i+6*j)*2+side
     let weights=Array.from({length:n},(_,k)=>.6+.8*unit(addr,k,seed)),sum=weights.reduce((a,b)=>a+b)
     let used=0,prev=0
     for(let k=0;k<n;k++){
       used+=weights[k]
       let line=7*k+7+Math.round((w-7*n)*1000*used/sum)/1000
       let left=x+prev,depth=(h-2)*.5,bottom=side?z1-depth:z,front=z+(h*side)
       let doorX=(x+line+left)*.5
       lots.push({id:id+(side?'S':'N')+k,block:id,zone,side,x:left,z:bottom,w:line-prev,h:depth,front,n,k,
           door:[doorX,front],street:[doorX,Z[j+side]],road:'R'+((j+side)*6+i)+'-'+((j+side)*6+i+1),addr:addr*16+k})
       prev=line
     }
   }
 }
 return {schema:'quay-town/1',unit:'m',basis:'X east / Y up / Z south',params:{seed,bridges,desired},canal:[87,109],...r,route:route(r),blocks,lots}
}
return {town,route,road,hash,unit}
})()
if(typeof module==='object')module.exports=Delta
const Eave=(()=>{
const palette={
 base:'#999188', plaster:'#f0e1c0',brick:'#b59c80',timber:'#754336',trim:'#a75237',bronze:'#cc8940',door:'#612f26',pane:'#efb967',dark:'#383e4a',slate:'#415662',jade:'#376665',old:'#746054',ridge:'#333942',lip:'#90958b',lantern:'#e25125',gold:'#ffcd57',cloth:'#af3926',blue:'#365177',fabric:'#377570'
}
const parts=['base','frame','wall','gate','grille','roof','finish']
function house(t,{seed=31,wanted=0,pitch=.46,look=0,eave=.42,lod=0}={}){
 if(!['lane','yard','shop'].includes(t.zone)||![0,1].includes(t.side)||![t.x,t.z,t.w,t.h,t.front,t.addr,pitch,eave].every(Number.isFinite))throw Error('invalid parcel')
 if(Math.abs(t.front-(t.z+t.side*t.h))>1e-5||t.h<11.4||t.w<6.99999||t.w>22.5||pitch<.22||pitch>.78||eave<.16||eave>.9||![0,3,5,7,9].includes(wanted)||![0,1,2,3].includes(look)||![0,1].includes(lod)||!Number.isInteger(seed))throw Error('format / bounds')
 const shop=t.zone==='shop',yard=t.zone==='yard',p=[],rand=(u)=>Delta.unit(t.addr,u,seed)
 let span=t.w-2*(.22+eave)
 let legal=[3,5,7,9].filter(n=>span/n>=1.85-1e-8&&span/n<=3.6+1e-8)
 if(!legal.length||(wanted&&!legal.includes(wanted)))throw Error('柱距必须在 1.85~3.60 m 内。可选间数 '+(legal.join('、')||'为空，请调整用地或出檐'))
 let n=wanted||legal.reduce((a,b)=>Math.abs(span/a-2.45)<=Math.abs(span/b-2.45)?a:b)
 let bay=span/n,s=t.side?1:-1,x0=t.x+t.w*.5,z0=t.front,m=.94,depth=yard?8.5:shop?7.3:6.4
 let zMid=m+depth*.5,cap=(yard?4.16:shop?3.64:3.26)+.35*rand(8),peak=cap+pitch*depth*.5
 let variant=look||1+Math.floor(3*rand(5)),roof=['','slate','jade','old'][variant],cloth=['','cloth','blue','fabric'][variant]
 const post=yard?.22:.18
 function box(group,c,x,y,z,w,h,d,lean=0,form=0){
   p.push([group,c,form,x0+s*x,y,z0-s*z,w,h,d,-s*lean])
 }
 box('base','base',0,.14,zMid,span+.24,.28,depth+.24)
 box('base','base',0,.072,.49,bay-.28,.144,.68)
 box('wall',yard?'brick':'plaster',0,(cap+.28)/2,zMid,span-.06,cap-.28,depth-.06)
 box('wall','plaster',0,(peak+cap)/2,zMid,span-.06,peak-cap,depth,0,1)
 if(!lod){
  for(let i=0;i<=n;i++){
   let x=-span*.5+bay*i
   for(let z of [m,m+depth])box('frame','timber',x,(cap+.28)/2,z,post,cap-.28,post)
   box('frame','base',x,.394,m,.255,.24,.255)
  }
  for(let i of [-1,1])for(let j=1;j<=2;j++)box('frame','timber',i*span*.5,(cap+.28)/2,m+j*depth/3,post,cap-.28,post)
  for(let z of [m,m+depth]){
    box('frame','timber',0,cap-.14,z,span+.26,.24,.27)
    box('frame','trim',0,cap-.36,z,span+.22,.10,.30)
  }
 }
 let mid=Math.floor(n/2),door=Math.min(bay-post-.16,yard?2.7:1.85)
 for(let i=0;i<n;i++){
   let x=(i-mid)*bay
   if(i===mid){
     let h=yard?3.02:2.37
     box('gate','door',x,.28+h*.5,m-.045,door,h,.13)
     if(!lod){
       for(let l of [-1,1]){
         box('gate','trim',x+l*(door*.5+.034),.28+h*.5,m-.13,.098,h,.16)
         box('gate','gold',x+l*.1,1.42,m-.13,.044,.15,.08)
       }
       box('gate','timber',x,.28+h+.069,m-.08,door+.22,.16,.24)
       box('gate','trim',x,.28+h*.5,m-.12,.048,h,.06)
     }
   }else{
     let w=(bay-post)*(shop?.86:.68),h=yard?.68:1.25,y=yard?2.52:1.65
     box('grille',yard?'dark':'pane',x,y,m-.026,w,h,.052)
     if(!lod){
       for(let j of [-1,1])box('grille','timber',x,y+j*h*.5,m-.07,w+.14,.089,.18)
       for(let j of [-2,-1,0,1,2])box('grille','timber',x+j*w*.25,y,m-.069,.054,h,.08)
       box('grille','trim',x,y+.21*h,m-.09,w,.05,.07)
     }
   }
 }
 const length=span+eave*2,a=depth*.5+.65
 for(let l of [-1,1]){
   let dz=l*a*.5,t=zMid+dz,sl=-l*pitch,y=peak-Math.abs(dz)*pitch
   box('roof',roof,0,y+.094,t,length,.20,a,sl)
   box('roof','ridge',0,peak-a*pitch+.006,zMid+l*(a-.04),length,.214,.09)
   if(!lod){
    for(let k of [-1,1])box('roof','lip',k*(length/2-.079),y+.22,t,.14,.15,a,sl)
    let count=Math.ceil((length-.4)/.37)
    for(let k=1;k<count;k++)box('roof',roof,(-.5+k/count)*(length-.4),y+.203,t,.048,.059,a,sl)
   }
 }
 box('roof','ridge',0,peak+.24,zMid,length,.26,.29)
 if(!lod)for(let l of [-1,1]){
   box('roof','lip',l*(length*.5-.26),peak+.368,zMid,.51,.12,.27)
   box('roof','ridge',l*(length*.5-.109),peak+.50,zMid,.21,.26,.25)
 }
 if(shop){
   box('finish',cloth,0,cap-.59,m-.24,Math.min(2.13,bay-.15),.57,.12)
   if(!lod){
    for(let j of [-1,0,1])box('finish','gold',j*.39,cap-.59,m-.321,.24,.105,.055)
    for(let l of [-1,1]){
      let x=l*bay*.5
      box('finish','timber',x,cap-.58,m-.45,.03,1.06,.03)
      box('finish','lantern',x,cap-1.17,m-.45,.381,.49,.38)
      for(let k of [-1,1])box('finish','gold',x,cap-1.17+.23*k,m-.45,.29,.079,.29)
      box('finish','cloth',x,cap-1.55,m-.45,.09,.29,.09)
    }
   }
 }
 if(yard&&!lod)for(let i of [-1,1])box('finish','bronze',i*(span*.5-.33),2.12,m-.14,.24,2.36,.16)
 return {id:t.id,zone:t.zone,n,legal,bay,span,depth,post,cap,peak,length,door,x0,z0,s,zMid,variant,lot:t,parts:p}
}
const frameFaces=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]]
const gableFaces=[[0,1,2,3],[0,3,4],[1,5,2],[0,4,5,1],[2,5,4,3]]
function mesh(piece){
 let [group,mat,g,x,y,z,w,h,d,a]=piece
 let v=(g?[[0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,1,.5],[1,1,.5]]:[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]]).map(([i,j,k])=>[x+w*(i-.5),y+h*(j-.5)+a*d*(k-.5),z+d*(k-.5)])
 return {group,mat,v,f:g?gableFaces:frameFaces}
}
function obj(h){
 let out=['# Y up metres; origin at lot frontage. Game blockout.'],n=1
 for(let p of h.parts){
   let {group,mat,v,f}=mesh(p)
   out.push('g '+group+'_'+mat)
   for(let [x,y,z]of v)out.push('v '+[x-h.x0,y,z-h.z0].map(t=>t.toFixed(6)).join(' '))
   for(let ids of f)out.push('f '+ids.map(i=>i+n).join(' '))
   n+=v.length
 }
 return out.join('\n')
}
return {house,palette,parts,mesh,obj}
})()
if(typeof module==='object')module.exports={Eave,Delta}
const Stage=(()=>{
const revision='delta/1.0',schema='quay-recipe/1'
const zero=()=>({schema,revision,town:{seed:18,bridges:7,desired:10},style:{seed:31,pitch:.46,eave:.42,lod:0},edits:[]})
function valid(v,lo,hi,whole=false){return Number.isFinite(v)&&v>=lo&&v<=hi&&(!whole||Number.isInteger(v))}
function exact(o,names){
 let keys=names.split(' ')
 if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).length!==keys.length||!keys.every(k=>Object.hasOwn(o,k)))throw Error('字段与版本不匹配')
}
function parse(s){
 let a=JSON.parse(JSON.stringify(s));exact(a,'schema revision town style edits')
 if(a.schema!==schema||a.revision!==revision)throw Error('请先迁移配方版本。原数据不作变更')
 exact(a.town,'seed desired bridges');exact(a.style,'seed pitch eave lod')
 const {seed,desired,bridges}=a.town,p=a.style
 if(![seed,p.seed].every(n=>valid(n,0,999,true))||!valid(desired,7,17,true)||!valid(bridges,0,7,true)||!valid(p.pitch,.22,.78)||!valid(p.eave,.16,.9)||!valid(p.lod,0,1,true))throw Error('参数超出约定范围')
 const seen=new Set()
 if(!Array.isArray(a.edits)||a.edits.length>256)throw Error('覆盖列表')
 for(let u of a.edits){
   exact(u,'id target look')
   if(typeof u.id!=='string'||!/^B[0134]_[0-3][NS][0-4]$/.test(u.id)||seen.has(u.id)||typeof u.target!=='string'||u.target.length>500||!valid(u.look,1,3,true))throw Error('覆盖记录不合法或重名')
   seen.add(u.id)
 }
 return a
}
const address=t=>JSON.stringify([t.id,t.zone,t.road,t.side,...[t.x,t.z,t.w,t.h].map(f=>Math.round(f*1000))])
function paint(input,id,look){
 const a=parse(input),t=Delta.town(a.town).lots.find(p=>p.id===id)
 if(!t&&look!==0)throw Error('目标已消失')
 a.edits=a.edits.filter(p=>p.id!==id)
 if(look!==0)a.edits.push({id,target:address(t),look})
 a.edits.sort((u,v)=>u.id<v.id?-1:1);return parse(a)
}
function cook(input,prev){
 const a=parse(input),town=Delta.town(a.town),old=prev&&prev.cache||new Map(),cache=new Map(),plans=[],notes=[]
 let report={new:[],changed:[],same:[],removed:[],conflicts:[],errors:[]}
 const {seed,pitch,eave,lod}=a.style
 if(town.route.cost===null)report.errors.push('西口至东口已断联')
 for(let u of a.edits){
  let t=town.lots.find(t=>t.id===u.id)
  if(!t||u.target!==address(t))report.conflicts.push({id:u.id,reason:t?'边界改变':'地块被合并或删除',before:u.target,now:t?address(t):null})
 }
 for(let t of town.lots){
  let id=t.id,entry=old.get(id),u=a.edits.find(e=>e.id===id&&e.target===address(t)),look=u?u.look:0
  const key=JSON.stringify([revision,t,seed,pitch,eave,lod,look])
  try{
    let h
    if(entry&&entry.key===key){h=entry.h;report.same.push(id)}
    else{
       h=Eave.house(t,{seed,pitch,eave,lod,look})
       report[entry?'changed':'new'].push(id)
    }
    cache.set(id,{key,h});plans.push(h)
  }catch(e){report.errors.push(id+' '+e.message)}
 }
 for(let id of old.keys())if(!town.lots.some(t=>t.id===id))report.removed.push(id)
 return {input:a,town,cache,plans,report,ready:!report.errors.length&&!report.conflicts.length}
}
function bake(r){
 if(!r.ready)throw Error('请先解决冲突与错误')
 return {schema:'quay-facade/1',town:r.town,palette:Eave.palette,plans:r.plans}
}
function mesh(r){
 let out=bake(r)
 return {schema:'quaymesh/1',houses:out.plans.map(h=>{
   let xyz=[],tri=[],rgb=[]
   for(let part of h.parts){
     const {mat,v,f}=Eave.mesh(part),hex=parseInt(Eave.palette[mat].slice(1),16)
     for(let face of f){
       let s=rgb.length
       for(let i of face){
         let [x,y,z]=v[i]
         xyz.push(...[x-h.x0,y,z-h.z0].map(f=>Math.round(f*100000)/100000));rgb.push(hex)
       }
       for(let j=1;j+1<face.length;j++)tri.push(s,s+j,s+j+1)
     }
   }
   return {id:h.id,ox:h.x0-98,oz:h.z0-64,xyz,tri,rgb}
 })}
}
return {parse,zero,paint,cook,bake,address,mesh}
})()
if(typeof module==='object')module.exports={Stage,Delta,Eave}
