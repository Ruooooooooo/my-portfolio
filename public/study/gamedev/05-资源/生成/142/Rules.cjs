// Houdini lesson: independent reference for the table and heat propagation.
// Uses exact CH141 sizes as reference values, not Houdini's implementation of rand.
function table(stage=4,steps=4,slot=3,adjacent='slot'){
 const codes=[1,0,0,0,2,1,3,0,2,0,2,1],colors=['#cb5a36','#efab4c','#2a917e','#e7cc9a']
 let rows=codes.map((code,i)=>{
  let t=i/11
  return {id:i,addr:stage>=2?'East/L'+String(i).padStart(2,'0'):'—',
   x:1.2*i,y:stage>=2?4.2-.9*4*t*(1-t):4.2,mast:stage>=2&&i===slot,
   color:stage>=3?colors[code]:'#91aba7',code:stage>=3?code:null,heat:stage>=2&&i===0?1:0}
 })
 if(stage>=4)rows=rows.filter(r=>!r.mast)
 if(stage>=5)for(let k=0;k<steps;k++){
  const old=new Map(rows.map(o=>[o.id,o.heat]))
  rows=rows.map((o,i)=>({...o,heat:Math.max(o.heat,.7*(old.get(adjacent==='slot'?o.id-1:rows[i-1]?.id)??0))}))
 }
 return {rows,detail:{nslots:12,active_count:rows.filter(r=>r.heat>0).length,peak_heat:Math.max(...rows.map(o=>o.heat))}}
}
if(typeof module==='object')module.exports={table}
