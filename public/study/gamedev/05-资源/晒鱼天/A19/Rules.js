/* 晒鱼天. One roof number plus a cargo bit. No frame timing or canvas coupling. */
(function(api){
'use strict'
const names=['草窝','灯塔','鸽屋','鱼铺','晒台','红瓦','天井','花圃']
const lanes=[[0,1,'flat'],[1,2,'flat'],[2,3,'down'],[3,4,'down'],[4,5,'flat'],[5,0,'flat'],[1,5,'down'],[5,6,'down'],[4,7,'down'],[6,7,'flat']]
const edges=lanes.flatMap(([a,b,t])=>[[a,b,t],[b,a,t==='down'?'high':'flat']])
const at=s=>s%8, fed=s=>s>=8, goal=s=>s===8
const okPt=x=>Number.isInteger(x)&&x>=0&&x<8
function config(fish=3,board=null,climb=false){
 if(!okPt(fish)||fish===0||typeof climb!=='boolean')throw Error('鱼应在草窝以外的屋顶')
 if(board!==null&&(!Array.isArray(board)||board.length!==2||!board.every(okPt)||board[0]===board[1]))throw Error('跳板需要两个不同的屋顶')
 return {fish,board:board?[...board].sort((a,b)=>a-b):null,climb}
}
function options(c,s){
 if(goal(s))return []
 return names.flatMap((name,n)=>{
   const edge=edges.find(([a,b])=>a===at(s)&&b===n)
   let planked=c.board&&c.board.includes(at(s))&&c.board.includes(n)&&n!==at(s)
   if(!planked&&(!edge||(edge[2]==='high'&&fed(s)&&!c.climb)))return []
   return [{s:n+((fed(s)||n===c.fish)?8:0),n,name,via:planked?'board':edge[2]}]
 })
}
function walk(c,s,destination){
 let found=options(c,s).find(q=>q.n===destination)
 if(!found)throw Error('这一步不能走')
 return found.s
}
function bfs(starts,next){
 let dist=Array(16).fill(Infinity),pred=Array(16).fill(null),count=Array(16).fill(0),queue=[...starts]
 for(let u of starts){dist[u]=0;count[u]=1}
 for(let u of queue){
  for(let v of next[u]){
   if(dist[v]===Infinity){dist[v]=dist[u]+1;pred[v]=u;queue.push(v)}
   if(dist[v]===dist[u]+1)count[v]+=count[u]
  }
 }
 function path(s){
    if(dist[s]===Infinity)return []
    let p=[]
    while(s!==null){p.push(s);s=pred[s]}
    return p.reverse()
 }
 return {dist,queue,path,count}
}
function analyze(c){
 let choices=Array.from({length:16},(_,s)=>options(c,s).map(q=>q.s))
 let reversed=choices.map(()=>[])
 choices.forEach((to,u)=>to.forEach(v=>reversed[v].push(u)))
 let from=bfs([0],choices),back=bfs([8],reversed)
 let dead=from.queue.filter(s=>back.dist[s]===Infinity)
 let good=from.queue.filter(s=>back.dist[s]!==Infinity)
 let worst=from.queue.filter(fed).sort((x,y)=>back.dist[y]-back.dist[x])[0]
 let loss=[]
 for(let u of good)for(let v of choices[u])if(dead.includes(v))loss.push([u,v])
 let recovery=dead.length?Infinity:back.dist[worst]
 return {choices,from,back,dead,good,loss,worst,recovery,best:from.dist[8],ways:from.count[8],route:from.path(8),counter:dead.length?from.path(dead[0]):[],robust:dead.length===0}
}
function shortest(c,s){
 return analyze(c).back.path(s).reverse()
}
function replay(c,moves){
 let states=[0]
 if(!Array.isArray(moves)||moves.length>10000)throw Error('轨迹需在一万步内')
 for(let d of moves)states.push(walk(c,states.at(-1),d))
 return states
}
function transfer(value){
 if(!value||value.v!=='fish/1'||!Number.isInteger(value.fish)||typeof value.climb!=='boolean'||value.board===undefined)throw Error('请用「晒鱼天」导出的 JSON')
 let c=config(value.fish,value.board,value.climb),states=replay(c,value.moves)
 return {c,states}
}
function cases(){
 let boards=[null]
 for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)boards.push([a,b])
 let list=[]
 for(let i=1;i<=7;i++)for(let b of boards)for(let d of [false,true])list.push(config(i,b,d))
 return list
}
api.Roofs={names,lanes,edges,at,fed,goal,config,options,walk,bfs,analyze,shortest,replay,transfer,cases}
})(typeof module==='object'?module.exports:window)
