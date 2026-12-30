// Node 命令行演示。只读教材的单对称面 C 型数据子集。
const fs=require('node:fs'), path=require('node:path')
const input=fs.readFileSync(path.join(__dirname,'062-Exhibit.ies'),'ascii')
function read(text){
  let lines=text.trim().split(/\r?\n/), k=lines.findIndex(l=>l.trim()==='TILT=NONE')
  if(k<0 || !/^IESNA:LM-63-2002/.test(lines[0]))throw Error('unsupported header or tilt')
  const nums=lines.slice(k+1).join(' ').trim().split(/[\s,]+/).map(Number)
  let [n,lm,s,nv,nh,type,units]=nums
  if(!nums.every(Number.isFinite)||n!==1||lm!==-1||nh!==1||type!==1||units!==2||
    s<=0||!Number.isInteger(nv)||nv<2||nums.length!==13+nv+1+nv)throw Error('unsupported data')
  let a=nums.slice(13,13+nv), candela=nums.slice(14+nv).map(v=>s*v)
  if(nums[13+nv]!==0||a[0]!==0||a.at(-1)!==90||
     a.some((v,j)=>j&&v<=a[j-1])||candela.some(v=>v<0))throw Error('invalid angle or intensity')
  return t=>{
    if(t<0 || t>90)return 0
    let i=a.findIndex(u=>u>=t)
    if(i===0)return candela[0]
    const f=(t-a[i-1])/(a[i]-a[i-1])
    return candela[i-1]+f*(candela[i]-candela[i-1])
  }
}
const I=read(input)
const rad=Math.PI/180
let flux=0,n=10000
for(let j=0;j<n;j++){
  const t=(j+.5)*90/n
  flux+=I(t)*Math.sin(t*rad)*2*Math.PI*rad*90/n
}
console.log('lower hemisphere lm',flux.toFixed(3))
for (let x of [0,.35,.5,1,1.5,2,3]){
  let d=Math.hypot(2,x), angle=Math.atan2(x,2)/rad
  console.log('x',x,'deg',angle.toFixed(3),'cd',I(angle).toFixed(2),
              'lx',(I(angle)*2/d**3).toFixed(3))
}
const assert=require('node:assert/strict')
assert.equal(I(7.5),480)
assert.equal(I(90),0)
assert.throws(()=>read(input.replace('TILT=NONE','TILT=INCLUDE')))
assert.throws(()=>read(input.replace('19 1 1 2','19 2 1 2')))
