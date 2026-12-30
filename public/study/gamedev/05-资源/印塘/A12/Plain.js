// This fallback also serves as a readable JS version for comparison.
function PondJS(){
 let w=0,h=0,b=[]
 const d=[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]]
 const spin=a=>(a&0x77)*2+(a&0x88)/8
 const valid=(x,y)=>x>=0&&x<w&&y>=0&&y<h
 function classify(m){
   if(!Number.isInteger(m)||m<0||m>255)return -2
   let n=m&15
   for(let [a,b] of [[3,16],[6,32],[12,64],[9,128]])if((n&a)===a)n|=m&b
   let t=Math.min(n,spin(n),spin(spin(n)),spin(spin(spin(n))))
   let r=0,x=t;while(x!==n){x=spin(x);r++}
   return m+(n<<8)+(t<<16)+(r<<24)
 }
 function init(x,y){
   if(!Number.isInteger(x)||!Number.isInteger(y)||x<1||x>64||y<1||y>48)return 0
   w=x;h=y;b=Array(w*h).fill(0);return 1
 }
 function toggle(x,y){if(!valid(x,y))return 0;b[x+w*y]^=1;return 1}
 function read_cell(x,y){
   if(!valid(x,y))return -2
   if(!b[x+y*w])return -1
   let m=0
   for(let [k,[i,j]] of d.entries())if(valid(x+i,y+j)&&b[x+i+w*(y+j)])m|=1<<k
   return classify(m)
 }
 return {init,toggle,read_cell,classify}
}
function StartPond(){
 try{
   const bytes=Uint8Array.from(atob(PondBinary),x=>x.charCodeAt(0))
   const instance=new WebAssembly.Instance(new WebAssembly.Module(bytes))
   if(instance.exports.classify(17)!==65809)throw Error('unexpected code')
   return {kind:'C++17 · WebAssembly',api:instance.exports}
 }catch{ return {kind:'JavaScript 兼容实现',api:PondJS()} }
}
if(typeof module!=='undefined')module.exports=PondJS
