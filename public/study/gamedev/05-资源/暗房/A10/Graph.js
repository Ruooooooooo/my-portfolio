// This is a deliberately small, serial, one-writer model. It is not UE source.
// Each tuple describes a pass, all its reads, all its full-image writes and a label.
// The screen and held outputs keep their resources alive through step 6 and 7.
function ContactSheet(){
 const passes=[
 ['A','','CS','画场景'],
 ['B','','T','画标记'],
 ['C','ST','M','判金边'],
 ['D','M','H','横向晕开'],
 ['E','CMH','L','竖向合成'],
 ['F','TM','X','检查遮挡']
 ]
 const caption={C:'原色',S:'场景深度',T:'选中层',M:'细金边',H:'横向光晕',L:'成片',X:'检查图'}
 function schedule(screen='L',hold='',force=false,steps=passes){
   const owner=new Map()
   for(const [j,[p,read,write]] of steps.entries()){
     if(!write)throw Error('missing output '+p)
     for(const x of read)if(!owner.has(x))throw Error('read before write '+x)
     for(const x of write){
       if(owner.has(x))throw Error('second writer '+x)
       owner.set(x,j)
     }
   }
   if(!owner.has(screen)||[...hold].some(k=>!owner.has(k)))throw Error('unknown output')
   const live=new Set(),life={}
   function visit(j){
     if(live.has(j))return
     live.add(j)
     for(const x of steps[j][1])visit(owner.get(x))
   }
   visit(owner.get(screen))
   for(let pin of hold)visit(owner.get(pin))
   if(force){const f=steps.findIndex(p=>p[0]==='F'); if(f<0)throw Error('missing pass F'); visit(f)}
   const slots=[],usage=Array(steps.length+2).fill(0)
   for(const [x,j] of owner)if(live.has(j)){
     let uses=[]
     for(const k of live)if(steps[k][1].includes(x))uses.push(k)
     if(screen===x)uses.push(steps.length)
     if(hold.includes(x))uses.push(steps.length+1)
     const end=Math.max(j,...uses)
     // Inputs and outputs of the same operation overlap.
     let slot=slots.findIndex(last=>last<j)
     if(slot<0)slot=slots.length
     slots[slot]=end
     for(let t=j;t<=end;t++)usage[t]++
     life[x]={j,end,slot,uses:uses.sort((a,b)=>a-b)}
   }
   return {active:[...live].sort((a,b)=>a-b),life,usage,peak:Math.max(...usage),slots:slots.length,screen,hold,force}
 }
 return {caption,passes,schedule}
}
if(typeof module!=='undefined')module.exports=ContactSheet
