const Marsh=(()=>{
 const X=-39,Z=-5,W=51,H=41,N=W*H
 const seq=[-180,-170,-140,-105,-75,-50,-40,-50,-75,-105,-140,-170]
 function cell(x,z){return (z-Z)*W+x-X}
 function where(i){return [X+i%W,Z+Math.floor(i/W)]}
 function terrain(open){
  let h=[],kind=[]
  for(let i=0;i<N;i++){
   let [x,z]=where(i),bed=24-8.5*z+16*Math.sin(.6*x+.14*z)+12*Math.cos(.57*z),what='silt'
   if(x<-32&&z<19){bed+=Math.max(0,(-32-x)*21+(12-z)*5);what='rock'}
   if(x>=-11){bed=z<=15?0:-200-7*(z-16);what=z<=15?'quay':'channel'}
   if(x===-12&&z<=15){bed=24;what='wall'}
   if(x>=-31&&x<=-19&&z>=7&&z<=15){
    if(x===-31||x===-19||z===7||z===15){bed=20;what='bank'}
    else{bed=-130+1.5*(x+25)**2+2*(z-11)**2;what='hollow'}
   }
   if(x===-25&&z>=15&&z<=23&&(open||z>15)){bed=-80-(z-15)*12;what='cut'}
   if(x===-25&&z>23)bed=Math.min(-176,bed)
   h.push(Math.round(bed));kind.push(what)
  }
  return {h,kind,open}
 }
 function flood(t,level){
  let {h}=t,isWet=new Uint8Array(N),q=[]
  const enter=i=>{if(!isWet[i]&&h[i]<=level){isWet[i]=1;q.push(i)}}
  for(let i=N-W;i<N;i++)enter(i)
  for(let a=0;a<q.length;a++){
   let i=q[a]
   if(i>=W)enter(i-W)
   if(i<N-W)enter(i+W)
   if(i%W!==0)enter(i-1)
   if(i%W<W-1)enter(i+1)
  }
  return isWet
 }
 function make(open=false,level=-75){
  const t=terrain(open),wet=Array.from(flood(t,level)),visits=new Array(N).fill(0)
  for(let j of seq)flood(t,j).forEach((m,i)=>visits[i]+=m)
  let cells=t.h.map((h,i)=>{
   let [x,z]=where(i),kind=t.kind[i],hits=visits[i]
   let band=kind==='quay'||kind==='wall'?'built':kind==='rock'&&h>0?'rock':hits>=10?'bed':hits>=6?'mud':hits>0?'edge':h<=level?'closed':'dry'
   let site=hits>=2&&hits<=5&&kind==='silt'
   let lane=x>-15||Math.abs(x+25)<2||z>20
   return {x,z,h,kind,wet:!!wet[i],below:h<=level,hits,band,site,place:site&&!lane}
  })
  return {open,level,tide:seq,cells}
 }
 function summary(m){
  let c=m.cells,n=filter=>c.filter(filter).length
  return {wet:n(s=>s.wet),wrong:n(s=>s.below&&!s.wet),inside:n(s=>s.kind==='hollow'&&s.wet),site:n(s=>s.site),place:n(s=>s.place)}
 }
 return {X,Z,W,H,N,seq,cell,where,terrain,flood,make,summary}
})()
if(typeof module!=='undefined')module.exports=Marsh
