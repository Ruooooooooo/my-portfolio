const a=require('node:assert/strict'),fs=require('node:fs'),C=require('./Beats.cjs')
let n=0
for(let k=0;k<3;k++){
  let v=C.make(k),sheet=C.clock(v)
  a.deepEqual(require('./Read-'+k+'.json'),v)
  a.equal(fs.readFileSync(__dirname+'/Read-'+k+'.srt','utf8').replace(/^\uFEFF/,'').trim().replace(/\r/g,''),C.srt(v).trim().replace(/\r/g,''))
  a.equal(sheet.ms,[12700,16300,14000][k])
  let prev=0
  for(let t=0;t<=sheet.ms;t++){
     let p=C.pose(sheet,t)
     a(p.b.from<=t&&p.b.end>t||t===sheet.ms);a.equal(p.waiting,t<p.b.start)
     if(t>0)a(Math.abs(prev-p.x)<2)
     prev=p.x;n++
  }
  let b=v.beats[0]
  a.throws(()=>C.edit(v,0,{...b,who:k?'Y':'P'}))
  a.throws(()=>C.edit(v,0,{...b,wait:-1}))
  a.throws(()=>C.edit(v,0,{...b,line:'<video>'}))
}
let fam=C.make(1),silent=C.edit(fam,3,{...fam.beats[3],line:''})
a.equal(C.clock(silent).ms,16300)
a(!C.srt(silent).includes('给我也洗一张'))
a(C.srt(silent).includes('00:00:11,100'))
a.equal(C.pose(C.clock(fam),8430).x,1032)
a.equal(C.pose(C.clock(fam),8999).line,'')
a.equal(C.pose(C.clock(fam),9000).line,'给我也洗一张。')
console.log(n+' timeline samples verified')
