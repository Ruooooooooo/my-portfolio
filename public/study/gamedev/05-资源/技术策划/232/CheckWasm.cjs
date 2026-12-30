const fs=require('node:fs'),path=require('node:path'),A=require('./Rules.cjs')
const bytes=fs.readFileSync(path.resolve(__dirname,'MoonKernel.wasm'))
const {perform}=new WebAssembly.Instance(new WebAssembly.Module(bytes),{}).exports
let n=0
for(let i=0;i<19683;i++){
 let z=A.start()
 for(let k=0,t=i;k<9;k++,t=Math.floor(t/3)){
  let s=A.step(z,'ab.'[t%3],false)
  let v=s.mask|s.lit<<2|s.n<<3|s.open<<5|s.raised<<6|s.steps<<7|s.loops<<16
  let val=perform(i,k+1)
  if(v!==val)throw Error([i,k,v,val].join(','))
  n++
 }
}
console.log(n,'steps JS == compiled C++ WebAssembly')
