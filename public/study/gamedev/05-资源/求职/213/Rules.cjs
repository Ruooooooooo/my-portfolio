const EchoWard=(()=>{
 const before=["###################","#...#....#...#...*#","#......B.b...#.#..#","#.####...#.#.#.##d#","#......#.#.#..##D.#","###a######.#####b##","#...#....#........#","#.###.##.####.###.#","#..A...#.#....#...#","#.###..#.c.####.C.#","#.S....#.#...L....#","#......#.#....#...#","###################"],W=19,H=13
 const d={U:[0,-1],R:[1,0],D:[0,1],L:[-1,0],E:[0,0]},keys=Object.keys(d),word={U:'北',L:'西',D:'南',R:'东',E:'留影'}
 const list={before:'初稿',fixed:'增补回板',cut:'开边道',free:'回门常开'}
 function place(m,x,y,t){let z=m.slice();z[y]=z[y].slice(0,x)+t+z[y].slice(x+1);return z}
 function plan(v='fixed'){
  if(!Object.hasOwn(list,v))throw Error('不存在的版')
  return v==='before'?before.slice():v==='cut'?place(before,17,5,'.'):v==='fixed'?place(before,17,4,'B'):place(place(before,17,4,'B'),9,9,'.')
 }
 function parse(m){
  if(!Array.isArray(m)||m.length!==H||m.some((r,j)=>typeof r!=='string'||r.length!==W||!/^[.#*SLABCDabcd]+$/.test(r)||r[0]!=='#'||r[W-1]!=='#'||(j===0||j===H-1)&&r!==('#'.repeat(W))))throw Error('要求 19×13 有墙边界')
  let t=m.join('')
  for(let c of 'SL*')if(t.split(c).length!==2)throw Error(c+' 需要且只能有一个')
  return m.slice()
 }
 function start(m){
  let i=m.join('').indexOf('S');return {x:i%W,y:Math.floor(i/W),seal:'-',lamp:false,pearl:false}
 }
 const key=s=>[s.x,s.y,s.seal,+s.lamp,+s.pearl].join(',')
 const won=(m,s)=>m[s.y][s.x]==='S'&&s.lamp
 function change(m,s,a){
  if(!Object.hasOwn(d,a))throw Error('指令错误')
  let fail=note=>({s,note,accepted:false})
  if(won(m,s))return fail('已交灯')
  let x=s.x+d[a][0],y=s.y+d[a][1],t=m[y][x],u={...s,x,y}
  if(a==='E'){
   if(!'ABCD'.includes(t))return fail('要站在大写板上留影')
   if(t===s.seal)return fail('这里的影子还在')
   u.seal=t;return {s:u,accepted:true,note:'影子改守 '+t+'，只通小写 '+t.toLowerCase()}
  }
  if(t==='#')return fail('前面是墙')
  if('abcd'.includes(t)&&t!==s.seal.toLowerCase())return fail('需要 '+t.toUpperCase()+' 板')
  let note='向'+word[a]
  if(t==='L'&&!u.lamp){u.lamp=true;note='取到主灯，送回 S'}
  if(t==='*'&&!u.pearl){u.pearl=true;note='带上珍珠'}
  if(won(m,u))note='交灯完成'
  return {s:u,accepted:true,note}
 }
 function run(map,sequence){
  let m=parse(map)
  if(typeof sequence!=='string'||sequence.length>1000||/[^URDLE]/.test(sequence))throw Error('指令上限 1000，仅 URDLE')
  let s=start(m),steps=[{s,note:'去 L 拿灯，带回 S。珍珠可选。',key:''}]
  for(let k of sequence){let q=change(m,s,k);s=q.s;steps.push({...q,key:k})}
  return {map:m,s,steps,sequence,win:won(m,s)}
 }
 function graph(m){
  m=parse(m)
  const nodes=[],index=new Map(),out=[],back=[]
  function put(s,route){
   let k=key(s);if(index.has(k))return index.get(k)
   let i=nodes.length;index.set(k,i);nodes.push({s,route});out.push([]);back.push([]);return i
  }
  put(start(m),'');let goals=[],all=[]
  for(let i=0;i<nodes.length;i++){
   let {s,route}=nodes[i]
   if(won(m,s)){goals.push(i);if(s.pearl)all.push(i);continue}
   for(let a of keys){
    let q=change(m,s,a)
    if(!q.accepted)continue
    let j=put(q.s,route+a)
    out[i].push([a,j]);back[j].push([a,i])
   }
  }
  function solve(seeds){
   let open=seeds.slice(),routes=new Array(nodes.length).fill(null)
   for(let i of seeds)routes[i]=''
   for(let n=0;n<open.length;n++){
    let i=open[n]
    for(let [a,j] of back[i])if(routes[j]===null){
      open.push(j);routes[j]=a+routes[i]
    }
   }
   return routes
  }
  let routes=solve(goals),bonus=solve(all),dead=nodes.filter((v,i)=>routes[i]===null)
  let edges=[]
  nodes.forEach((v,i)=>{
   if(routes[i]===null)return
   for(let [a,j] of out[i])if(routes[j]===null)edges.push({s:v.s,route:v.route+a,key:a,to:nodes[j].s})
  })
  let stats={states:nodes.length,passed:goals.length,bonus:all.length,dead:dead.length,edges:edges.length,first:dead[0]?.route??null,main:routes[0],both:bonus[0]}
  return {nodes,index,out,back,routes,bonus,dead,edges,stats}
 }
 function read(x){if(!x||x.version!=='echo-1')throw Error('未知记录')
  return run(x.map,x.sequence)}
 const save=(r,origin='设计者走查')=>({version:'echo-1',origin,map:r.map,sequence:r.sequence})
 return {W,H,d,keys,word,list,place,parse,plan,key,start,won,change,run,graph,read,save}
})()
if(typeof module!=='undefined')module.exports=EchoWard
