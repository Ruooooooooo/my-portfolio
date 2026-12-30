<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>照归　·　云头镜</title><style>
:root{color-scheme:dark;--wash:#0e2127;--gold:#ffe1a2;--cream:#fff4d3;--red:#f99662;--soft:#abbdb5;--edge:#4b605f;--ser:STSong,SimSun,serif;--ink:KaiTi,STKaiti,SimSun,serif}
*{box-sizing:border-box}body{margin:0 auto;color:var(--cream);background:var(--wash);font:16px/1.7 'Microsoft YaHei',sans-serif}
[hidden]{display:none!important}button,summary,label,input{cursor:pointer}button{background:transparent;color:inherit;min-height:40px;padding:0;border:0;border-radius:0;font:inherit}button:focus-visible,summary:focus-visible,label:focus-within{outline:2px solid var(--gold);outline-offset:3px}
button:disabled{color:#8ba29f;cursor:auto}button:hover:not(:disabled),summary:hover{color:var(--gold);text-decoration:underline;text-underline-offset:6px}
h1,h2,p{margin:0}#app{width:min(95vw,1736px,max(1070px,calc(188vh - 217px)));margin:0 auto;padding-bottom:8px}
header,.name,nav,#control,.controls,.summary,.check,#actions{display:flex;align-items:center;gap:6px clamp(17px,1.83vw,37px)}
header,.summary,#control{justify-content:space-between}header{min-height:66px;color:var(--soft);font-size:15px}
.name{gap:11px;color:var(--gold)}h1{font:600 23px var(--ink);letter-spacing:.08em}.name svg{width:46px}
#where{font:16px var(--ser);color:var(--cream)}#where:not(:empty){border-left:1px solid var(--edge);padding:0 0 0 20px;margin-left:7px}
#picture{position:relative;isolation:isolate}
canvas{display:block;width:100%;height:auto;aspect-ratio:16 / 8.3;background:#12303a}
#targets,#card,#closing{position:absolute;inset:0;pointer-events:none}
#targets button{position:absolute;border:0;transform:translate(-50%,-50%);min-height:0;border-radius:50%;outline:0;pointer-events:auto;touch-action:manipulation}
#targets button:focus-visible,#targets button.spot{background:radial-gradient(closest-side,#fff0,#fff0 70%,#ffe49055)}
#targets button:focus-visible:after,#targets button.spot:after,#targets button.pair:after,#targets button:hover:after{
 content:'';position:absolute;inset:-4%;border-radius:50%;border:2px solid var(--cream);box-shadow:0 0 1px 1px #0f2928,0 0 0 4px #0f292863;outline:1px solid #0c2632;outline-offset:-3px
}
#targets button.pair:after,#targets button:hover:after{border-width:1.5px;border-color:#eca561}
#targets button.spot:after{border-color:#ffdb7b;border-width:3px}
#targets button.spot:before{position:absolute;left:calc(50% - 7px);top:-26px;content:'◆';color:var(--gold);text-shadow:1px 1px 4px #092934}
#card{display:flex;justify-content:flex-end;align-items:center;background:linear-gradient(to left,rgba(6,19,24,.91),rgba(12,21,27,.38) 29%,transparent 50%)}
#card>div{width:34%;pointer-events:auto;padding-bottom:1%}#card h2{color:var(--gold);font:600 clamp(75px,8.7vw,155px)/1.35 var(--ink);display:flex;align-items:center;text-shadow:0 3px 12px #20120e}
#card small{font:500 clamp(17px,1.63vw,28px)/1.07 var(--ink);border:1px solid #ffc483;padding:.16em .11em;outline:3px solid #a33821;writing-mode:vertical-rl;letter-spacing:.1em;transform:rotate(-4deg);color:#ffe1b5;background:#a33821;text-shadow:none;margin-left:.66em}
#subtitle{font:clamp(19px,1.62vw,31px)/1.65 var(--ser);color:#f9eaca;letter-spacing:.075em;max-width:95%;margin-top:clamp(15px,3vw,60px)}
#actions{flex-wrap:wrap;font:600 clamp(21px,1.74vw,32px)/1.56 var(--ink);color:var(--gold);margin-top:2.2vw}
#actions button{border-bottom:1px solid #dec68e}#keep{font:16px 'Microsoft YaHei',sans-serif;color:#e2d4b1}
#card.end{justify-content:flex-start;background:linear-gradient(to right,#081e29e6,transparent 55%)}
#card.end>div{width:46%;padding-left:6%}#card.end h2{font-size:clamp(42px,4.68vw,89px)}#card.end #subtitle{margin-top:16px;font-size:clamp(18px,1.36vw,27px)}
#control{margin-top:13px;gap:20px}#line{font:500 clamp(18px,1.42vw,27px)/1.63 var(--ser);color:var(--gold)}#detail{font-size:14px;color:var(--soft)}
.controls{flex-shrink:0;flex-wrap:wrap;font-size:16px}
#go{font:600 22px var(--ink);color:var(--gold)}
#skip{position:absolute;bottom:3%;right:3%;padding:2px 14px;background:#102529bc;font-size:15px}#closing{background:var(--wash)}
dialog{color:var(--cream);background:#122931;width:min(92vw,585px);padding:22px 34px;border:none}
dialog::backdrop{background:#07171bd6}.summary{border-bottom:1px solid #4b605f;padding-bottom:10px}dialog h2{font:600 28px var(--ink);color:var(--gold)}#journal{margin:17px 0;font:19px/1.92 var(--ser)}#journal p{display:flex;justify-content:space-between;gap:10px}
dialog nav,summary,#home{color:var(--gold)}.check{padding:16px 0;margin:11px 0 0;border-top:1px solid var(--edge);font-size:15px;flex-wrap:wrap}input{accent-color:#ba6033}
details p,#tech{color:var(--soft);font-size:14px;margin:10px 0}#tech{overflow-wrap:anywhere}
#alert:not(:empty){margin-top:10px;font-size:14px;color:var(--gold);overflow-wrap:anywhere}
@media(max-width:900px){#app{width:95vw}header{min-height:56px;font-size:14px}#where{font-size:15px}#where:not(:empty){padding-left:11px;margin:0}.name{gap:5px}h1{font-size:20px}.name svg{width:34px}#card>div{width:37%}#card h2{font-size:76px}canvas{aspect-ratio:16/9.5}#control{gap:10px;flex-wrap:wrap}#subtitle{font-size:19px;letter-spacing:0}#actions{margin-top:15px}.controls{font-size:15px}#go{font-size:19px}}
@media(max-width:690px) and (min-height:500px),(max-width:535px){
 #app{width:100%}header,#control,#alert{padding:0 4vw}header{gap:3px 12px;min-height:53px;font-size:13px}#where{font-size:14px}nav{gap:13px}.name svg{width:28px}.name h1{font-size:19px}canvas{aspect-ratio:1.31}
 #card,#card.end{position:relative;display:block;background:none;text-align:center;padding:5vh 0 2vh}
 #card>div,#card.end>div{width:100%;padding:0}#card h2,#card.end h2{font-size:60px;justify-content:center}#card.end h2{font-size:36px}#subtitle,#card.end #subtitle{font-size:18px;margin:8px auto 24px;max-width:89%}#actions{justify-content:center;font-size:21px}#targets{height:auto;aspect-ratio:1.31;bottom:auto}#control{display:block;margin-top:22px}#detail{display:block;margin-top:6px}#line{font-size:19px}.controls{margin-top:16px;justify-content:space-between;font-size:16px;gap:13px}#go{font-size:19px}#skip{font-size:13px;min-height:34px}dialog{padding:14px 21px}#journal{font-size:17px}#journal p{flex-wrap:wrap;gap:1px}
}
@media(max-width:374px){.name svg{width:22px}nav{gap:10px}#where:not(:empty){font-size:13px;padding-left:6px}.name h1{font-size:17px}.controls{gap:10px;font-size:14px}#go{font-size:17px}}
@media(max-height:525px) and (min-width:536px){#app{width:min(96vw,calc(209vh - 188px))}canvas{aspect-ratio:2.13}header{min-height:34px}#card h2{font-size:52px}#card.end h2{font-size:33px}#control{flex-wrap:nowrap;margin:4px 0}#detail{display:none}#line{font-size:16px}#actions{font-size:18px;margin-top:8px}#subtitle,#card.end #subtitle{font-size:16px}button{min-height:32px}.controls{gap:11px}}

@media(min-width:691px) and (min-height:526px){#app{min-height:96svh;display:flex;flex-direction:column;justify-content:center}canvas{aspect-ratio:auto;height:clamp(min(48vw,600px),calc(100svh - 155px),min(63vw,1035px))}#card>div{padding-top:1%}#card h2{font-size:clamp(68px,8.25vw,148px)}#card.end h2{font-size:clamp(39px,4.09vw,74px)}}
@media(max-width:690px) and (min-height:526px){#app{padding-top:clamp(1px,calc(15svh - 97px),44px)}#control{padding-top:5px}#control .controls{padding-top:13px;border-top:1px solid var(--edge)}}
@media (any-pointer:coarse){#targets button:hover:not(.spot):not(.pair):after{content:none}}

</style></head><body>
<div id="app">
<header>
 <div class="name"><svg viewBox="0 0 58 34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M1 25L17 6L27 19L36 9L46 25ZM17 6L19 25M17 6L6 12L7 18M27 19L36 25M36 9L51 13L42 16M39 19L50 22L46 25M6 29H41M19 32H35"/><circle cx="47" cy="6" r="4" fill="#ec884e" stroke="none"/></svg><h1 id="title">照归</h1><span id="where"></span></div>
 <nav><button id="sound">听水</button><button id="plan">看简图</button><button id="gear">航记</button></nav>
</header>
<main>
<section id="picture" aria-label="三湾灯船">
 <canvas id="lake" width="1280" height="720" aria-hidden="true"></canvas>
 <canvas id="map" width="1280" height="720" aria-hidden="true" hidden></canvas>
 <div id="targets" role="group" aria-label="可拨动的镜子"></div>
 <div id="card"><div>
    <h2><span id="headline">照归</span><small id="chop">三湾</small></h2>
    <p id="subtitle">借一盏灯，护一程船。</p>
    <div id="actions"><button id="start">解缆　→</button><button id="keep" hidden>存下航记</button></div>
 </div></div>
 <div id="closing" hidden></div>
 <button id="skip" hidden>略过　›</button>
</section>
<section id="control" hidden>
  <div id="status"><p id="line" aria-live="polite"></p><small id="detail"></small></div>
  <div class="controls"><button id="undo">退一步</button><button id="again">重摆</button><button id="hint">指路</button><button id="go" hidden>行船　→</button></div>
</section>
</main>
<p id="alert" role="status"></p>
</div>
<dialog id="notebook"><div class="summary"><h2>航记</h2><button id="close">合上　×</button></div>
<div id="journal"></div>
<nav><button id="save">存航记</button><button id="read">读航记</button><button id="shot">留一幅画</button><input id="file" type="file" accept=".json" hidden></nav>
<div class="check"><label><input type="checkbox" id="pause">静帧游玩</label><label><input type="checkbox" id="cheap">降低分辨率</label><label><input type="checkbox" id="short" checked>单键快捷操作</label></div>
<details><summary>怎么玩</summary>
<p>点镜子转四分之一圈，让船灯照进岸边的塔里。铜杆两头同转，镜子两面都能反光。光经过红羽镜再进塔，会多一只纸鹭。点「指路」看眼下最快的一步，已点亮后可以请它找红羽。</p>
<p>Tab 选镜，方向键换镜，空格或回车拨动，Z 退一步，H 指路，M 切换画面。简图里从左往右看。这里只在本页记住步骤，关页前可存下航记。</p></details>
<div id="tech"></div><button id="home">从第一湾再走</button></dialog>
<script>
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
if(typeof module!=='undefined')module.exports=MirrorWorks
const DeliveredMirror=MirrorWorks.read(__MIRA_ASSET__)
const ReturnLight=(()=>{
 const name='照归',dx=[1,0,-1,0],dz=[0,1,0,-1],wind=['东','南','西','北'],ok=(v,m)=>{if(!v)throw Error(m)},bit=(s,i)=>s>>i&1,flip=(c,s,k)=>s^c.gears[k]
 function cast(c,s){
   let x=-1,z=c.from,d=0,pts=[[x,z]],hits=[],mask=0,seal=false,exit,passed=new Set()
   for(let i=0;i<256;i++){
     x+=dx[d];z+=dz[d]
     if(x<0||z<0||x>=c.w||z>=c.h){
        pts.push([x,z]);exit=wind[d]
        return {pts,hits,mask,exit,reach:x===c.w&&z===c.to,seal}
     }
     let u=(z*c.w+x)*4+d
     ok(!passed.has(u),'回到原格且入射方向相同');passed.add(u)
     let j=c.nodes.findIndex(p=>p[0]===x&&p[1]===z)
     if(j<0)continue
     d=(bit(s,j)?1:3)^d
     hits.push(j);pts.push([x,z]);mask|=1<<j
     if(c.seals.includes(j))seal=true
   }
   throw Error('光路异常')
 }
 function table(c,start=c.state){
    const q=[{s:start,path:[]}],seen=new Set([start])
    let best=null,plus=null,count=0,bonus=0
    for(let {s,path} of q){
       let r=cast(c,s)
       if(r.reach){
         count++
         if(!best)best={s,path,r}
         if(r.seal){bonus++;if(!plus)plus={s,path,r}}
       }
       for(let [k,m] of c.gears.entries()){
          let n=s^m
          if(!seen.has(n)){seen.add(n);q.push({s:n,path:path.concat(k)})}
       }
    }
    return {count,bonus,best,plus,total:q.length}
 }
 const group=(c,j)=>c.gears.findIndex(g=>bit(g,j))
 const state=(c,path)=>path.reduce((s,k)=>{ok(Number.isInteger(k)&&k>=0&&k<c.gears.length,'镜号无效');return flip(c,s,k)},c.state)
 const world=(c,x,z)=>[(x-(c.w-1)*.5)*c.step,0,(z-(c.h-1)*.5)*c.step]
 const point=(c,j)=>world(c,...c.nodes[j])
 const pivot=(c,k)=>c.nodes.flatMap((p,i)=>bit(c.gears[k],i)?[i]:[])
 const blank=()=>({v:'heron-crossing/1',pages:[[]]})
 function read(v){
    exactFields(v,'v pages','航记')
    ok(v.v==='heron-crossing/1'&&Array.isArray(v.pages)&&v.pages.length>0&&v.pages.length<=bays.length,'航记版本或页数错误')
    for(let [i,path] of v.pages.entries()){
       ok(Array.isArray(path)&&path.length<=512,'每段最多存 512 次拨镜')
       let c=bays[i],s=state(c,path)
       ok(i===v.pages.length-1||cast(c,s).reach,'前一段尚未点亮')
    }
    return {v:v.v,pages:v.pages.map(path=>path.slice())}
 }
 function summary(v){
    let p=read(v).pages
    const rows=p.map((path,i)=>{let c=bays[i],s=state(c,path),r=cast(c,s);return {c,s,r,steps:path.length,bonus:r.reach&&r.seal}})
    return {...rows.at(-1),rows,score:rows.filter(a=>a.bonus).length,total:rows.reduce((s,a)=>s+a.steps,0),index:p.length-1}
 }
 function act(v,k){
   let q=read(v),b=summary(q),p=q.pages.at(-1)
   if(k==='undo')p.pop()
   else if(k==='reset')p.length=0
   else if(k==='next'){
     ok(b.r.reach&&q.pages.length<bays.length,'前方不通')
     q.pages.push([])
   }else p.push(k)
   return read(q)
 }
 const bays=[{"name":"苇口","w":3,"h":3,"step":2.4,"from":1,"to":0,"nodes":[[1,1],[1,0]],"state":1,"gears":[1,2],"seals":[1]},{"name":"双汊","w":3,"h":3,"step":2.4,"from":1,"to":1,"nodes":[[0,1],[0,0],[2,0],[2,1],[0,2],[2,2]],"state":34,"gears":[1,6,8,16,32],"seals":[5]},{"name":"回澜","w":5,"h":3,"step":2.4,"from":1,"to":0,"nodes":[[0,1],[0,0],[2,0],[2,1],[0,2],[2,2],[3,1],[3,2],[4,2],[4,0]],"state":808,"gears":[1,2,4,8,16,160,64,768],"seals":[4]}]
 return {name,cast,bit,flip,table,wind,ok,group,state,world,point,pivot,blank,read,summary,act,bays}
})()
if(typeof module!=='undefined')module.exports=ReturnLight
const Kite=(()=>{
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k)
 const dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t))
 const up=[0,1,0],tau=Math.PI*2
 const boards=['#916039','#996842','#805233','#946743','#825737','#a07046']
 const wood='#703f29',umber='#452a20',indigo='#284051',tile='#374653',brick='#956041',cream='#e6d5a9',linen='#ead4a7',lacquer='#be4526',stone='#978876',rope='#c89a5e',moss='#6b7949'
 const tint=['#607a82','#b68648','#cc6443','#279080','#434952','#953b26','#8da69d','#bbd582']
 const X=[1,0,0],Z=[0,0,1],sin=Math.sin,cos=Math.cos
 function make(opts={}){
  const state={}
  let seed=973
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  let items=[],bounds=[],item
  function group(name,layer){item={name,layer,faces:[]};items.push(item)}
  function tri(a,b,c,color,flag=0,dir){
   let n=cross(sub(b,a),sub(c,a))
   if(Math.hypot(...n)<1e-7)return
   if(dir&&dot(n,dir)<0){let tmp=b;b=c;c=tmp}
   item.faces.push([...a,...b,...c,color,flag])
  }
  function quad(a,b,c,d,color,flag=0,dir){tri(a,b,c,color,flag,dir);tri(a,c,d,color,flag,dir)}
  function prism(p,U,V,W,col,flag=0){
   let v=[]
   for(let i=0;i<8;i++)v.push(add(p,add(mul(U,i&1?1:-1),add(mul(V,i&2?1:-1),mul(W,i&4?1:-1)))))
   for(let [a,b,c,d] of [[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4],[0,2,3,1],[4,5,7,6]]){
    quad(v[a],v[b],v[c],v[d],col,flag,sub(v[a],p))
   }
  }
  function box(x,y,z,w,h,d,col,flag=0,ang=0){
   let c=Math.cos(ang),s=Math.sin(ang)
   prism([x,y,z],[c*w*.5,0,s*w*.5],[0,h*.5,0],[-s*d*.5,0,c*d*.5],col,flag)
  }
  function beam(a,b,w,h,col,flag=0){
   let axis=norm(sub(b,a)),v=norm(cross(Math.abs(axis[1])<.95?up:[1,0,0],axis)),y=cross(axis,v)
   prism(mix(a,b,.5),mul(v,w/2),mul(y,h/2),mul(sub(b,a),.5),col,flag)
  }
  function cyl(a,b,r,col,N=8,flag=0,rt=r){
   let k=norm(sub(b,a)),i=norm(cross(Math.abs(k[1])<.9?up:[1,0,0],k)),j=cross(k,i)
   function point(t){return add(mul(i,Math.cos(t)),mul(j,Math.sin(t)))}
   for(let l=0;l<N;l++){
    let u=point(l*tau/N),v=point((l+1)*tau/N),A=add(a,mul(u,r)),B=add(a,mul(v,r)),C=add(b,mul(v,rt)),D=add(b,mul(u,rt))
    quad(A,B,C,D,col,flag,u);tri(A,B,a,col,flag,mul(k,-1));tri(C,D,b,col,flag,k)
   }
  }
  function post(x,z,lo,hi,r,col=wood,n=8){cyl([x,lo,z],[x,hi,z],r,col,n)}
  function ring(x,y,z,r,w,col,n=16,axis=0){
   let fn=t=>{let a=Math.cos(t)*r,b=Math.sin(t)*r;return axis===0?[x,y+a,z+b]:axis===1?[x+a,y,z+b]:[x+a,y+b,z]}
   for(let i=0;i<n;i++)beam(fn(i*tau/n),fn((i+1)*tau/n),w,w,col)
  }

  function oval(p,size,col,flag=0,N=16,J=8){
   const point=(a,b)=>add(p,[size[0]*cos(a)*cos(b),size[1]*sin(b),size[2]*sin(a)*cos(b)])
   for(let i=0;i<N;i++)for(let j=0;j<J;j++){
    let u=tau*i/N,v=tau*(i+1)/N,y=tau*(j/J-.5)*.5,z=tau*((j+1)/J-.5)*.5
    quad(point(u,y),point(u,z),point(v,z),point(v,y),col,flag,sub(point((u+v)/2,(y+z)/2),p))
   }
  }
  const gold='#d29543',pale='#ffdf91',coal='#191f2a',blood='#a9331c',smoke='#34425a',blue='#247984',rice='#ffe4bb',dark='#172836',red='#dc5531',ivory='#ffefcc',flame='#ffad4d'
  function rod(a,b,r,c,n=10,t=r,flag=0){cyl(a,b,r,c,n,flag,t)}
  function bolt(p,side,r=.06){
   let a=add(p,[0,0,side*.032]),b=add(a,[0,0,side*.026])
   rod(p,a,r,coal,12);rod(a,b,r*.76,gold,10,r*.66);rod(b,add(b,[0,0,.008*side]),r*.32,coal,8)
  }
  // 拟生木偶。各段有自己的枢轴，颈杆以单位长度建模，在运行时放到铰点之间。
  function bird(id,jacket,cap,trim){
   group(id+'Foot')
   for(let f of [-1,1]){
    let x=f*.116,z=f*.106
    oval([x-.01,.038,z],[.125,.049,.067],coal,0,10,4)
    for(let j=-1;j<=1;j++)rod([x,.031,z],[x+.172,.028,z+.065*j],.028,gold,7,.012)
    let a=[x,.065,z],b=[x-.062,.266,z],c=[.07*f,.533,z]
    rod(a,b,.031,coal);rod(b,c,.042,jacket);rod(add(b,[0,-.035,0]),add(b,[0,.035,0]),.052,gold)
    bolt(b,f,.044)
   }
   group(id+'Chest')
   // 前方沿局部 +X，脚与躯干在髋轴处相连。
   oval([-.04,.045,0],[.39,.361,.245],jacket,0,18,10)
   oval([.097,.035,0],[.305,.286,.22],ivory)
   for(let i=-1;i<=1;i++){
    let p=[-.18,.08,i*.055]
    rod(p,[-.646+.12*Math.abs(i),.155+Math.abs(i)*.07,i*.126],.123,trim,8,.024)
   }
   for(let i=0;i<4;i++)rod([.107,.26+i*.02,0],[.142,.35+i*.017,0],.183-i*.008,i%2?jacket:trim,14,.17-i*.01)
   for(let f of [-1,1]){
    bolt([0,0,.238*f],f,.083)
    rod([-.028,.27,f*.115],[-.47,.12,f*.23],.054,cap,6,.023)
    rod([-.47,.12,f*.23],[-.601,.170,f*.20],.023,cap,6,.006)
   }
   for(let j=0;j<2;j++){
    group(id+'Neck'+j)
    rod([0,0,0],[1,0,0],.059,coal)
    for(let i=0;i<3;i++)rod([.1+.27*i,0,0],[.32+.27*i,0,0],.071,j===1?rice:trim,12,.08)
    for(let x of [.065,.91])rod([x,0,0],[x+.04,0,0],.083,gold)
   }
   group(id+'Pivot')
   oval([0,0,0],[.115,.119,.108],cap,0,12,7)
   for(let f of [-1,1])bolt([0,0,.081*f],f,.086)
   for(let f of [-1,1]){
    group(id+'Wing'+f)
    oval([-.1,-.06,0],[.25,.19,.083],trim,0,12,6)
    for(let k=0;k<5;k++){
     let a=[-.045,-k*.039,f*.018],b=[-.56-.028*k,.109-k*.098,f*.047]
     rod(a,b,.104-k*.008,k%2?jacket:trim,8,.019)
     rod(mix(a,b,.77),mix(a,b,.83),.045,k===2?pale:gold,8,.043)
    }
    rod([.021,.056,f*.067],[-.31,-.08,f*.114],.025,gold,7,.012)
    bolt([0,0,.076*f],f,.096)
    group(id+'Plumes'+f)
    for(let d=-3;d<=3;d++){
     let p=[-.06,.047*d,-.066*f],q=[-.72+.038*d*d,.11*d,-.092*f]
     rod(p,q,.091,d%2?jacket:trim,8,.011)
     rod(mix(p,q,.78),mix(p,q,.836),.042,d===0?pale:gold,8,.033)
    }
    bolt([0,0,.01*f],f,.056)
   }
   group(id+'Head')
   oval([-.021,.026,0],[.239,.227,.189],ivory,0,20,11)
   oval([-.034,.154,0],[.204,.127,.184],cap,0,16,7)
   rod([-.082,.21,0],[-.37,.30,0],.068,trim,8,.013)
   rod([-.058,.228,-.012],[-.305,.357,-.011],.05,cap,8,.009)
   rod([-.14,.235,.012],[-.4,.318,.012],.013,gold,7,.009)
   for(let f of [-1,1]){
    // 雕漆面具与眼睑
    oval([.034,.042,.156*f],[.163,.121,.059],trim,0,16,8)
    oval([.077,.052,.19*f],[.099,.101,.04],coal,0,16,8)
    ring(.075,.049,.219*f,.078,.012,gold,20,2)
    for(let j=0;j<3;j++)rod([-.164+j*.036,-.017,.153*f],[-.20+.038*j,-.09,.155*f],.011,cap,6,.005)
   }
   rod([.078,-.053,0],[.61,.001,0],.096,gold,8,.009)
   rod([.095,-.006,0],[.613,.012,0],.073,coal,8,.004)
   rod([.118,.008,0],[.596,.016,0],.065,trim,8,.005)
   rod([.116,.058,0],[.61,.015,0],.012,pale,6,.004)
   group(id+'Eyes')
   for(let f of [-1,1]){
    oval([0,0,.23*f],[.069,.072,.012],pale,3,16,7)
    oval([.025,0,.243*f],[.039,.058,.013],coal,0,14,6)
    oval([.041,.028,.255*f],[.014,.018,.009],ivory,3,9,5)
   }
  }
  bird('Keeper',red,blood,'#722631')
  bird('Pilot','#247d85',blue,'#123f58')
  // 横提梁与悬灯分开。左右喙分别扣在横梁的两端。
  group('Grip')
  rod([-.17,0,0],[.17,0,0],.018,gold,10)
  for(let f of [-1,1])ring(.132*f,0,0,.041,.013,pale,12,0)
  group('Lamp')
  ring(0,-.082,0,.079,.012,gold,16,2)
  rod([0,-.18,0],[0,-.12,0],.041,coal)
  rod([0,-.255,0],[0,-.16,0],.214,blood,12,.043)
  rod([0,-.257,0],[0,-.238,0],.222,gold,12,.183)
  oval([0,-.426,0],[.174,.222,.174],flame,1,12,9)
  for(let i=0;i<12;i++){
   let a=tau*i/12,e=[cos(a),0,sin(a)],point=(r,y)=>add(mul(e,r),[0,y,0])
   for(let j=0;j<4;j++){
    let p=k=>point(.182-.012*(k-2)**2,-.426+.091*(k-2))
    rod(p(j),p(j+1),.007,j===3?gold:blood,5)
   }
  }
  for(let v of [-.63,-.606,-.255])rod([0,v,0],[0,v+.024,0],.152,v===-.606?gold:coal,12)
  rod([0,-.7,0],[0,-.627,0],.108,blood,12,.07)
  rod([0,-.72,0],[0,-.69,0],.118,gold,12)
  group('Skiff')
  // 局部 y=0 为甲板，水线约在 -0.27
  for(let j=-5;j<=6;j++){
   let x=j*.182+.07,z=.66-.165*(Math.abs(j)/6)**3
   box(x,-.025,0,.177,.05,2*z,boards[(j+6)%5])
  }
  for(let f of [-1,1])for(let j=-6;j<7;j++){
   function p(j,h){let q=(j-.5)/6.5,u=Math.abs(q)**3;return [j*.204+.08,h+.14*u,f*(.736-.337*u+h*.53)]}
   for(let i=0;i<3;i++){
    let y=-.45+i*.18
    quad(p(j,y),p(j+1,y),p(j+1,y+.18),p(j,y+.18),i===2?blue:i===1?dark:wood,0,[0,0,f])
   }
   beam(p(j,.09),p(j+1,.09),.073,.075,wood)
   beam(p(j,.04),p(j+1,.04),.016,.014,pale)
   if(j%3===0)beam(p(j,-.18),p(j,.1),.05,.06,gold)
  }
  for(let j of [-6,7])box(j*.204+.08,-.067,0,.06,.619,.87,wood)
  for(let j of [-.865,.89])box(j,.047,0,.16,.08,1.36,'#b2703b')
  box(.87,.18,-.175,.43,.36,.54,umber);box(.87,.38,-.175,.49,.079,.58,wood)
  for(let i of [-1,1])box(.87+.128*i,.21,-.175,.035,.44,.59,gold)
  rod([-.76,.103,.35],[.91,.17,.48],.033,'#edae66')
  // 十字榫的旧栈桥
  group('Dock')
  for(let j=0;j<29;j++){
   let x=-.327-j*.218
   box(x,-.052,0,.21,.109,2.46+.07*rand(),boards[j%6])
   for(let z of [-.94,.97])rod([x,.002,z],[x,.009,z],.018,coal,6)
   for(let k=0;k<3;k++)box(x+.118*rand()-.06,.004,rand()*1.46-.73,.006,.005,.13+.21*rand(),'#713e2c')
  }
  for(let f of [-1,1])for(let i=0;i<5;i++){
   let x=-.51-i*1.33,z=f*1.07,y=i===0?.145:.514
   rod([x,-2,z],[x,y,z],.109,umber)
   for(let j=0;j<3;j++)rod([x,y-.084+j*.024,z],[x,y-.065+j*.024,z],.119,j===1?gold:rope,10)
   if(i>=2)for(let j=0;j<6;j++){let t=k=>[x+1.33*k/6,y-.135-.222*sin(Math.PI*k/6),z];rod(t(j),t(j+1),.026,rope,6)}
  }
  for(let z of [-.98,.98])box(-3.39,-.185,z,6.31,.18,.21,umber)
  rod([-.62,0,.06],[-.62,.36,.06],.15,blood,12,.182)
  for(let j of [.036,.31,.35])rod([-.62,j,.06],[-.62,j+.03,.06],.184,gold,12)
  rod([-.62,.38,.06],[-.62,.4,.06],.219,dark,12)


  group('Shore')
  function pagoda(x,y,z,s,h){
   let c=[brick,wood,blood,'#61504d'][Math.floor(rand()*4)]
   box(x,y+.18*s,z,1.85*s,.43*s,1.69*s,umber)
   for(let j=0;j<h;j++){
    let u=1.45*(1-j*.13)*s,v=y+(.93+1.17*j)*s
    box(x,v,z,u,s,u,c);box(x,v-.47*s,z,u*1.14,.13*s,u*1.14,smoke)
    for(let side of [-1,1])for(let i=-1;i<2;i++){
     box(x+i*u*.27,v+.08*s,z+side*(u*.5+.003),.16*u,.36*s,.028,rand()>.27?pale:dark,3)
     box(x+side*(u*.5+.002),v+.08*s,z+i*u*.27,.021,.33*s,.14*u,rand()>.25?gold:dark,3)
    }
    let a=u*.74,b=v+.5*s
    let c0=(i,j,f=1)=>[x+i*a*f,b+Math.abs(i*j)*s*.14+(1-f)*s*.59,z+j*a*f]
    for(let k of [-1,1])for(let l of [-1,1]){
     for(let t of [0,1]){
      let A=c0(k,l),B=c0(t?k:0,t?0:l)
      quad(A,B,c0(t?k:0,t?0:l,.24),c0(k,l,.24),tile,0,up)
      beam(A,B,.071*s,.055*s,umber)
     }
     rod(c0(k,l),[x+k*a*1.15,b+s*.34,z+l*a*1.15],.041*s,tile,6,.015*s)
    }
   }
   rod([x,y+h*1.17*s,z],[x,y+(h*1.17+.96)*s,z],.079*s,gold,6,.006)
  }
  for(let f of [-1,1]){
   for(let j=-9;j<=9;j++){
    let x=j*2.8+1.77*rand(),z=f*(13.5+2.2*rand()),s=.56+.67*rand()
    if(f<0&&x>-.75&&x<9)continue
    box(x,-.64,z,4,.97,4,smoke)
    pagoda(x,-.22,z,s,j%7===4?3:1+Math.floor(rand()*2))
    for(let k=0;k<3;k++){
     let u=x+1.18*s,v=z+rand()*.7;let y=.12+k*.45
     rod([u,y,v],[u,y+1.45*s,v],(.81-.13*k)*s,'#295053',6,.01)
    }
   }
   for(let i=0;i<15;i++){
    let x=-35+i*5+2*rand(),z=(25+7*rand())*f
    let h=2.25+rand()*3.56
    rod([x,-1.5,z],[x+3*rand(),h,z+.5],4+rand()*5,'#355469',7,.3+rand()*2)
   }
   for(let j=0;j<3;j++){
    let x=3.92+j*1.53,z=f*(6.2+j*1.57)
    rod([x,-.45,z],[x,.95+j*.27,z],.042,wood)
    for(let i=0;i<3;i++)rod([x,.81+j*.27+.037*i,z],[x,.845+j*.27+.037*i,z],.052,gold)
   }
  }
  pagoda(-6.88,-.24,-3.08,.975,3)
  for(let j=0;j<3;j++){
   let x=-3.68-j*.79,z=-.7+j*.15
   box(x,.237,z,.59,.474,.71,wood);box(x,.48,z,.62,.052,.722,boards[1])
   for(let f of [-1,1])box(x+.18*f,.236,z,.048,.56,.742,gold)
  }
  for(let j=0;j<12;j++){
   let x=-6+j*1.28,y=3.23+.98*((j-6)/6)**2,z=-7.42
   if(j!==11)rod([x,y,z],[x+1.28,3.23+.98*((j-5)/6)**2,z],.016,umber,5)
   if(j===0||j===11)rod([x,-.4,z],[x,y+.27,z],.08,wood,8)
   else if(j%3===0){
    rod([x,y,z],[x,y-.217,z],.017,coal,6)
    oval([x,y-.31,z],[.112,.165,.102],flame,3,8,4)
    box(x,y-.455,z,.087,.045,.087,blood)
   }else{
    let f=i=>[x+i*.36,y-.02,z]
    tri(f(-1),f(1),[x,y-.51,z+.163],j%2?blue:red,0,Z)
   }
  }
  group('Water')
  for(let i=-8;i<9;i++)for(let j=-7;j<8;j++){
   let p=(u,v)=>[4*(i+u),-.37,4*(j+v)]
   quad(p(0,0),p(0,1),p(1,1),p(1,0),blue,2,up)
  }
  return {items}
 }


 const capv=t=>Math.min(1,Math.max(t,0))
 const ease=(t,a,b)=>{let u=capv((t-a)/(b-a));return u*u*(3-2*u)}
 const remap=(v,list)=>{let q=list[0];for(let a of list.slice(1)){if(v<a[0])return q[1]+(a[1]-q[1])*ease(v,q[0],a[0]);q=a}return q[1]}
 const mat=(p=[0,0,0],u=X,v=up,w=Z)=>[...u,0,...v,0,...w,0,...p,1]
 const vec=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[i+4]*p[1]+m[i+8]*p[2])
 const pt=(m,p)=>add(m.slice(12,15),vec(m,p))
 const combine=(m,t)=>mat(pt(m,t.slice(12,15)),vec(m,t.slice(0,3)),vec(m,t.slice(4,7)),vec(m,t.slice(8,11)))
 const base=(p,side=1,s=1,roll=0,yaw=0,tilt=0)=>{
  let v=[side*cos(yaw),0,sin(yaw)],w=cross(v,up)
  let a=add(mul(v,cos(roll)),mul(up,sin(roll))),b=cross(w,a)
  let c=add(mul(b,cos(tilt)),mul(w,sin(tilt)))
  return mat(p,mul(a,s),mul(c,s),mul(cross(a,c),s))
 }
 const span=(p,q,side,s)=>{
  let d=sub(q,p),w=norm(cross(d,Math.abs(norm(d)[0])<.04&&Math.abs(norm(d)[1])<.04?up:[-norm(d)[1],norm(d)[0],0]))
  if(Math.hypot(...w)<.5)w=Z
  return mat(p,d,mul(norm(cross(w,d)),s),mul(w,s))
 }
 function pose(t,o={}){
  const saved=o.saved!==false,R=o.face??1,rock=o.rock??1,moved=o.depart!==false
  let beats={}
  const storm=ease(t,27.7,29.9)*(1-ease(t,35.3,42)),cover=ease(t,34.6,36.4)*(1-ease(t,39.7,42.5))
  const glow=(o.power??1)*Math.max(.03,remap(t,[[0,1],[28.2,1],[29.33,.19],[30,.44],[31.2,.12],[35.3,.08],[37.2,saved?1.18:.03],[39,saved?.94:.03]])*(1+.049*sin(17.73*t)+storm*.26*sin(t*8.5)))
  let glide=moved&&saved?3.47*ease(t,54,62):0
  let heave=rock*(.028*sin(2.36*t)+.018*sin(3.8*t+.92)+storm*.062*sin(4.22*t))
  let heel=rock*(.011*sin(2.78*t+.2)+storm*.048*sin(t*4.22+.54))
  let boat=beats.Skiff=base([1.555+glide+(1-ease(t,0,6.5))*1.25,-.114+heave,0],1,1,heel)
  let pilot=pt(boat,[0,0,0]),keeper=[-1.67,0,0],rest=[-.62,1.12,.06],table=[.133,1.474,.06]
  let hold=add([-.405,1.468,.065],[.04*sin(1.62*t),.04*sin(1.76*t)+storm*.04*sin(8*t),0])
  let grip=mix(rest,hold,ease(t,21.56,24.4))
  if(saved){
   grip=mix(grip,table,ease(t,41,45.7))
   grip=mix(grip,pt(boat,[-.764,1.25,.04]),ease(t,51,53.66))
  }else grip=mix(grip,rest,ease(t,41,46))
  let sway=sin(6.27*t)*.152*(ease(t,21.56,22.65)*(1-ease(t,23,26)))+storm*(.196+.087*sin(t*5.72))*(1-cover*.8)
  if(saved)sway+=sin(t*5.72)*.098*ease(t,51,51.4)*(1-ease(t,52,55))-.13*ease(t,54,55)*(1-ease(t,55,58))+.02*ease(t,54,55)*sin(4*t)
  beats.Grip=mat(grip);beats.Lamp=base(grip,1,1,sway)
  let tips={},eyes={},pivots={},reach={}
  const blink=(ts)=>ts.reduce((lo,f)=>Math.min(lo,Math.min(1,Math.abs(t-f)/.138)),1)
  function puppet(id,origin,side,s){
   let red=side>0,f=red?1:-1,foot=red?mat(origin):combine(boat,base([0,0,0],-1,s))
   beats[id+'Foot']=foot
   let lean=red?remap(t,[[0,.02],[6,-.08],[10,.084],[14,.0],[21,-.21],[23,-.04],[27,.04],[30,.20],[34,-.12],[36,-.29],[40,-.15],[45,-.31],[50,-.24],[54,.075],[59,-.087]]):remap(t,[[0,.07],[6,-.09],[10,.0],[19,-.14],[25,.02],[31,.22],[34,-.22],[41,-.14],[47,-.26],[50,-.27],[53,-.07],[55,.07],[60,-.07]])
   if(!saved)lean*=1-.68*ease(t,41,43)
   let chest=beats[id+'Chest']=combine(foot,base([0,.543,0],1,1,lean+.016*sin(t*2.29)))
   let hinge=pt(chest,[.114,.335,0]),aim=add(grip,[-side*.132,0,0])
   let nod=red?remap(t,[[0,0],[5,.12],[8,-.17],[10,.034],[14,0],[16,-.24],[19,-.11],[22,0],[29,.03],[34,-.1],[39,0],[53,.02],[55,-.16],[56,.11],[58,.02]]):remap(t,[[0,0],[4,.18],[6,-.19],[7,.07],[9,-.20],[12,-.09],[17,.08],[24,-.08],[28,-.13],[30,.16],[33,-.27],[37,-.25],[40,.09],[44,-.04],[51,0],[56,.14],[58,-.084],[60,.11]])
   let mood=R*nod
   let idle=pt(foot,[.81+.035*sin(t*.87),1.65+mood+.04*sin(1.9*t),side*.031])
   let carry=red?ease(t,18.1,21.08)*(1-ease(t,saved?50:46.4,saved?51:49)):saved?ease(t,44.5,47.32):0
   if(!red&&!saved)idle=add(idle,[.126*ease(t,42,47),-.19*ease(t,43,47),0])
   let tip=tips[id]=mix(idle,aim,carry)
   let roll=red?(-.042+.76*mood+.085*sin(t*.85)):(-.075+.83*mood+.067*sin(t*1.33))
   let pitch=roll+(red?-.437:-.403)*carry-.12*storm*R
   let head=base([0,0,0],side,s,pitch,(red?.12:.17)*sin(1.25*t)*(1-carry),.054*R*sin(t*2))
   let center=sub(tip,vec(head,[.61,.002,0]))
   head.splice(12,3,...center);beats[id+'Head']=head
   let lid=blink(red?[1,5.92,11,14.8,15.2,19.25,27.1,30,34.2,37,42.6,46,53,55,58]:[2,4.2,6.5,8.2,10.9,16.9,24.1,29.1,30.8,33.7,37.2,41.5,47,51.5,54,56.7])
   let y=.052-R*storm*.021,dx=.069+R*.016*cos(t*1.26)
   beats[id+'Eyes']=combine(head,mat([dx,y,0],X,[0,Math.max(.035,1-R*(1-lid)-.62*cover*R),0],Z))
   eyes[id]=pt(head,[dx,y,.202*side])
   let anchor=pt(head,[-.114,-.084,0]),D=sub(anchor,hinge),size=Math.hypot(...D)
   let bend=norm(cross(side===1?Z:[0,0,-1],D)),sideLen=(red?.674:.79)*s
   if(bend[0]*side>0)bend=mul(bend,-1)
   let mid=add(mix(hinge,anchor,.5),mul(bend,Math.sqrt(Math.max(.00001,sideLen**2-size*size*.25))))
   pivots[id]=mid;reach[id]=size/(sideLen*2)
   beats[id+'Pivot']=base(mid,side,s)
   beats[id+'Neck0']=span(hinge,mid,side,s)
   beats[id+'Neck1']=span(mid,anchor,side,s)
   for(let k of [-1,1]){
    let raise=(red?cover*(k>0?1:.86):.17*storm)*(o.wing??1)
    let wave=red?ease(t,53,54)*(1-ease(t,57.4,59.3))*(.55+.15*sin(t*5))*R:.12*ease(t,46,49)
    beats[id+'Wing'+k]=combine(chest,base([.019,.178,.206*k],1,1,-.14-raise*2.81-wave*1.8+.05*sin(1.54*t),-k*(.13+.239*raise+wave*.42),.082*k))
    let frame=beats[id+'Wing'+k]
    let outer=combine(frame,base([-.552,-.045,.046*k],1,1,2.66-raise*2.5-wave*1.2,.05*k))
    beats[id+'Plumes'+k]=outer
   }
  }
  puppet('Keeper',keeper,1,1);puppet('Pilot',pilot,-1,.85)
  return {t,saved,grip,light:pt(beats.Lamp,[0,-.426,0]),glow,storm,cover,beats,eyes,tips,reach,pivots,boat:pilot,keeper}
 }


 const shots=[
 ['海埠全景',0,6,'船靠了岸，岸上只有一盏灯。'],
 ['船头近景',6,10,'蓝鹭先看暗水，再朝岸上低头。'],
 ['守渡近景',10,14,'红鹭看向它，视线停住。'],
 ['灯座特写',14,18,'旧灯座还留着一把火。'],
 ['叼起提梁',18,23,'红鹭低头扣住横梁。'],
 ['双人中景',23,28,'灯离座，蓝鹭却不敢靠近。'],
 ['风来',28,33,'一阵风把灯芯压暗。'],
 ['护翼',33,37,'守灯人用翼挡住风。'],
 ['望灯',37,41,'看灯光与蓝鹭的回应。'],
 ['靠近',41,46,'两只喙终于同时伸向灯。'],
 ['交接特写',46,51,'蓝鹭扣牢后，红鹭才放手。'],
 ['收灯',51,55,'灯移进船，旧灯座空了。'],
 ['目送全景',55,60,'船走向画右。留下的人挥翼。'],
 ['越轴看蓝鹭',6,10,'从另一岸看同一只蓝鹭。'],
 ['轴上过渡',0,60,'沿两只鸟的连线看过去。'],
 ['绕轴长镜头',0,60,'持续拍到蓝鹭换边。'],
 ['背面全景',0,60,'从对岸重建空间。'],
 ['客观双人',0,60,'两只鸟与灯座都不切掉。']
 ]
 const order=shots.slice(0,13).map(([name,t,end,caption],i)=>({cam:i,in:t*24,out:end*24,caption}))
 const indexAt=(f,list=order)=>Math.max(0,list.findIndex((q,i)=>q.in<=f&&(q.out>f||i===list.length-1)))
 function camera(id,s,k=.5,o={}){
  const {grip:H,boat:p,eyes:e}=s,b=p[0],y=p[1],blue=add(p,[-.138,1.273,0]),red=[-1.434,1.547,0],lamp=add(H,[0,-.285,0])
  let eye,aim,fov
  const set=(a,b,n)=>{eye=a;aim=b;fov=n}
  switch(id){
   case 0:set([2.16-2.16*k,2.19-.55*k,6.92-.99*k],[.68-.66*k,.98,0],39-2*k);break
   case 1:case 13:set([b-1.07+.27*k,1.44, (id===13?-1:1)*(1.93-.21*k)],add(blue,[-.083,.034+.045*k,0]),38);break
   case 2:set([-.29-.38*k,1.74,2.15-.136*k],add(red,[.01,-.013,0]),36);break
   case 3:set([-1.119+.43*k,.71+.17*k,1.22],[-.62,.745,.065],44);break
   case 4:set([-.244+.14*k,1.474+.125*k,2.36],mix([-.999,1.249,.035],add(lamp,[-.306,.125,0]),.78*k),45-3*k);break
   case 5:set([-.39+.67*k,1.32+.11*k,4.197],[0,1.097,0],37);break
   case 6:set([.144,.8+.35*k,2.23-.153*k],add(lamp,[-.058,.184,0]),44);break
   case 7:set([-.019-.571*k,1.311+.128*k,2.997-.094*k],[-.986,1.374,.12],44);break
   case 8:set([-.387+.75*k,1.289,3.62],[.23,1.306,0],39);break
   case 9:set([1.474-.765*k,1.71,4.595-.754*k],[-.023,1.246,0],38);break
   case 10:set([-.339+.38*k,1.693-.23*k,2.28],add(H,[.006,.016,0]),43);break
   case 11:set([b-1.16+.28*k,1.296,3.05],add(p,[-.39,1.155,0]),45);break
   case 12:set([.65+1.22*k,1.75+.74*k,6.294+1.26*k],[(b-1.67)*.48,.986,0],38);break
   case 14:set([5.56,2.22,0],[0,1.18,0],40);break
   case 15:set([5*sin(Math.PI*k),1.943+1.41*sin(Math.PI*k),5*cos(Math.PI*k)],[0,1.14,0],38);break
   case 16:set([0,1.729,-5.79],[0,.94,0],36);break
   default:set([0,1.704,5.25],[0,1.04,0],37)
  }
  let u=o.dx??0,v=o.dy??0,w=o.zoom??1
  eye=add(eye,[u,v,0]);aim=add(aim,[o.pan||0,o.rise||0,0])
  fov=Math.max(14,Math.min(110,fov*w))
  const forward=norm(sub(aim,eye)),right=norm(cross(forward,up)),high=norm(cross(right,forward)),q=1/Math.tan(fov*Math.PI/360)
  return {id,eye,aim,fov,forward,right,high,q}
 }
 function project(C,p,aspect=16/9){
  let d=sub(p,C.eye),z=dot(d,C.forward)
  return [.5+.5*C.q*dot(d,C.right)/(aspect*z),.5-.5*C.q*dot(d,C.high)/z,z]
 }
 function take(f,list=order,o={}){
  let i=indexAt(f,list),clip=list[i],s=pose(f/24,o),C=camera(o.cam??clip.cam,s,capv((f-clip.in)/(clip.out-clip.in-1)),{...o,...clip.adjust})
  return {s,C,clip,i}
 }
 return {make,pose,capv,base,mat,combine,vec,pt,norm,dot,sub,add,cross,mul,mix,project,shots,order,indexAt,take,camera,remap,ease}
})()
if(typeof module!=='undefined')module.exports=Kite
const BaySet=(()=>{
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k)
 const dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t))
 const up=[0,1,0],tau=Math.PI*2
 const boards=['#916039','#996842','#805233','#946743','#825737','#a07046']
 const wood='#703f29',umber='#452a20',indigo='#284051',tile='#374653',brick='#956041',cream='#e6d5a9',linen='#ead4a7',lacquer='#be4526',stone='#978876',rope='#c89a5e',moss='#6b7949'
 const tint=['#607a82','#b68648','#cc6443','#279080','#434952','#953b26','#8da69d','#bbd582']
 const X=[1,0,0],Z=[0,0,1],sin=Math.sin,cos=Math.cos
 function make(c,scene=0){
  const state={}
  let seed=973
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  let items=[],bounds=[],item
  function group(name,layer){item={name,layer,faces:[]};items.push(item)}
  function tri(a,b,c,color,flag=0,dir){
   let n=cross(sub(b,a),sub(c,a))
   if(Math.hypot(...n)<1e-7)return
   if(dir&&dot(n,dir)<0){let tmp=b;b=c;c=tmp}
   item.faces.push([...a,...b,...c,color,flag])
  }
  function quad(a,b,c,d,color,flag=0,dir){tri(a,b,c,color,flag,dir);tri(a,c,d,color,flag,dir)}
  function prism(p,U,V,W,col,flag=0){
   let v=[]
   for(let i=0;i<8;i++)v.push(add(p,add(mul(U,i&1?1:-1),add(mul(V,i&2?1:-1),mul(W,i&4?1:-1)))))
   for(let [a,b,c,d] of [[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4],[0,2,3,1],[4,5,7,6]]){
    quad(v[a],v[b],v[c],v[d],col,flag,sub(v[a],p))
   }
  }
  function box(x,y,z,w,h,d,col,flag=0,ang=0){
   let c=Math.cos(ang),s=Math.sin(ang)
   prism([x,y,z],[c*w*.5,0,s*w*.5],[0,h*.5,0],[-s*d*.5,0,c*d*.5],col,flag)
  }
  function beam(a,b,w,h,col,flag=0){
   let axis=norm(sub(b,a)),v=norm(cross(Math.abs(axis[1])<.95?up:[1,0,0],axis)),y=cross(axis,v)
   prism(mix(a,b,.5),mul(v,w/2),mul(y,h/2),mul(sub(b,a),.5),col,flag)
  }
  function cyl(a,b,r,col,N=8,flag=0,rt=r){
   let k=norm(sub(b,a)),i=norm(cross(Math.abs(k[1])<.9?up:[1,0,0],k)),j=cross(k,i)
   function point(t){return add(mul(i,Math.cos(t)),mul(j,Math.sin(t)))}
   for(let l=0;l<N;l++){
    let u=point(l*tau/N),v=point((l+1)*tau/N),A=add(a,mul(u,r)),B=add(a,mul(v,r)),C=add(b,mul(v,rt)),D=add(b,mul(u,rt))
    quad(A,B,C,D,col,flag,u);tri(A,B,a,col,flag,mul(k,-1));tri(C,D,b,col,flag,k)
   }
  }
  function post(x,z,lo,hi,r,col=wood,n=8){cyl([x,lo,z],[x,hi,z],r,col,n)}
  function ring(x,y,z,r,w,col,n=16,axis=0){
   let fn=t=>{let a=Math.cos(t)*r,b=Math.sin(t)*r;return axis===0?[x,y+a,z+b]:axis===1?[x+a,y,z+b]:[x+a,y+b,z]}
   for(let i=0;i<n;i++)beam(fn(i*tau/n),fn((i+1)*tau/n),w,w,col)
  }

  function oval(p,size,col,flag=0,N=16,J=8){
   const point=(a,b)=>add(p,[size[0]*cos(a)*cos(b),size[1]*sin(b),size[2]*sin(a)*cos(b)])
   for(let i=0;i<N;i++)for(let j=0;j<J;j++){
    let u=tau*i/N,v=tau*(i+1)/N,y=tau*(j/J-.5)*.5,z=tau*((j+1)/J-.5)*.5
    quad(point(u,y),point(u,z),point(v,z),point(v,y),col,flag,sub(point((u+v)/2,(y+z)/2),p))
   }
  }
  const gold='#d29543',pale='#ffdf91',coal='#191f2a',blood='#a9331c',smoke='#34425a',blue='#247984',rice='#ffe4bb',dark='#172836',red='#dc5531',ivory='#ffefcc',flame='#ffad4d'
  function rod(a,b,r,c,n=10,t=r,flag=0){cyl(a,b,r,c,n,flag,t)}
  function bolt(p,side,r=.06){
   let a=add(p,[0,0,side*.032]),b=add(a,[0,0,side*.026])
   rod(p,a,r,coal,12);rod(a,b,r*.76,gold,10,r*.66);rod(b,add(b,[0,0,.008*side]),r*.32,coal,8)
  }

  const L=ReturnLight,glaze='#376a71',brass='#eab565',reed='#8f984d',black='#102e39',leaf='#39604a'
  const orb=(x,y,z,w,h,col,f=0,n=10,j=5)=>oval([x,y,z],[w,h,w],col,f,n,j)
  const disc=(x,z,y,r,s,col,flag=0,n=16)=>cyl([x,y-s*.5,z],[x,y+s*.5,z],r,col,n,flag,r)
  const pin=(x,z,y,r,col,flag=0)=>orb(x,y,z,r,r,col,flag,8,4)
  const spray=(x,z,y,r,s,col,flag=0,parts=12)=>{
    for(let j=0;j<parts;j++){
      let v=tau*j/parts
      let rad=(t,h,a)=>[x+t*cos(a),y+h,z+t*sin(a)]
      let a=rad(.54*r,.02,v),b=rad(.77*r,.07,v+.26),e=rad(.77*r,.07,v-.26),d=rad(r,s,v)
      tri(a,b,d,col,flag,up);tri(a,d,e,col,flag,up)
    }
  }
  function seat(x,z,scale=1){
     let s=scale
     for(let [lo,hi,r,t,col] of [[-.24,.22,.71,.64,black],[.22,.25,.66,.66,brass],[.25,.36,.51,.58,wood],[.36,.4,.65,.65,blue],[.4,.43,.66,.66,gold],[.43,.47,.61,.57,dark]])cyl([x,lo*s,z],[x,hi*s,z],r*s,col,12,0,t*s)
     for(let i=0;i<12;i++){
       let a=tau*i/12
       box(x+.606*s*cos(a),.168*s,z+.606*s*sin(a),.14*s,.083*s,.137*s,i%3===0?brass:red,0,a)
     }
  }
  group('Buoys')
  let target=L.world(c,c.w,c.to),source=L.world(c,-1,c.from)
  for(let [i,p] of c.nodes.entries()){
    let [x,y,z]=L.world(c,...p)
    seat(x,z)
    if(c.seals.includes(i)){
       spray(x,z,.16,1,.28,red,0,14)
       for(let j=0;j<9;j++){
         let o=tau*j/9;pin(x+.768*cos(o),z+.768*sin(o),.359,.046,ivory,3)
       }
    }
  }
  for(let [id,k] of c.gears.entries()){
     let pair=L.pivot(c,id)
     if(pair.length<2)continue
     let p=L.point(c,pair[0]),q=L.point(c,pair[1]),n=norm(sub(q,p)),dir=cross(n,up)
     for(let f of [-1,1]){
       let m=add(mul(dir,.084*f),[0,.16,0])
       rod(add(p,m),add(q,m),.032,gold,6)
     }
     let distance=Math.hypot(...sub(q,p)),count=distance<3?9:16
     for(let i=0;i<count;i++){
       let h=mix(p,q,.15+.7*(i+.5)/count)
       prism(add(h,[0,.19,0]),mul(n,.046),mul(up,.043),mul(dir,.154),i%2?red:brass)
     }
  }
  for(let i=0;i<c.nodes.length;i++){
    group('Mirror'+i)
    let f=10+i
    disc(0,0,.478,.397,.028,glaze)
    for(let t of [-1,1]){
      rod([t*.625,.414,0],[t*.625,1.413,0],.051,red,8,.029)
      for(let y of [.599,1.29,1.456])disc(t*.625,0,y,.074,.065,gold,0,8)
      pin(.625*t,0,1.512,.063,pale,3)
    }
    box(0,.988,0,1.188,.826,.108,glaze,f)
    for(let t of [-1,1]){
      box(0,.988+t*.424,0,1.357,.067,.165,t>0?brass:gold,0)
      box(0,.988+t*.37,0,1.205,.021,.123,ivory,f)
      box(t*.553,.988,0,.029,.709,.118,gold)
      for(let j=-2;j<=2;j++){
         let x=-.027+j*.179
         beam([x-.09,.702,t*.06],[x+.089,1.288,t*.06],.011,.016,'#afd9cd',f)
      }
      let u=[-.61,1.465,0],v=[.61,1.465,0]
      if(t===1)beam(u,v,.114,.04,ivory,f)
    }
    if(c.seals.includes(i)){
       for(let t of [-1,1]){
         let d=[0,1.578,t*.035]
         for(let j=0;j<5;j++){
           let p=add(d,[-.197+j*.088,j*.039,t*.01])
           beam(p,add(p,[.03,.109,.012*t]),.109,.065,red,3)
         }
         beam(add(d,[-.297,-.045,0]),add(d,[.232,.202,0]),.042,.042,ivory,3)
       }
    }
  }
  group('Pier')
  {
     let [x,,z]=target
     seat(x,z,1.27)
     for(let j=0;j<6;j++){
       let a=tau*j/6+.52,p=[x+.596*cos(a),.51,z+.596*sin(a)],q=add(p,[0,1.287,0])
       rod(p,q,.072,red,8,.06);rod(add(q,[0,-.144,0]),q,.086,gold)
       beam(add(q,[-.155,0,0]),add(q,[.155,0,0]),.075,.117,wood)
     }
     disc(x,z,.606,.48,.118,gold)
     orb(x,1.121,z,.49,.543,'#cd5f31',5,12,8)
     disc(x,z,1.722,.85,.184,red,0,8)
     disc(x,z,1.794,.92,.045,gold,0,8)
     for(let j=0;j<8;j++){
       const p=(l,r,h)=>[x+cos(l*tau/8)*r,h,z+sin(l*tau/8)*r]
       let a=p(j,1.065,1.984),b=p(j+.5,.947,1.802),d=p(j+1,1.065,1.984),k=p(j,.243,2.184),u=p(j+1,.243,2.184)
       tri(a,b,k,blue,0,up);tri(k,b,u,blue,0,up);tri(u,b,d,blue,0,up)
       beam(a,b,.061,.052,brass);beam(b,d,.061,.052,brass);beam(a,k,.056,.077,black)
       let v=p(j,1.11,2.083)
       rod(a,v,.059,gold,6,.034);pin(v[0],v[2],v[1],.065,red,3)
     }
     disc(x,z,2.185,.25,.105,gold,0,8)
     rod([x,2.23,z],[x,2.822,z],.076,brass,8,.014)
     orb(x,2.432,z,.172,.173,red,5)
  }
  group('Bank')
  function lantern(x,y,z,s,col=red){
     rod([x,y+.25*s,z],[x,y+.45*s,z],.018*s,wood,5)
     orb(x,y,z,.25*s,.32*s,col,3,9,4)
     for(let j of [-1,1])disc(x,z,y+j*.277*s,.162*s,.069*s,black,0,8)
     rod([x,y-.522*s,z],[x,y-.282*s,z],.041*s,red,6,.018*s)
  }
  function roof(x,y,z,r,s,k=1){
    let tileDark='#153544',ceramic='#325965'
    for(let f of [-1,1])for(let t of [-1,1]){
      for(let axis of [0,1]){
        let edge=(i,j)=>{
          let a=i/4,b=j/3
          let width=(1-a*.55)*r,depth=(1-.94*a)*s
          return [x+f*width*(axis?1:b),y+k*(.43*a+.67*a*a+.31*b*b*(1-a)**3),z+depth*t*(axis?b:1)]
        }
        for(let i=0;i<4;i++)for(let j=0;j<3;j++){
          let a=edge(i,j),b=edge(i,j+1),q=edge(i+1,j),u=edge(i+1,j+1)
          quad(a,b,u,q,i%2?tileDark:ceramic,0,up)
          if(i===0){beam(a,b,.071*k,.122*k,wood);beam(add(a,[0,.045*k,0]),add(b,[0,.045*k,0]),.064*k,.055*k,brass)}
          if(!axis&&j===2)beam(b,u,.125*k,.125*k,glaze)
        }
      }
      let hr=[x+f*r,y+.32*k,z+t*s]
      rod(hr,add(hr,[f*.22*k,.29*k,t*.181*k]),.098*k,ceramic,6,.021*k)
    }
    box(x,y+1.078*k,z,.981*r,.169*k,s*.147,tileDark)
    for(let t of [-1,1])rod([x+t*r*.406,y+1.04*k,z],[x+t*r*.626,y+1.32*k,z],.09*k,glaze,7,.017*k)
  }
  function house(x,y,z,w,s,floors,lanterns=false){
     let u=w*.5,d=1.47*s
     box(x,y+.056*s,z,w+.55,.35*s,2*d+.36,'#504b43')
     for(let i=0;i<floors;i++){
       let b=y+i*2.34*s
       box(x,b+s,z,2*u,s*1.88,2*d,rand()>.5?'#c5a97b':'#b9764b')
       box(x,b+1.826*s,z,2*u+.316*s,.206*s,2*d+.24*s,wood)
       box(x,b+.15*s,z,2*u+.17*s,.229*s,2*d+.23*s,dark)
       for(let t of [-1,1]){
          let v=z+t*(d+.03*s)
          for(let j=0;j<4;j++){
             let a=x-u*(.75-j*.5),v2=v+t*.049*s
             box(a,b+s,v,u*.395,s*1.09,.111*s,black)
             box(a,b+1.055*s,v2,u*.33,s*.852,.087*s,rand()>.333?'#ffbb65':'#ba6038',3)
             for(let m of [-1,0,1])box(a+m*u*.084,b+1.068*s,v2+t*.055*s,.034*s,.83*s,.035*s,wood)
             for(let m of [-1,1])box(a,b+1.048*s+.226*m*s,v2+t*.055*s,u*.373,.045*s,.028*s,wood)
          }
          for(let j of [-1,0,1])box(x+u*j,b+s,v+t*.054*s,.146*s,1.89*s,.17*s,red)
          box(x+t*(u+.041*s),b+s,z,.109*s,1.081*s,d,black)
          box(x+t*(u+.1*s),b+s,z,.061*s,.824*s,d*.76,pale,3)
          if(lanterns)lantern(x+u*t,b+1.43*s,z+d+.504*s,s)
       }
       roof(x,b+1.94*s,z,u+.646*s,d+.65*s,.904*s)
       u*=.827;d*=.87
     }
     if(floors>2){
       let d=y+floors*2.34*s+.53*s
       rod([x,d,z],[x,d+1.65*s,z],.103*s,brass,8,.015)
       for(let i=0;i<3;i++)orb(x,d+.26*s*(i+1),z,.167*s,.116*s,brass)
     }
  }


  function pine(x,y,z,k,tone=0){
    let palette=[['#255850','#366c54','#819658'],['#7b2c20','#ae3823','#e76327'],['#a56226','#c18734','#eac363']][tone]
    let a=[x,y,z],b=[x+.55*k,y+1.49*k,z],d=add(b,[-.72*k,1.59*k,.11*k])
    rod(a,b,.246*k,umber,7,.141*k);rod(b,d,.135*k,wood,6,.081*k)
    for(let i=0;i<8;i++){
       let u=i/8,t=i*2.4,v=mix(b,d,u),q=add(v,[cos(t)*(1.51-u)*k,(.43+u*.48)*k,sin(t)*(.58+.42*rand())*k])
       rod(v,q,.077*k,umber,6,.027*k)
       for(let j=0;j<3;j++){
          let g=add(q,[.35*k*(rand()-.5),.165*j*k,.35*k*(rand()-.5)])
          oval(g,[(.89-.17*j)*k,(.251-.018*j)*k,(.695-j*.123)*k],palette[j],0,7,3)
       }
    }
  }
  function lilies(x,z,s){
    for(let i=0;i<10;i++){
       let a=x+rand()*1.84*s,b=z+rand()*1.71*s,t=(.095+.172*rand())*s
       disc(a,b,.021+i*.003,t,.013,i%2?'#3d7562':'#5a8858',0,8)
       if(i%4===0){spray(a,b,.08,.18*s,.194*s,'#e79062',0,7);orb(a,.169*s,b,.079*s,.104*s,pale,3,7,3)}
    }
  }
  const ht=scene===1?4:scene===2?5:3
  for(let i=0;i<3;i++){
    let x=i===0?-13.64:i===1?1.165:10.2
    box(x,-.49,-10.6,10.17,1.945,6.4,stone)
    for(let j=0;j<25;j++){
       let q=x+j*.4-4.85
       box(q,.23,-7.35,.39,.446,.33,rand()>.65?'#766353':'#826a59')
       box(q,.552,-7.42,.408,.194,.408,stone)
       if(j%5===0){
         rod([q,-.48,-7.13],[q,1.18,-7.13],.135,wood)
         disc(q,-7.13,1.145,.175,.104,gold)
         if(j!==0)box(q-1,.981,-7.13,2,.118,.089,wood)
       }
    }
    let where=i===2?9.84:i===0?-12.91:x
    house(where,.418,-10.7,4.89,1.19,i===2?ht:1+i,true)
    pine(x+(i===0?3.88:-3.45),.47,-8.62,1.036,i===0?0:1)
    if(i!==0)house(x+3.7,.754,-14,4.82,1.02,2+(i+scene)%2)
    for(let j=0;j<4;j++){
       let h=2.84+rand()*3.6
       if(i!==0&&i!==1)cyl([x+2.5*j-4,-1.3,-17],[x+2.5*j-4.44,h,-17],4,'#314957',7,0,.312)
    }
  }
  for(let i=-10;i<0;i++){
    let x=i+.15,t=1-((i+5)/6)**2,y=.28+t*1.63
    let q=.28+(1-((i+4)/6)**2)*1.63
    beam([x,y,-19],[x+1,q,-19],3,.376,'#6c655b')
    beam([x,y+.57,-17.56],[x+1,q+.57,-17.56],.119,.147,red)
    post(x,-17.56,y,y+.71,.105,red)
    if(i%2===0)lantern(x,y+1.059,-17.56,.898)
    if(i<-7||i>-4)post(x,-18,-.65,y,.27,wood)
  }
  for(let k of [-1,1]){
    for(let i=0;i<4;i++){
       let x=k*(12.2+.28*rand()),z=-9+i*5.8
       box(x,-.56,z,4.62,2,6,'#5c5750')
       house(x,.38,z,4.65,1.06,1+Math.floor(rand()*2),true)
       for(let n=0;n<5;n++){
         let t=z+1.1*n-2.3
         box(9.899*k,.159,t,.69,.75,1.08,stone)
         box(9.8*k,.592,t,.805,.108,1.08,'#97856b')
       }
       pine(10.32*k,.586,z+2.17,1.016,i%3)
    }
  }
  for(let k of [-1,1]){
    let n=k*(c.w===3?7.41:8.5)
    for(let j=0;j<14;j++){
       let x=n+k*.141*j,z=3.9+rand()*.21
       box(x,.103,z,.135,.139,1.605,boards[j%6])
       if(j%5===1)for(let s of [-1,1]){
         post(x,4+s*.656,-.493,.67,.079)
         disc(x,4+s*.656,.55,.094,.111,rope,0,8)
       }
    }
    for(let j=0;j<4;j++){
       let x=n+.726*k*rand(),z=3.87+.74*rand()
       box(x,.38,z,.45,.528,.38,wood)
       for(let t of [-1,1])box(x+.176*t,.39,z,.036,.53,.395,gold)
    }
    for(let i=-2;i<2;i++)lilies(3.48*i+rand()-1.97,k*(k===1?4.33:6.04),.82+rand()*.479)
    for(let n=0;n<11;n++){
       let q=rand()*18-10,b=k*(k===1?5.65:6.68)+rand()*.81
       disc(q,b,.051,.19,.051,red,0,7)
       box(q,.218,b,.202,.28,.202,pale,3,.5)
       box(q,.363,b,.237,.05,.237,gold,0,.5)
    }
  }
  if(scene===0||scene===2){
    let low=j=>[j,3.27+.031*j*j,-6.86]
    for(let j=-9;j<9;j++){
       rod(low(j),low(j+1),.024,wood,5)
       if(j>=-8&&j<=-4)continue
       if(j===-9||j===8)post(j,-6.86,-.3,5.5,.125,red)
       else if(j%2===0)lantern(j,low(j)[1]-.411,-6.86,.966)
       else {let [x,y,z]=low(j);tri([x-.38,y,z],[x+.38,y,z],[x,y-.66,z+.14],j%3===0?gold:glaze,0,Z)}
    }
  }
  group('Fly')
  for(let k of [-1,1]){
    let a=[.05,0,0],b=[-.12,.04,k*.32],d=[-.27,.01,k*.031],h=[.105,.247,k*.51]
    tri(a,b,d,ivory,3,up);tri(a,b,h,pale,3,up)
    tri([.141,.111,.003],a,[.029,.148,-.011],ivory,3,Z)
  }
  group('Lake')
  for(let i=-6;i<6;i++)for(let j=-5;j<5;j++){
    let p=(x,z)=>[8*(i+x),0,8*(j+z)]
    quad(p(0,0),p(0,1),p(1,1),p(1,0),blue,2,up)
  }
  return {items}
 }
 return {make}
})()
const LightRun=(()=>{
 const L=ReturnLight,K=Kite,{norm,sub,cross,add,dot,mul,mix,mat,pt,base,combine,ease,project}=K
 const {sin,cos,PI}=Math
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1]
 const camera=(eye,aim,fov)=>{
    let forward=norm(sub(aim,eye)),right=norm(cross(forward,Y)),high=cross(right,forward),q=1/Math.tan(fov*PI/360)
    return {eye,aim,forward,right,high,q,fov}
 }
 const shift=(c,j)=>L.world(c,j===0?-1:c.w,j===0?c.from:c.to)
 function view(c,aspect,t,open=1,out=0,top=0){
    let source=shift(c,0),target=shift(c,1)
    let v=aspect<1.38?1:0
    let look=add(source,[v?-.49:.43,1.05+.039*sin(.46*t),0])
    let start=add(look,[.31+.28*sin(t*.272),-.141+.043*sin(.27*t),v?5.86:4.41])
    let phi=(55+top*28)*PI/180,f=41,d=Math.max(13.72,(c.w===3?8:10.49)/aspect/Math.tan(f*PI/360)+1.44)
    let center=[0,.59,0.07]
    let board=add(center,[0,d*sin(phi),d*cos(phi)])
    let before=add(target,[-3.39,.804,.66])
    let leaving=add(before,[.29,1.51,7.41-.89*out])
    return camera(mix(mix(start,board,open),leaving,out),mix(mix(look,center,open),before,out),mix([34],[f],open)[0])
 }
 function ground(C,u,v,aspect,height=1){
    let ray=add(C.forward,add(mul(C.right,(u-.5)*2*aspect/C.q),mul(C.high,(.5-v)*2/C.q)))
    if(ray[1]>=-1e-5)return null
    return add(C.eye,mul(ray,(height-C.eye[1])/ray[1]))
 }
 function nearestUV(c,C,u,v,aspect,tol=0){
    let n=-1,big=Infinity
    for(let j=0;j<c.nodes.length;j++){
       let p=project(C,add(L.point(c,j),[0,1,0]),aspect)
       let d=Math.hypot((u-p[0])*aspect,v-p[1])
       if(d<big&&d<=Math.max(tol,.513*C.q/p[2])){big=d;n=j}
    }
    return n
 }
 function field(c,index){
    let {items}=BaySet.make(c,index);MirrorWorks.install(DeliveredMirror,items,c)
    let actor=K.make().items.filter(a=>/^(Pilot|Lamp|Grip|Skiff)/.test(a.name))
    let paper=items.find(q=>q.name==='Fly')
    let res=[...actor,...items.filter(q=>!['Lake','Fly'].includes(q.name))]
    let range=Array.from({length:3},(_,j)=>({...paper,name:'Fly'+j}))
    res.push(...range,items.find(q=>q.name==='Lake'))
    return res
 }
 function scene(b,t,aspect,opt={}){
    const {c,s,r}=b
    let p=K.pose(55.75+.89*sin(t*1.754),{depart:false,rock:.64})
    let src=shift(c,0),goal=shift(c,1),open=opt.open??1,out=opt.out??0,top=opt.top||0
    let start=add(src,[0,1,0])
    let goalP=add(goal,[0,1,0])
    let C=view(c,aspect,t,open,out,top),to=add(goalP,[-1.69,0,0])
    let transit=opt.sail??0
    let fly=smooth(transit)
    function smooth(x){return x*x*(3-2*x)}
    let light=[mix([start[0]],[to[0]],fly)[0],1+.018*sin(t*1.93),0]
    light[2]=start[2]+(to[2]-start[2])*fly
    let yaw=Math.atan2(to[2]-start[2],to[0]-start[0])*ease(transit,0,.149)*(1-ease(transit,.815,1))
    let sink=Math.max(0,Math.min(1,opt.sink||0))
    if(transit>0&&transit<1){
       let pan=add(light,[-.3,.21,0])
       let pf=.84*Math.sin(transit*Math.PI)**2
       C=camera(mix(C.eye,add(pan,[.98,.942,5.91]),pf),mix(C.aim,pan,pf),C.fov)
    }
    let m=base(light,1,1,0,PI+yaw,.023*sin(1.962*t))
    let root=combine(m,mat(mul(p.light,-1))),beats={}
    for(let [id,v] of Object.entries(p.beats))if(/^(Pilot|Skiff|Lamp|Grip)/.test(id))beats[id]=combine(root,v)
    for(let [i,coord] of c.nodes.entries()){
       let phi=opt.angles?.[i]??(L.bit(s,i)?1:-1)*PI/4
       beats['Mirror'+i]=base(add(L.point(c,i),[0,-2.11*sink,0]),1,1,0,phi)
    }
    beats.Buoys=mat([0,-2.11*sink,0])
    let vessel=beats.Skiff.slice(12,15)
    for(let i=0;i<3;i++){
       if(i>=(opt.score??b.score)){beats['Fly'+i]=mat([0,-100,0]);continue}
       let a=t*1.28+i*2.087
       let center=transit>0?add(vessel,[-1.3-.756*i,1.964+.155*i,1.09*sin(a)]):add(goal,[1.35*cos(a),2.99+.17*sin(t*2.47+i),1.009*sin(a)])
       beats['Fly'+i]=base(center,1,.82,.135*sin(a),transit>0?0:a+PI/2,.392*sin(t*4+i))
    }
    const rays=r.pts.map(([x,z])=>add(L.world(c,x,z),[0,1,0]))
    if(!r.reach){
       let a=rays.at(-2),q=rays.at(-1)
       if(Math.hypot(...sub(q,a))>6.9)rays[rays.length-1]=mix(a,q,.85)
    }
    if(opt.turn!==undefined){let cut=r.hits.findIndex(i=>L.group(c,i)===opt.turn);if(cut>=0)rays.length=cut+2}
    const sun=norm([.426,.789,-.56])
    return {c,s,r,t,C,src,goal,goalP,beams:transit>0||sink>.08?[]:rays,light,vessel,beats,root,sun,aspect,open,out,top,transit}
 }
 return {view,camera,ground,project,nearestUV,shift,scene,field}
})()
if(typeof module!=='undefined')module.exports={BaySet,LightRun,Kite,ReturnLight}
const MoonShader={"vs":"#version 300 es\nprecision highp float;\nlayout(location=0)in vec3 vertex;\nlayout(location=1)in vec3 normal;\nlayout(location=2)in vec3 pigment;\nlayout(location=3)in float flag;\nlayout(location=4)in float joint;\nuniform mat4 world[44];\nuniform vec3 eye,right,high,front;\nuniform mat3 solar;\nuniform vec2 scale;\nuniform int stage;\nout vec3 P,N,albedo,V,local;\nflat out int kind;\nvoid main(){\n mat4 m=world[int(joint+.01)];P=(m*vec4(vertex,1.)).xyz;local=vertex;\n N=normalize(transpose(inverse(mat3(m)))*normal);albedo=pigment;kind=int(flag+.01);\n vec3 v=P-eye;if(stage==2)v.y-=2.*P.y;\n float z=dot(v,front);\n V=solar*(P-vec3(0.,1.,0.));\n gl_Position=stage==1?vec4(V,1.):vec4(dot(v,right)*scale.x,dot(v,high)*scale.y,1.002*z-.14014,z);\n}","fs":"#version 300 es\nprecision highp float;\nprecision highp int;\nin vec3 P,N,V,albedo,local;\nflat in int kind;\nuniform vec3 lamp,eye,sun,boat,goal;\nuniform vec2 size;\nuniform int stage,mask,lite,mode,selected;\nuniform float glow,seconds,opened;\nuniform sampler2D depth,reflectTex;\nout vec4 color;\nfloat sat(float x){return clamp(x,0.,1.);}\nfloat hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}\nfloat mapDepth(vec2 q,float z){\n  return smoothstep(-.00066,.00042,texture(depth,q).r-z);\n}\nfloat shadow(vec3 p){\n if(any(greaterThan(abs(p),vec3(.994))))return 1.;\n vec3 q=p*.5+.5;\n q.z-=.00093;\n if(lite==1)return mapDepth(q.xy,q.z);\n vec2 w=vec2(.558)/vec2(textureSize(depth,0));\n return .25*(mapDepth(q.xy+w,q.z)+mapDepth(q.xy-w,q.z)+mapDepth(q.xy+w*vec2(-1.,1.),q.z)+mapDepth(q.xy+w*vec2(1.,-1.),q.z));\n}\nvoid main(){\n if(kind!=2&&P.y<.001)discard;\n vec3 n=normalize(N),eye2=(stage==2?eye*vec3(1.,-1.,1.):eye),v=normalize(eye2-P);\n if(dot(v,n)<0.)n=-n;\n float q=dot(n,sun),sh=shadow(V),dist=length(P-eye2),h=sat(dot(n,v));\n float rim=pow(1.-h,2.44);\n vec3 warm=vec3(1.,.567,.19),lampColor=vec3(1.,.84,.41);\n vec3 ray=lamp-P,light=goal-P;\n float r=length(ray),r2=length(light);\n float local1=glow/(1.+r*r*4.81),local2=opened/(1.+r2*r2*3.89);\n float bright=.53*smoothstep(-.19,.06,q)+.47*smoothstep(.34,.54,q);\n vec3 fill=vec3(.381,.549,.817)*(.734+.232*n.y)+sh*bright*vec3(.886,.626,.368);\n float fres=sat(dot(n,normalize(sun+v)));\n float gloss=pow(fres,28.)*sh;\n float rings=sin(local.z*32.4+local.y*74.21+2.*sin(11.*local.x)+2.55*cos(local.x*32.1)+.66*cos(129.*local.y));\n vec3 pigment=albedo*(1.-.067*smoothstep(.84,.985,rings));\n vec3 lit=pigment*fill+vec3(.11,.168,.19)*rim+vec3(.93,.78,.51)*.414*gloss;\n lit+=warm*(.61+pigment)*((.218+1.502*sat(dot(ray/max(r,.01),n)))*local1+(.26+1.65*sat(dot(light/max(.01,r2),n)))*local2);\n lit*=.624+.376*smoothstep(-.13,.605,P.y);\n if(kind==3)lit=mix(lit,pigment*vec3(1.32,1.002,.837),.782);\n if(kind==1)lit=mix(vec3(.87,.325,.063),vec3(1.34,.917,.36),smoothstep(.05,.93,h));\n if(kind==5){\n    lit=mix(vec3(.42,.102,.056)+pigment*.23,vec3(1.24,.94,.473),opened);\n    lit+=.1*sin(abs(P.x+P.z)*47.);\n }\n if(kind>=10){\n   int id=kind-10;\n   bool hit=(mask&(1<<id))!=0;\n   vec3 a=mix(vec3(.238,.58,.618),vec3(.64,.867,.888),h);\n   float stripe=step(.72,albedo.g);\n   lit=mix(a,vec3(.928,1.,.9),.57*stripe);\n   lit=mix(lit,lampColor,hit?.55:.0);\n   if(n.y>.73)lit=hit?vec3(1.,.95,.72):vec3(.735,.901,.84);\n   if(selected==id)lit+=.11;\n }\n if(kind==2){\n    vec2 a=P.xz,uv=gl_FragCoord.xy/size;\n    float t=seconds;\n    float w=sin(dot(a,vec2(1.8,17.51))+2.12*sin(a.x*2.37-.98*t)+2.*cos(dot(a,vec2(2.8,4.461))+t*.92)+2.89*t);\n    float k=sin(dot(a,vec2(1.53,-39.742))+2.12*cos(2.2*a.y+1.82*a.x-t)+1.99*t);\n    float s=sin(dot(a,vec2(3.1,8.19))+1.42*cos(2.711*a.y-1.49*a.x+.45*t)-1.19*t);\n    vec2 m=vec2(k+w*.27,s+w*.57+k*.37);\n    vec3 refl=texture(reflectTex,clamp(uv+vec2(.0034,.011)*m,vec2(.002),vec2(.998))).rgb;\n    float fr=.165+.611*pow(1.-sat(v.y),2.);\n    vec3 deep=mix(vec3(.036,.152,.213),vec3(.136,.316,.329),.61+.265*s+k*.036);\n    vec3 body=mix(deep,refl,fr);\n    float sea=(.49*w+.25*s+.26*k);\n    float fleck=smoothstep(.782,.953,sea)*(.65+.35*cos(.62*a.x-2.25*a.y));\n    body+=(vec3(.6,.602,.469)*(.23+refl*.51))*fleck;\n    float wave=smoothstep(.895,.935,cos(9.24*a.y+2.*sin(a.x*1.63+.964*t)-t*1.118))*.335;\n    body+=vec3(.223,.31,.29)*wave*smoothstep(.43,.917,w);\n    float rr=length((a-boat.xz)*vec2(.658,1.));\n    body=mix(body,vec3(.806,.846,.701),.386*smoothstep(.916,.967,sin(rr*39.-t*5.08+s*.419))*smoothstep(.69,.82,rr)*(1.-smoothstep(1.36,1.62,rr)));\n    float gg=length(a-goal.xz);\n    float g=smoothstep(.913,.985,cos(gg*26.-t*5.8+w*.218))*(1.-smoothstep(1.38,1.99,gg))*smoothstep(.711,.891,gg);\n    body+=warm*g*(.42+.332*opened);\n    vec3 mLamp=normalize(lamp*vec3(1.,-1.,1.)-P);\n    body+=warm*(glow*exp(-15.*length(v.xz+mLamp.xz+m*.023))+opened*exp(-1.23*gg)*.49);\n    lit=(.627+.373*sh)*body;\n }\n float fog=.011+.744*smoothstep(3.1,26.,dist-.64*eye.y);\n if(kind==2)fog*=.31;\n lit=mix(lit,vec3(.46,.432,.414),fog);\n if(mode==1)lit=albedo;\n if(mode==2)lit=.5+.5*n;\n if(mode==3)lit=vec3(sh);\n if(mode==4)lit=kind==2?texture(reflectTex,gl_FragCoord.xy/size).rgb:vec3(.085);\n color=vec4(lit,1.);\n}","sky":"#version 300 es\nprecision highp float;\nuniform vec3 right,high,front;\nuniform vec2 scale;\nuniform int stage;\nuniform sampler2D skyTex;\nin vec2 v;\nout vec4 color;\nvoid main(){\n vec3 d=normalize(front+right*(v.x/scale.x)+high*(v.y/scale.y));\n if(stage==2)d.y=-d.y;\n vec2 uv=vec2(.5+atan(d.x,-d.z)*.15915494,(1075.-980.*asin(clamp(d.y,-1.,1.)))/1280.);\n vec3 c=texture(skyTex,uv).rgb;\n color=vec4(c,1.);\n}","full":"#version 300 es\nout vec2 v;\nvoid main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(v,.9999,1.);}","beam":"#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 vertex;\nlayout(location=1) in vec2 pattern;\nout vec2 s;\nuniform vec3 eye,right,front,high;\nuniform vec2 scale;\nuniform int stage;\nvoid main(){\n vec3 p=vertex;\n if(stage==2)p.y*=-1.;\n p-=eye;float z=dot(p,front);\n gl_Position=vec4(dot(p,right)*scale.x,dot(p,high)*scale.y,1.002*z-.14014,z);\n s=pattern;\n}","gold":"#version 300 es\nprecision highp float;\nin vec2 s;\nout vec4 color;\nuniform float seconds;\nuniform int stage;\nvoid main(){\n float f=abs(s.y);\n float shine=1.-smoothstep(.083,.154,f);\n float tail=.26*pow(max(0.,1.-f),2.);\n float run=1.-smoothstep(.0,.249,fract(s.x*.46-seconds*1.04));\n color=vec4(vec3(1.,.488,.14)*(tail+.26*run*(1.-f))+shine*vec3(1.,.886,.459),1.);\n}","post":"#version 300 es\nprecision highp float;\nuniform sampler2D imageTex,zTex;\nuniform vec2 size,targetUV,holderUV;\nuniform float t,fire,look;\nuniform int mode;\nin vec2 v;\nout vec4 color;\nfloat noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}\nfloat viewz(vec2 p){return .07007/(1.001-texture(zTex,p).x);}\nvoid main(){\n vec2 uv=v*.5+.5,p=1./size;\n vec3 col=texture(imageTex,uv).rgb;\n if(mode!=0){color=vec4(col,1.);return;}\n float d=viewz(uv);\n vec2 s=vec2(p.x,0.),q=vec2(0.,p.y);\n vec3 lo=col;\n float edge=max(abs(d-viewz(uv-s)),abs(d-viewz(uv-q)));\n float z=1.1*smoothstep(.021,.085,edge/max(.35,d))*(1.-smoothstep(16.,39.,d));\n vec3 x=texture(imageTex,uv+s).rgb,y=texture(imageTex,uv+q).rgb,a=texture(imageTex,uv-s).rgb,b=texture(imageTex,uv-q).rgb;\n vec3 blur=(x+y+a+b)*.25;\n float aa=smoothstep(.12,.47,length(x-a)+length(y-b));\n col=mix(col,blur,.31*aa);\n col=mix(col,vec3(.032,.121,.155),.42*z*(1.-smoothstep(.44,.92,lo.r)));\n vec2 ratio=vec2(size.x/size.y,1.);\n float l=length((uv-holderUV)*ratio),r=length((uv-targetUV)*ratio);\n float p0=(.155+.331*(1.-look))*(1.+.039*sin(11.1*t));\n col+=vec3(1.,.417,.097)*(p0*exp(-l*(18.+18.*look))+.38*fire*exp(-r*15.));\n vec3 glow=max(vec3(0.),blur-.65);\n col+=glow*.24;\n col=(col-.246)*1.074+.242;\n col=mix(col,vec3(.016,.087,.143),.187*smoothstep(.68,1.47,length(v)));\n float grain=noise(gl_FragCoord.xy)*.065-.0325;\n float fiber=sin(uv.y*1213.+sin(uv.x*834.41))*.005+sin(uv.x*1814.+sin(uv.y*62.))*.009;\n col+=grain+fiber;\n color=vec4(col,1.);\n}"}
function azureHill(){
 const b=document.createElement('canvas');b.width=6144;b.height=1280
 let c=b.getContext('2d'),W=b.width,H=b.height
 const sin=Math.sin,cos=Math.cos,pi=Math.PI,T=pi*2
 let k=319280,r=()=>{k=16807*k%2147483647;return k/2147483647}
 function grad(y,v,...cols){let g=c.createLinearGradient(0,y,0,v);cols.forEach((q,i)=>g.addColorStop(i/(cols.length-1),q));return g}
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function el(x,y,w,h,f,line=null,n=1){
   c.beginPath();c.ellipse(x,y,w,h,0,0,T)
   if(f){c.fillStyle=f;c.fill()}
   if(line){c.strokeStyle=line;c.lineWidth=n;c.stroke()}
 }
 function path(p,col,line,n=1){
   c.beginPath()
   for(let [x,y] of p)c.lineTo(x,y)
   if(col){c.closePath();c.fillStyle=col;c.fill()}
   if(line){c.strokeStyle=line;c.lineWidth=n;c.stroke()}
 }
 rect(0,0,W,H,grad(118,1052,'#0c1e32','#123951','#246979','#dc9262','#ffd58c'))
 for(let i=0;i<3100;i++){
   let x=W*r(),y=800*r(),a=.247+1.16*r()
   el(x,y,a,a,'#ffe3b994')
   if(i%69===0){rect(x-4,y-.4,8,.81,'#f8c772');rect(x-.4,y-4,.81,8,'#fade93')}
 }
 function cloud(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s)
    for(let sign of [-1,1]){
       c.save();c.scale(sign,1)
       let p=new Path2D('M-12 0 C17 -68 67 -49 72 -20 C98 -51 145 -40 137 -7 C135 7 111 8 110 0 C99 24 137 24 164 20 Q247 23 283 36 L75 36 Q-66 38 -12 0')
       c.fillStyle='#f1b8752b';c.fill(p)
       c.lineWidth=2;c.strokeStyle='#ffe3a087';c.stroke(p)
       for(let t of [12,19,26])rect(37,t,70+t*2,1.4,'#fcebb559')
       c.restore()
    }
    c.restore()
 }
 for(let j=0;j<44;j++)cloud(r()*W,536+r()*374,.18+.833*r())
 for(let [x,y] of [[W*.5-112,858],[W*.5-2120,857],[W*.5+1732,798]]){
    let h=c.createRadialGradient(x,y,0,x,y,289)
    h.addColorStop(0,'#ffefb5ee');h.addColorStop(.54,'#ffc96f67');h.addColorStop(1,'#efb18300')
    rect(x-291,y-291,582,582,h)
    el(x,y,83,83,'#fff0b4')
    for(let j of [91,105,127])el(x,y,j,j,null,'#ffe5a297',1.5)
    for(let j=0;j<72;j++) {
      let t=j*T/72
      path([[x+91*cos(t),y+91*sin(t)],[x+(j%3?99:113)*cos(t),y+(j%3?99:113)*sin(t)]],null,'#ffeca6',.63)
    }
    for(let j=0;j<372;j++){
       let u=r()*175-87,v=r()*153-76
       if(u*u+v*v>7190)continue
       rect(x+u,y+v,4*r()+1,.93,'#bd7d4a44')
    }
 }
 for(let j=0;j<3;j++){
  let p=[],off=947+j*58
  for(let x=0;x<=W;x+=2){
    let v=x*T/W
    let wave=57*sin(v*16+j)*sin(v*7+j*.7)+31*cos(v*41+j*.71)+14*cos(v*83+j)+9*sin(v*136+j*.47)+3.3*sin(v*347)+r()*2
    let low=Math.max(.25,1-.75*Math.exp(-((x-W*.5+112)**2)/51033))
    p.push([x,off+wave*low])
  }
  path([...p,[W,H],[0,H]],grad(off-84,off+110,...[['#ae745b','#edb979'],['#506978','#eb9c6b'],['#224756','#846758']][j]),'#fed09077',1.8)
  for(let offset=0;offset<5;offset++){
    path(p.map(([x,y])=>[x-offset*3,y+4.3*(offset+1)]),null,'#ffe99246',.9)
  }
  for(let n=0;n<284;n++){
    let [x,y]=p[Math.floor(r()*p.length)]
    for(let i=0;i<8;i++){
       let high=y+16+8*i,wide=12+27*r()
       path([[x,high],[x-wide*.21,high+3],[x-wide,high+38+24*r()]],null,'#172c412b',1.2)
    }
  }
 }
 for(let j=0;j<44;j++){
   let x=W*r(),y=866+73*r()
   cloud(x,y,.14+.22*r())
 }
 for(let j=0;j<10;j++){
   let x=2874+j*15,y=822+Math.abs(j-5)*4+9*r()
   path([[x-6,y-4],[x-2,y-3],[x,y],[x+3,y-3],[x+8,y-4]],null,'#353e49',1.3)
 }
 return b
}
function LitCanal(canvas,glsl=MoonShader){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true})
 if(!gl)throw Error('没有可用的 WebGL 2')
 const K=Kite,H=ReturnLight,R=LightRun,{add,sub,norm,cross,mul,mat}=K
 const compile=(vs,fs)=>{
   let p=gl.createProgram()
   for(let [src,t] of [[vs,gl.VERTEX_SHADER],[fs,gl.FRAGMENT_SHADER]]){
     let sh=gl.createShader(t);gl.shaderSource(sh,src);gl.compileShader(sh)
     if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
     gl.attachShader(p,sh);gl.deleteShader(sh)
   }
   gl.linkProgram(p)
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
   let desc=[]
   for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
     let {name,type}=gl.getActiveUniform(p,i)
     desc.push([name,gl.getUniformLocation(p,name),type])
   }
   return opt=>{
     gl.useProgram(p)
     for(let [name,u,t] of desc){
       let v=opt[name]
       if(v===undefined)throw Error('missing: '+name)
       if(t===gl.FLOAT_VEC2)gl.uniform2fv(u,v)
       else if(t===gl.FLOAT_VEC3)gl.uniform3fv(u,v)
       else if(t===gl.FLOAT_MAT3)gl.uniformMatrix3fv(u,false,v)
       else if(t===gl.FLOAT_MAT4)gl.uniformMatrix4fv(u,false,v)
       else if(t===gl.FLOAT)gl.uniform1f(u,v)
       else gl.uniform1i(u,v)
     }
   }
 }
 const lit=compile(glsl.vs,glsl.fs),shadow=compile(glsl.vs,'#version 300 es\nvoid main(){}'),sky=compile(glsl.full,glsl.sky),beam=compile(glsl.beam,glsl.gold),finish=compile(glsl.full,glsl.post)
 function bind(i,tex){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex)}
 function texture(width,height,depth=false,sky=false){
    let tex=gl.createTexture()
    bind(6,tex)
    if(sky){
       let archive=azureHill()
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,archive)
       gl.generateMipmap(gl.TEXTURE_2D)
    }else if(!depth)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,width,height,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,sky?gl.REPEAT:gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,sky?gl.LINEAR_MIPMAP_LINEAR:depth?gl.NEAREST:gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,depth?gl.NEAREST:gl.LINEAR)
    bind(6,null)
    return tex
 }
 function target(w,h,simple=false){
    let fb=gl.createFramebuffer(),d=texture(w,h,true),image=simple?null:texture(w,h)
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0)
    if(simple){gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
    else gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,image,0)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('附件不全')
    return {w,h,d,image,begin:()=>{
       gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h)
       gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    },release:()=>{gl.deleteTexture(d);if(image)gl.deleteTexture(image);gl.deleteFramebuffer(fb)}}
 }
 const azure=texture(0,0,false,true)
 function mesh(lens){
   let va=gl.createVertexArray(),buf=gl.createBuffer(),stride=lens.reduce((a,b)=>a+b,0)
   gl.bindVertexArray(va)
   gl.bindBuffer(gl.ARRAY_BUFFER,buf)
   let n=0
   for(let [i,w] of lens.entries()){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,w,gl.FLOAT,false,4*stride,4*n)
      n+=w
   }
   return {va,buf,set:(v,dynamic=false)=>{
       gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,buf)
       gl.bufferData(gl.ARRAY_BUFFER,v,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)
   }}
 }
 let bank=mesh([3,3,3,1,1]),ray=mesh([3,2]),sunMap,pool,paper,stamp='',index=-1,data=new Float32Array(44*16),tags,count,water,geometry,rayCount=0
 function loadBay(c,i){
   if(index===i)return
   const groups=R.field(c,i)
   tags=groups.map(g=>g.name)
   if(tags.length>44)throw Error('骨架组过多')
   count=groups.reduce((n,g)=>n+3*g.faces.length,0)
   geometry=new Float32Array(count*11)
   let ptr=0
   for(let [j,group] of groups.entries()){
     if(group.name==='Lake')water=ptr/11
     for(let raw of group.faces){
        let a=raw.slice(0,3),b=raw.slice(3,6),p=raw.slice(6,9)
        let n=norm(cross(sub(b,a),sub(p,a))),v=parseInt(raw[9].slice(1),16),co=[v>>16,v>>8&255,v&255].map(t=>t/255)
        for(let x of [a,b,p]){
           geometry.set([...x,...n,...co,raw[10],j],ptr);ptr+=11
        }
     }
   }
   bank.set(geometry);index=i
 }
 function prepareBeam(g){
    let list=[],length=0,eye=g.C.eye,world=g.beams
    for(let j=1;j<world.length;j++){
       let a=world[j-1],b=world[j],d=sub(b,a),v=norm(cross(d,sub(eye,a))),side=mul(v,.218)
       let end=length+Math.hypot(...d)
       function p(x,u,t){list.push(...add(x,mul(side,u)),t,u)}
       p(a,-1,length);p(a,1,length);p(b,-1,end)
       p(b,-1,end);p(a,1,length);p(b,1,end)
       length=end
    }
    rayCount=list.length/5
    if(rayCount)ray.set(new Float32Array(list),true)
 }
 function draw(b,t,o={}){
   let {width:w,height:h}=canvas,ratio=w/h,lite=o.lite?1:0
   let g=R.scene(b,t,ratio,o),C=g.C
   loadBay(b.c,b.index)
   let D=o.mapSize??(lite?768:1792),div=o.div??(lite?4:2),id=[w,h,D,div].join()
   if(stamp!==id){
      
      sunMap?.release();pool?.release();paper?.release()
      sunMap=target(D,D,true);pool=target(Math.round(w/div),Math.round(h/div))
      paper=target(w,h);stamp=id
   }
   for(let j=0;j<tags.length;j++)data.set(g.beats[tags[j]]||mat(),16*j)
   let forward=mul(g.sun,-1),a=norm(cross(forward,[0,1,0])),u=cross(a,forward)
   let solar=[0,1,2].flatMap(i=>[a[i]/14,u[i]/14,forward[i]/29])
   let uv=pos=>{let [x,y]=R.project(C,pos,ratio);return [x,1-y]}
   const common={...C,front:C.forward,scale:[C.q/ratio,C.q],size:[w,h],lamp:g.light,sun:g.sun,solar,goal:g.goalP,boat:g.vessel,mask:o.rayMask??b.r.mask,seconds:t,'world[0]':data,mode:o.mode||0,glow:1.,selected:o.selected??-1,opened:o.power??+b.r.reach,lite:o.compare??lite,depth:0,skyTex:1,reflectTex:2}
   let calls=0,triangles=0
   const send=n=>{gl.drawArrays(gl.TRIANGLES,0,n);calls++;triangles+=n/3}
   prepareBeam(g)
   bind(0,null);bind(1,azure);bind(2,null);bind(3,null);bind(4,null)
   sunMap.begin()
   gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(bank.va)
   shadow({...common,stage:1});send(water)
   bind(0,sunMap.d)
   function paint(stage){
      let o={...common,stage,mode:stage===2?0:common.mode}
      gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null)
      sky(o);send(3)
      gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(bank.va)
      lit(o);send(stage===2?water:count)
      if(rayCount&&(!o.mode||o.mode===5)){
        gl.bindVertexArray(ray.va);gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE,gl.ONE)
        gl.depthMask(false);beam(o);send(rayCount);gl.depthMask(true)
        gl.disable(gl.BLEND)
      }
   }
   pool.begin();paint(2)
   bind(2,pool.image);paper.begin();paint(0)
   gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h)
   bind(3,paper.image);bind(4,paper.d)
   gl.bindVertexArray(null)
   finish({imageTex:3,zTex:4,size:[w,h],targetUV:uv(g.goalP),holderUV:uv(g.light),mode:o.mode||0,t,fire:o.power??+b.r.reach,look:g.open});send(3)
   let err=gl.getError()
   if(err)throw Error('绘制失败 '+err)
   return {...g,stats:{w,h,vertices:count,bytes:geometry.byteLength,shadows:sunMap.w,reflections:[pool.w,pool.h],triangles,calls}}
 }
 return {gl,draw}
}
const Journey=(()=>{
 const H=ReturnLight,R=LightRun,K=Kite,{ease,add,project}=K
 const swings=(b,k,f)=>{
    let a=[],{c,s}=b,z=H.flip(c,s,k),r=H.cast(c,z)
    for(let i=0;i<c.nodes.length;i++){
       let x=H.bit(s,i)*2-1,y=H.bit(z,i)*2-1
       a.push((x+(y-x)*ease(f,0,1))*Math.PI/4)
    }
    let next={...b,s:z,r},mask=0
    for(let i of r.hits){
       mask|=1<<i
       if(H.group(c,i)===k)break
    }
    return {angles:a,turn:k,rayMask:mask,power:0,score:b.score-Number(b.bonus)}
 }
 function exit(p){
    return {out:ease(p,.05,1),sink:ease(p,0,.168),sail:ease(p,.17,.858)}
 }
 const cuts=[
   {start:0,at:[5.267],depart:7,span:3.5},
   {start:10.5,at:[12.97,14.24,15.74],depart:17.26,span:3.24},
   {start:20.5,at:[23.64,24.83,26.14,27.29,28.51,29.86],depart:32,span:4.1}
 ]
 const solved=H.bays.map(c=>H.table(c).plus.path),duration=39
 function shot(t){
    let i=t<cuts[1].start?0:t<cuts[2].start?1:2
    let {start,at,depart,span}=cuts[i],v=H.blank()
    v.pages=solved.slice(0,i).concat([[]])
    let selected=-1,swing=null
    let open=ease(t,start+(i?.01:2.621),start+(i?1.336:4.36)),opt={open,...exit((t-depart)/span)}
    for(let [j,k] of solved[i].entries()){
       let since=t-at[j]
       if(since>=0){
          if(since<.32)swing=swings(H.summary(v),k,since/.32)
          v=H.act(v,k)
       }
       if(since>=-.51&&since<.48)selected=k
    }
    let fade=i!==0?1-ease(t,start,start+.4):1-ease(t,0,.34)
    fade+=ease(t,i===2?37.839:depart+span-.396,i===2?duration:depart+span)
    let b=H.summary(v)
    return {b,t,fade,selected,opt:{...opt,...swing}}
 }
 function seal(c,x,y,size,letters='归渡'){
    c.save();c.translate(x,y);c.rotate(-.04)
    c.fillStyle='#b03920';c.fillRect(-size*.509,-size*1.01,size*1.018,size*2.02)
    c.strokeStyle='#ffcd86';c.lineWidth=1.2;c.strokeRect(-size*.42,-size*.92,.84*size,1.84*size)
    c.font='bold '+size*.739+'px KaiTi,serif'
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe5bf'
    c.fillText(letters[0],0,-size*.4);c.fillText(letters[1],0,size*.4);c.restore()
 }
 function mark(c,p,r,co='#fff1bc',k=1){
    c.save()
    c.lineWidth=3.112*k;c.strokeStyle=co
    c.shadowColor='#09212d';c.shadowBlur=4*k
    for(let j=0;j<4;j++){
       c.beginPath();c.arc(p[0],p[1],r,j*Math.PI*.5+.262,j*Math.PI*.5+1.308);c.stroke()
    }
    c.restore()
 }
 function matte(c,x,y,u,v,f=.69){
    let g=c.createLinearGradient(x,y,u,v)
    g.addColorStop(0,'rgba(6,23,28,'+f+')');g.addColorStop(1,'rgba(7,23,28,0)')
    c.fillStyle=g;c.fillRect(Math.min(x,u),Math.min(y,v),Math.abs(u-x)||1280,Math.abs(v-y)||720)
 }
 function overlay(c,shot,g){
    let {b,t,fade,selected,opt}=shot
    c.save()
    c.scale(c.canvas.width/1280,c.canvas.height/720)
    if(t<2.88){
       c.save();c.globalAlpha=1-ease(t,2.3,2.88)
       matte(c,1280,0,694,0,.821)
       c.textAlign='left';c.fillStyle='#ffebaf'
       c.font='600 129px KaiTi,serif';c.fillText('照归',878,340)
       seal(c,1153,293,33,'三湾')
       c.font='24px SimSun,serif';c.fillText('借 一 盏 灯 ， 护 一 程 船',888,438);c.restore()
    }
    if(opt.open===1&&opt.out<.01){
       let n=['一　苇口','二　双汊','三　回澜'][b.index]
       let line=b.r.reach?'船灯照过了红羽镜。':['拨镜，让灯光转弯。','铜杆两头的镜子一同转。','这次，光从背面回来。'][b.index]
       matte(c,0,0,0,99);matte(c,0,720,0,602)
       c.fillStyle='#fff0c3';c.font='600 27px SimSun,serif';c.fillText(n,34,52)
       c.font='25px KaiTi,serif';c.textAlign='center';c.fillText(line,640,681)
       if(selected>=0)for(let i of H.pivot(b.c,selected)){
         let [x,y,d]=project(g.C,add(H.point(b.c,i),[0,1,0]),16/9)
         mark(c,[x*1280,y*720],.96*g.C.q*360/d,'#ffdf8c')
       }
    }
    if(t>35.66){
       c.save();c.globalAlpha=ease(t,35.66,36.38);matte(c,0,0,576,0,.83)
       c.fillStyle='#ffdfa1';c.font='600 67px KaiTi,serif';c.fillText('三鹭同归',114,346)
       c.font='23px SimSun,serif';c.fillText('三湾灯火，十次拨镜。',126,418);c.restore()
    }
    if(fade>0){c.fillStyle='rgba(11,27,32,'+fade+')';c.fillRect(0,0,1280,720)}
    c.restore()
 }
 return {swings,exit,cuts,solved,duration,shot,seal,mark,matte,overlay}
})()
const WaterSound=(()=>{
 const sr=48000,clamp=x=>Math.max(-1,Math.min(1,x))
 function recording(dur,seed=14731){
    let n=Math.trunc(sr*dur),data=[new Float32Array(n),new Float32Array(n)]
    function noise(){seed=seed*48271%2147483647;return seed/1073741824-1}
    function burst(start,time,pan,hz,q,attack,vol,drop=0){
       let off=Math.round(sr*start),count=Math.floor(sr*time),u=0,v=0
       let a=Math.sqrt(.5-.5*clamp(pan)),b=Math.sqrt(.5+.5*clamp(pan))
       for(let i=0;i<count;i++){
         let t=i/sr,f=2*Math.sin(Math.PI*hz*(1+drop*i/count)/sr)
         u+=f*v
         v+=f*(noise()-u-q*v)
         let samp=v*vol*Math.min(1,t/attack)*Math.exp(-5*i/count)*(1-i/count)
         let k=i+off
         for(let j=0;j<3;j++){
           let z=k+[0,1631,3294][j]
           if(z<0||z>=n)continue
           data[0][z]+=samp*(j===0?a:j===1?.17*b:.074*a)
           data[1][z]+=samp*(j===0?b:j===1?.15*a:.063*b)
         }
       }
    }
    function add(id,t=0,x=0){
       if(id==='mirror'){
         burst(t,.155,x,621,.25,.004,.31,-.14)
         burst(t+.041,.195,x,1297,.24,.002,.148,.21)
         burst(t+.206,.31,x,366,.14,.002,.354,-.09)
         burst(t+.218,.213,x,2531,.19,.003,.084)
       }else if(id==='lit'){
         for(let i=0;i<6;i++)burst(t+i*.051,.37,x,959+noise()*460,.24,.026,.067,.74)
         burst(t,.939,x,178,.41,.083,.184,1.48)
         burst(t+.12,.53,x,3311,.54,.077,.074,.36)
       }else if(id==='sail'){
         for(let i=0;i<14;i++){
           let y=i/14
           burst(t+.09+i*.164,.732,y*1.82-.93,467+noise()*213,.94,.106,.314,.77)
           burst(t+.18+i*.164,.568,y*1.82-.93,1538+noise()*772,.82,.096,.122,-.47)
         }
       }else if(id==='lake'){
         for(let i=-2;i<dur*2+1;i++){
           let k=i*.5,side=noise()
           burst(k,2.52,side,246,.88,.58,.362,.14)
           burst(k+.3,1.39,-side,1860,.83,.38,.063,.05)
           burst(k+.176,1+noise()*.46,side,770+306*noise(),.63,.10,.129,.67)
           if(noise()>.13)burst(k+.13,.15,-side,973+300*noise(),.18,.023,.059,1.6)
         }
       }
    }
    function finish(ambient=false){
      let peak=0,sum=0
      for(let ch of data)for(let [i,x] of ch.entries()){
        let s=Math.tanh(x*3.18)*Math.min(1,i/(ambient?5512:64),(n-i)/(ambient?13401:641))
        ch[i]=s;peak=Math.max(peak,Math.abs(s));sum+=s*s
      }
      return {data,sr,n,peak,rms:Math.sqrt(sum/(2*n))}
    }
    return {add,finish}
 }
 function preview(){
    let a=recording(39)
    a.add('lake')
    for(let part of Journey.cuts){
       for(let t of part.at)a.add('mirror',t)
       a.add('lit',part.at.at(-1)+.3,.56)
       a.add('sail',part.depart+.24)
    }
    return a.finish(true)
 }
 function live(){
    let ac=null,enabled=false,air,master,age=0
    function emit(key,x=0){
       if(!enabled)return
       let r=recording(({lake:18,mirror:.64,lit:1.36,sail:3.23})[key],14356+age++)
       r.add(key,0,x)
       let raw=r.finish(key==='lake')
       let b=ac.createBuffer(2,raw.n,sr)
       for(let j=0;j<2;j++)b.copyToChannel(raw.data[j],j)
       let node=ac.createBufferSource();node.buffer=b;node.connect(master)
       node.loop=key==='lake';node.start()
       if(node.loop)air=node
    }
    async function start(){
       if(!ac){ac=new AudioContext();master=ac.createGain();master.gain.value=.78;master.connect(ac.destination)}
       await ac.resume()
       enabled=true
       if(!air)emit('lake')
       master.gain.setTargetAtTime(.78,ac.currentTime,.025)
    }
    function stop(){
       enabled=false
       if(ac){master.gain.setTargetAtTime(0,ac.currentTime,.026);setTimeout(()=>{if(!enabled)ac.suspend()},190)}
    }
    return {emit,start,stop,get enabled(){return enabled}}
 }
 return {recording,preview,live}
})()
function flatBoat(canvas,b,scene){
 let {c,s,r}=b,w=canvas.width,h=canvas.height,d=Math.min(w/(c.w+2.49),h/4.4),mx=w*.5,my=h*.51
 let ctx=canvas.getContext('2d'),p=(x,z)=>[mx+d*(x-(c.w-1)*.5),my+d*(z-1)],tau=Math.PI*2
 const ink='#172c31',cream='#ffdfa3',cold='#86cbc4',maroon='#ba4b22'
 const circle=(x,y,r,col,pen=null,l=1)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);if(col){ctx.fillStyle=col;ctx.fill()}if(pen){ctx.lineWidth=l;ctx.strokeStyle=pen;ctx.stroke()}}
 function seg(path,col,width=2,dash=[]){
   ctx.beginPath()
   for(let [x,y] of path)ctx.lineTo(x,y)
   ctx.strokeStyle=col;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
 }
 const txt=(s,x,y,n,col=cream)=>{ctx.fillStyle=col;ctx.font='600 '+n+'px KaiTi,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,y)}
 ctx.fillStyle='#112e34';ctx.fillRect(0,0,w,h)
 ctx.save();ctx.lineJoin='round'
 for(let i=0;i<51;i++){
    let k=i*.83
    let a=Array.from({length:145},(_,j)=>[w*j/144,(i/50+.009*Math.sin(k+j/6)+.013*Math.cos(k*.444+j/9))*h])
    seg(a,i%4?'#214047':'#335759',.0064*d)
 }
 for(let j=0;j<3;j++)seg([p(-1,j),p(c.w,j)],'#82a8a5',.009*d,[d*.055,d*.051])
 for(let j=0;j<c.w;j++)seg([p(j,-.36),p(j,2.36)],'#729c98',.009*d,[d*.055,d*.051])
 for(let i=0;i<c.gears.length;i++){
   const pair=ReturnLight.pivot(c,i)
   if(pair.length===2){
     const points=pair.map(j=>p(...c.nodes[j]))
     seg(points,'#ab6d34',.085*d);seg(points,cream,.046*d,[d*.05,d*.05])
   }
 }
 let light=r.pts.map(v=>p(...v))
 ctx.shadowColor='#ffb450';ctx.shadowBlur=d*.081
 seg(light,'#fff0aa',.046*d)
 ctx.shadowBlur=0
 for(let i=1;i<light.length;i++){
   let [x1,y1]=light[i-1],[x,y]=light[i],l=Math.hypot(x-x1,y-y1)
   let a=(x+x1)*.5,v=(y+y1)*.5,f=(x-x1)*.094*d/l,g=(y-y1)*.094*d/l
   seg([[a-f*.61+g*.64,v-g*.61-f*.64],[a+f*.46,v+g*.46],[a-f*.61-g*.64,v-g*.61+f*.64]],cream,.029*d)
 }
 let centers=[]
 for(let [i,pos] of c.nodes.entries()){
   let [x,y]=p(...pos),seal=c.seals.includes(i),hot=!!(r.mask&1<<i),f=ReturnLight.bit(s,i)?1:-1
   centers.push([x/w,y/h,.453*d/h])
   if(seal)for(let j=0;j<10;j++){let a=tau*j/10;circle(x+.31*d*Math.cos(a),y+.31*d*Math.sin(a),d*.099,maroon)}
   circle(x,y,.316*d,ink,hot?cream:cold,.019*d)
   seg([[x-.255*d,y-.255*d*f],[x+.255*d,y+.255*d*f]],hot?cream:cold,.074*d)
   if(seal)txt('羽',x,y-.508*d,.21*d,'#ffb078')
 }
 let [x,y]=p(-1,c.from),[u,v]=p(c.w,c.to)
 circle(x,y,d*.33,ink,cream,.016*d);txt('灯',x,y,.328*d)
 circle(u,v,d*.346,r.reach?cream:ink,r.reach?maroon:cold,.024*d);txt('塔',u,v,.328*d,r.reach?ink:cream)
 if(r.reach)circle(u,v,d*.431,null,cream,.012*d)
 ctx.restore();return centers
}
const $=id=>document.getElementById(id)
function offer(name,data,mime='application/json'){
 let url=URL.createObjectURL(new Blob([typeof data==='string'?data:JSON.stringify(data,null,2)],{type:mime+';charset=utf-8'})),a=document.createElement('a')
 a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2500)
}
function keepShot(element,name){
 let a=document.createElement('a');a.download=name+'.png';a.href=element.toDataURL('image/png');a.click()
}
const H=ReturnLight,R=LightRun,K=Kite,J=Journey,audio=WaterSound.live()
let run=H.blank(),b=H.summary(run),phase='cover',turn=null,anim=null,mode='canal',fx,frame,spots=[],clue=-1,elapsed=1.22,then=0,rendered=0,serial=0
const colors=['一','二','三'],simplify=()=>mode==='plan',quiet=()=>$('pause').checked,terrain=$('lake'),chart=$('map')
$('pause').checked=matchMedia('(prefers-reduced-motion: reduce)').matches
const mark=(s='')=>{$('alert').textContent=s}
const clamp=x=>Math.max(0,Math.min(1,x))
function tell(i){
 let c=b.c,v=c.nodes[i],pair=H.pivot(c,H.group(c,i)),k=H.bit(b.s,i)
 let pos=['上','中','下'][v[1]]+'排第 '+(v[0]+1)+' 列'
 return pos+(c.seals.includes(i)?' 红羽镜':' 镜')+(k?' 左上到右下':' 左下到右上')+(b.r.mask&1<<i?' 已照亮':'')+(pair.length>1?' 联动 '+(pair.find(x=>x!==i)+1)+' 号镜':'')
}
function targets(){
 let parent=$('targets')
 if(phase!=='play'||anim){parent.hidden=true;return}
 parent.hidden=false
 if(parent.childElementCount!==b.c.nodes.length){
   parent.replaceChildren()
   b.c.nodes.forEach((pos,i)=>{
      let n=document.createElement('button');n.dataset.node=i
      n.onclick=ev=>{if(ev.detail<2)pick(i)}
      n.onpointerenter=()=>siblings(i)
      n.onpointerleave=()=>siblings(-1)
      n.onfocus=()=>siblings(i)
      n.onblur=()=>siblings(-1)
      n.onkeydown=event=>{
         let dir=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(event.key)
         if(dir<0)return
         event.preventDefault()
         let dx=[1,0,-1,0][dir],dz=[0,1,0,-1][dir]
         let best=Infinity,id=i
         for(let [j,q] of b.c.nodes.entries()){
            let x=q[0]-pos[0],z=q[1]-pos[1],t=x*dx+z*dz,p=Math.abs(x*dz-z*dx)
            let cost=t+3*p+p/(t||1)
            if(t>.01&&cost<best){best=cost;id=j}
         }
         parent.children[id].focus()
      }
      parent.append(n)
   })
 }
 let width=visible().clientWidth,height=visible().clientHeight
 for(let [i,j] of [...parent.children].entries()){
   let [x,y,r]=spots[i],q=Math.max(32,Math.min(height*r*2,.97*Math.min(...spots.map(([u,v],n)=>n===i?1e6:Math.hypot((x-u)*width,(y-v)*height)))))
   Object.assign(j.style,{width:q+'px',height:q+'px',left:(x*100)+'%',top:(y*100)+'%'})
   let name=(i+1)+' 号　'+tell(i)
   if(j.title!==name){j.title=name;j.setAttribute('aria-label',name)}
   j.classList.toggle('spot',clue===H.group(b.c,i))
 }
}
function siblings(id){
 let k=id<0?-1:H.group(b.c,id)
 for(let [i,n] of [...$('targets').children].entries())n.classList.toggle('pair',id>=0&&i!==id&&k===H.group(b.c,i))
}
function message(){
 if(phase!=='play')return
 let s=b.r.reach?(b.bonus?'红羽镜也亮了，纸鹭随船。':'塔亮了。再找一条经过红羽镜的路？'):
 ['拨动水上的镜子，让光照进右边的灯塔。','铜杆两头一同转。照过红羽镜，能带回一只纸鹭。','镜子的两面都能反光。'][b.index]
 if(b.steps&&!b.r.reach&&b.index===0)s='光去了'+b.r.exit+'边。每拨一次，镜子转四分之一圈。'
 if(clue>=0){
   let j=H.pivot(b.c,clue)[0]
   s='试试'+['上','中','下'][b.c.nodes[j][1]]+'排第 '+(b.c.nodes[j][0]+1)+' 列的镜子。'+(b.r.reach?'这次想把红羽也捎上。':'')
 }
 $('line').textContent=s
 let route=b.r.hits.map(k=>k+1).join('、')
 $('detail').textContent='拨镜 '+b.steps+' 次　·　纸鹭 '+b.score+' 只'+(b.r.reach?'　·　灯塔已亮':b.r.hits.length?'　·　光向'+b.r.exit+'离开':'')
 $('line').setAttribute('aria-label',s+' 经过镜号 '+route+'。'+$('detail').textContent)
}
function screen(){
  let cover=phase==='cover',end=phase==='end',play=phase==='play'
  $('card').hidden=!cover&&!end;$('card').className=end?'end':''
  $('chop').hidden=end;$('keep').hidden=!end
  $('closing').hidden=true;$('skip').hidden=phase!=='motion'
  $('control').hidden=!play
  $('where').textContent=cover?'':end?'泊岸':colors[b.index]+'　'+b.c.name
  $('headline').textContent=cover?'照归':['灯到空埠','一鹭引路','双鹭还乡','三鹭同归'][b.score]
  $('subtitle').textContent=cover?'借一盏灯，护一程船。':'三处灯火，'+b.total+' 次拨镜。'+(b.score===3?'灯落在水里，翅膀收进了纸里。':'还有 '+(3-b.score)+' 只纸鹭等在红羽镜旁。')
  $('start').textContent=cover?'解缆　→':'再走一回　→'
  $('go').hidden=!b.r.reach;$('go').textContent=b.index===2?'归岸　→':'行船　→'
  $('undo').disabled=$('again').disabled=!b.steps
  $('hint').hidden=!!b.bonus
  $('plan').disabled=!fx||phase==='motion'
  $('gear').disabled=phase==='motion'
  $('plan').textContent=simplify()?'看实景':'看简图'
  terrain.hidden=simplify();chart.hidden=!simplify()
  message()
}
function visible(){return simplify()?chart:terrain}
function resize(){
 let el=visible(),q=$('cheap').checked?.74:Math.max(el.clientWidth<630?1.53:1,Math.min(1.7,window.devicePixelRatio||1))
 let max=$('cheap').checked?958:1830,w=Math.max(310,Math.round(Math.min(max,el.clientWidth*q))),h=Math.round(w*el.clientHeight/Math.max(1,el.clientWidth))
 if(el.width!==w||el.height!==h){el.width=w;el.height=h}
}
function render(update=true){
 let o={open:phase==='cover'?0:1,lite:$('cheap').checked}
 if(phase==='end')Object.assign(o,J.exit(1))
 if(anim)Object.assign(o,anim.opts)
 if(turn)Object.assign(o,J.swings(turn.prev,turn.k,turn.f))
 if(simplify()){
    spots=flatBoat(chart,b,phase)
 }else{
    try{
       frame=fx.draw(b,quiet()?1.22:elapsed,o)
       spots=b.c.nodes.map((a,i)=>{
          let p=R.project(frame.C,K.add(H.point(b.c,i),[0,1,0]),frame.aspect)
          return [p[0],p[1],.468*frame.C.q/p[2]]
       })
    }catch(e){fail(e);return}
 }
 if(update)targets()
}
function fail(e){
 fx=null;mode='plan';$('pause').checked=true;turn=null
 if(anim){anim=null;phase='play'}
 mark('已改用简图，进度保留。'+String(e.message).slice(0,109))
 screen();resize();render()
}
function refresh(){screen();resize();render()}
function move(type){
 if(phase==='motion')return
 if(quiet()||simplify())return done(type)
 let focus=document.activeElement?.matches(':focus-visible')
 phase='motion';turn=null;anim={type,start:performance.now(),duration:type==='launch'?1270:3290,focus,opts:type==='launch'?{open:0}:J.exit(0)}
 if(type==='cross')audio.emit('sail')
 refresh()
}
function done(type){
 let focus=anim?.focus??document.activeElement?.matches(':focus-visible')
 anim=null;turn=null
 if(type==='cross'&&b.index===H.bays.length-1)phase='end'
 else{
   if(type==='cross')run=H.act(run,'next')
   b=H.summary(run);phase='play'
 }
 clue=-1;refresh()
 if(focus)(phase==='play'?$('targets').firstElementChild:$('start')).focus({preventScroll:true})
}
function pick(i){
 if(phase!=='play'||!Number.isInteger(i)||!b.c.nodes[i])return
 const k=H.group(b.c,i)
 if(b.steps>=512){mark('本湾已拨了 512 次。退一步或重摆后再继续。');return}
 let old=b
 run=H.act(run,k);b=H.summary(run);clue=-1;mark()
 turn=simplify()||quiet()?null:{k,prev:old,f:0,start:performance.now()}
 audio.emit('mirror',spots[i][0]*2-1)
 const id=++serial
 if(b.r.reach)setTimeout(()=>{if(id===serial&&phase==='play'&&b.r.reach)audio.emit('lit',.65)},turn?280:0)
 refresh()
}
function tick(now){
 let diff=then?now-then:0;then=now
 if(!document.hidden&&!$('notebook').open){
    if(!quiet())elapsed+=Math.min(diff*.001,.12)
    if(anim){
       let p=clamp((now-anim.start)/anim.duration)
       if(p===1)done(anim.type)
       else{
          anim.opts=anim.type==='launch'?{open:K.ease(p,0,1)}:J.exit(p)
          render(false)
       }
    }else if(turn){
       turn.f=clamp((now-turn.start)/304)
       if(turn.f>=1)turn=null
       render(false)
    }else if(!quiet()&&!simplify()&&now-rendered>1000/27){
       rendered=now;render(false)
    }
 }
 requestAnimationFrame(tick)
}
$('start').onclick=()=>{run=H.blank();b=H.summary(run);clue=-1;mark();move('launch')}
$('skip').onclick=()=>{if(anim)done(anim.type)}
$('go').onclick=()=>{if(phase==='play'&&b.r.reach)move('cross')}
function edit(k){
 if(phase!=='play')return
 run=H.act(run,k);b=H.summary(run);clue=-1;turn=null;serial++;mark();refresh()
}
$('undo').onclick=()=>edit('undo')
$('again').onclick=()=>edit('reset')
$('hint').onclick=()=>{
 if(phase!=='play'||b.bonus)return
 let s=H.table(b.c,b.s)
 clue=(b.r.reach?s.plus:s.best).path[0]??-1
 mark();render();message()
}
$('plan').onclick=()=>{if(!fx||phase==='motion')return;turn=null;mode=simplify()?'canal':'plan';refresh()}
$('sound').onclick=async()=>{
 try{
   if(audio.enabled)audio.stop()
   else await audio.start()
   $('sound').textContent=audio.enabled?'静音':'听水'
 }catch(e){mark('浏览器未能开启环境音。')}
}
$('pause').onchange=$('cheap').onchange=()=>{turn=null;refresh()}
$('gear').onclick=()=>{
 if(phase==='motion')return
 if(turn){turn=null;render()}
 $('journal').replaceChildren()
 for(let i=0;i<3;i++){
   let q=b.rows[i],p=document.createElement('p')
   for(let s of [colors[i]+'　'+H.bays[i].name,!q?'未到':(!q.r.reach?'灯未点亮':q.bonus?'点灯，带鹭':'塔已亮')+'　'+q.steps+' 次']){
     let span=document.createElement('span');span.textContent=s;p.append(span)
   }
   $('journal').append(p)
 }
 $('tech').textContent=simplify()?'简图与实景共用镜向和光路。':'镜件第 '+DeliveredMirror.revision+' 版　画面 '+terrain.width+' × '+terrain.height+'　水面倒影 '+frame.stats.reflections.join(' × ')
 $('notebook').showModal()
}
$('close').onclick=()=>$('notebook').close()
$('shot').onclick=()=>keepShot(visible(),'照归-'+b.c.name)
$('home').onclick=()=>{$('notebook').close();run=H.blank();b=H.summary(run);phase='cover';turn=null;clue=-1;mark();refresh()}
$('save').onclick=$('keep').onclick=()=>offer('照归-航记.json',run)
$('read').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 if(!f)return
 try{
    H.ok(f.size<=32000,'文件过大')
    let z=H.read(plainTable(await f.text(),32000))
    $('notebook').close();run=z;b=H.summary(run);phase='play';clue=-1;turn=null;mark();refresh()
 }catch(err){$('tech').textContent='未读入。'+String(err.message).slice(0,96)}
}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||$('notebook').open)return
 let id={m:'plan',z:'undo',h:'hint'}[e.key.toLowerCase()]
 if(id&&phase==='play'&&$('short').checked){e.preventDefault();$(id).click()}
 if(e.key==='Escape'&&anim)done(anim.type)
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&audio.enabled){audio.stop();$('sound').textContent='听水'}})
terrain.addEventListener('webglcontextlost',ev=>{ev.preventDefault();fail(Error('图形上下文已断开'))})
window.addEventListener('resize',refresh)
try{fx=LitCanal(terrain);refresh()}catch(e){fail(e)}
requestAnimationFrame(tick)
</script></body></html>
