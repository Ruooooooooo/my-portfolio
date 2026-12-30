// Deterministic headless tests for the actual rules, plus a replay check.
const assert=require('node:assert/strict'),fs=require('node:fs')
const R=require('./Roll.js').Darkroom
const E=(op,args={})=>({op,...args})
function check(s,e){
  let snap=JSON.stringify(s), r=R.step(s,e)
  assert.equal(JSON.stringify(s),snap)
  R.test(r.state)
  let a=R.film(s),b=R.film(r.state)
  if(['hit','miss','restored'].includes(r.code))assert.equal(b,a-1)
  else if(r.code==='refunded')assert.equal(b,a+1)
  else if(r.code!=='restart')assert.equal(b,a)
  if(s.open!==null&&!['close','cancel','refund'].includes(e.op))assert.equal(r.state,s)
  if(e.op==='cancel'&&s.open===null)assert.deepEqual(r.state.installed,s.installed)
  if(e.op==='aim'&&s.preview)assert.equal(s.installed,r.state.installed)
  return r
}
function replay(doc){
  assert.equal(doc.schema,'letter/1')
  let s=R.init(),prev=-1
  for(const a of doc.events){
    assert.ok(Number.isFinite(a.ms)&&a.ms>=prev);prev=a.ms
    let r=check(s,a.event)
    assert.equal(r.code,a.code);s=r.state
    assert.deepEqual(R.short(s),a.after)
  }
  console.log('replayed',doc.events.length,'events. Next task',R.task(s),'film',R.film(s))
  return s
}
if(require.main===module&&process.argv[2])replay(JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\ufeff/,'')))
else if(require.main===module){
  const A=(s,e)=>check(s,e).state
  let s=R.init()
  const apply=(op,o={},expected)=>{
    let r=check(s,E(op,o));if(expected)assert.equal(expected,r.code)
    s=r.state
  }
  // A failed photograph remains until explicitly returned.
  apply('shoot',{},'miss');apply('shoot',{},'review-first')
  apply('refund',{id:9},'stale');apply('close')
  apply('inspect',{index:0});apply('refund',{id:1},'refunded');apply('undo',{},'restored')
  apply('undo',{},'expired');apply('reset')
  for(let [mm,x,y,k] of [[70,1031,325,0],[210,1060,357,1],[35,800,450,2]]){
     let old=R.short(s)
     apply('try',{mm});apply('aim',{x,y})
     apply('shoot',{},'preview-first')
     apply('cancel');assert.deepEqual(R.short(s),old)
     apply('try',{mm});apply('aim',{x,y});apply('mount')
     apply('shoot',{},'hit')
     assert.equal(s.open,k)
     apply('close')
  }
  assert.equal(R.task(s),-1)
  apply('shoot',{},'full');apply('inspect',{index:1})
  let id=s.slots[1].id
  apply('refund',{id})
  assert.equal(R.task(s),1);apply('undo');assert.equal(R.task(s),-1)
  apply('reset');apply('shoot');apply('refund',{id:1},'stale');apply('cancel')
  apply('shoot');apply('close');apply('shoot');apply('close')
  apply('shoot',{},'full');assert.equal(R.task(s),0)
  apply('inspect',{index:1});apply('refund',{id:s.slots[1].id});apply('shoot');apply('close');apply('undo',{},'expired')
  // Regression. 140 mm covers 225 px vertically. The topmost centre is y=112.5.
  for(let mm of R.lenses)for(let x of [-10,1609])for(let y of [-10,935]){
     let a=R.lens(mm,x,y)
     assert.deepEqual(R.lens(mm,a.x,a.y),a)
  }
  // A second, direct interval test on the integer aim grid.
  let grid=[]
  let visits=0
  for(let task=0;task<3;task++){
    let q=R.briefs[task],[l,t,r,b]=q.bounds
    for(let m of R.lenses){
       let count=0
       for(let x=0;x<=1600;x+=5)for(let y=0;y<=900;y+=5){
          let v=R.lens(m,x,y),a=R.examine(v,task)
          let ok=(r-l)*m>=q.share*56000&&v.x<=l+28000/m&&v.x>=r-28000/m&&v.y<=t+15750/m&&v.y>=b-15750/m
          assert.equal(a.ok,ok)
          if(a.ok)count++
          visits++
       }
       grid.push([task,m,count])
       assert.equal(count>0,m===[70,210,35][task])
    }
  }
  console.log('aim checks',visits,grid)
  // Seeded event sequences. These are robustness tests, not participants.
  let seed=914982
  function pick(v){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return v[seed%v.length]}
  let hist={}
  s=R.init()
  for(let i=0;i<100000;i++){
    let x=pick([-400,50,200,900,1070,1940]),y=pick([730,522,351,30,896,1200,0])
    let op=pick(['shoot','close','refund','try','aim','mount','cancel','inspect','undo','aim','try','shoot','shoot','cancel','refund','try','cancel','bad','reset'])
    let r=check(s,{op,x,y,index:pick([0,1,2,-1,4]),mm:pick([35,70,140,210,0]),id:pick([s.slots[s.open]?.id,-2,0])})
    hist[r.code]=(hist[r.code]||0)+1;s=r.state
  }
  console.log(hist)
  assert.ok(hist.refunded>10&&hist.mounted>100&&hist.stale>10)
  console.log('100000 synthetic events passed')
}
module.exports={replay}
