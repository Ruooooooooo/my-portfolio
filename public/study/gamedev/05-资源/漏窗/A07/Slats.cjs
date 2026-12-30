// 漏窗 | 长度用米，s 是有符号的光线斜率。无纹素离散，所有窗口做长度积分。
function aperture(hideNear=false,height=.4){
 const beams=[[-2.48,-2.20,2.5],[-1.62,-1.04,.58],[-.5,.5,2.5],[1.08,1.29,.4],[1.64,1.92,2.50],[2.18,2.32,1.22]]
 if(!hideNear)beams.push([-.25,.25,height])
 // 从上方垂直看，同一坐标只保留最靠近灯的那一层。高度最大等价于深度最小。
 const end=[...new Set(beams.flatMap(([l,r])=>[l,r]))].sort((a,b)=>a-b)
 const single=[]
 for(let i=0;i<end.length-1;i++){
   let l=end[i],r=end[i+1],z=0
   for(let [a,b,h] of beams)if(a<=l&&b>=r)z=Math.max(z,h)
   if(!z)continue
   let j=single.at(-1)
   if(j&&j[1]===l&&j[2]===z)j[1]=r
   else single.push([l,r,z])
 }
 return {beams,single}
}
function rays(scene,x,w){
 const cuts=[]
 for(let [l,r,h] of scene.beams){
   const a=Math.max(-w,(l-x)/h),b=Math.min(w,(r-x)/h)
   if(a<b)cuts.push([a,b])
 }
 cuts.sort((a,b)=>a[0]-b[0])
 let prev=-w,out=[]
 for(let [a,b] of cuts){
   if(a>prev)out.push([prev,a])
   prev=Math.max(prev,b)
 }
 if(prev<w)out.push([prev,w])
 return out
}
function average(scene,x,R){
 let occ=0,sum=0,square=0
 for(let [l,r,h] of scene.single){
   let length=Math.max(0,Math.min(x+R,r)-Math.max(x-R,l))
   occ+=length;sum+=length*h;square+=length*h*h
 }
 // 使用高度 H，接收面 H=0。单侧界 P(H<=0)<=1-(E[H])²/E[H²]。
 return {lit:Math.max(0,1-occ/(2*R)),height:occ>0?sum/occ:0,m1:sum/(2*R),m2:square/(2*R),
         bound:square?Math.max(0,1-sum*sum/(2*R*square)):1}
}
function eval7(scene,x,w){
 let open=rays(scene,x,w),exact=open.reduce((s,[l,r])=>s+(r-l),0)/(2*w)
 let hard=Number(!scene.single.some(([l,r])=>x>=l&&x<=r))
 let fixed=average(scene,x,.56),search=average(scene,x,w*2.5)
 let radius=search.height*w,pcss=radius?average(scene,x,radius).lit:1
 return {open,exact,hard,pcf:fixed.lit,pcss,radius,box:search.lit,vsm:search.bound,search}
}
if(typeof module!=='undefined')module.exports={aperture,rays,average,eval7}
