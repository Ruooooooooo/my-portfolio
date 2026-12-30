function flatBoat(canvas,b,scene){
 let {c,s,r}=b,w=canvas.width,h=canvas.height,d=Math.min(w/(c.w+2.49),h/4.4),mx=w*.5,my=h*.51
 let ctx=canvas.getContext('2d'),p=(x,z)=>[mx+d*(x-(c.w-1)*.5),my+d*(z-1)],tau=Math.PI*2
 const ink='#172c31',cream='#ffdfa3',cold='#86cbc4',maroon='#ba4b22'
 const circle=(x,y,r,col,pen=null,l=1)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);if(col){ctx.fillStyle=col;ctx.fill()}if(pen){ctx.lineWidth=l;ctx.strokeStyle=pen;ctx.stroke()}}
 function seg(path,col,width=2,dash=[]){
   ctx.beginPath()
   for(let [x,y] of path)ctx.lineTo(x,y)
   ctx.strokeStyle=col;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
 }
 const txt=(s,x,y,n,col=cream)=>{ctx.fillStyle=col;ctx.font='600 '+n+'px KaiTi,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,y)}
 ctx.fillStyle='#112e34';ctx.fillRect(0,0,w,h)
 ctx.save();ctx.lineJoin='round'
 for(let i=0;i<51;i++){
    let k=i*.83
    let a=Array.from({length:145},(_,j)=>[w*j/144,(i/50+.009*Math.sin(k+j/6)+.013*Math.cos(k*.444+j/9))*h])
    seg(a,i%4?'#214047':'#335759',.0064*d)
 }
 for(let j=0;j<3;j++)seg([p(-1,j),p(c.w,j)],'#82a8a5',.009*d,[d*.055,d*.051])
 for(let j=0;j<c.w;j++)seg([p(j,-.36),p(j,2.36)],'#729c98',.009*d,[d*.055,d*.051])
 for(let i=0;i<c.gears.length;i++){
   const pair=ReturnLight.pivot(c,i)
   if(pair.length===2){
     const points=pair.map(j=>p(...c.nodes[j]))
     seg(points,'#ab6d34',.085*d);seg(points,cream,.046*d,[d*.05,d*.05])
   }
 }
 let light=r.pts.map(v=>p(...v))
 ctx.shadowColor='#ffb450';ctx.shadowBlur=d*.081
 seg(light,'#fff0aa',.046*d)
 ctx.shadowBlur=0
 for(let i=1;i<light.length;i++){
   let [x1,y1]=light[i-1],[x,y]=light[i],l=Math.hypot(x-x1,y-y1)
   let a=(x+x1)*.5,v=(y+y1)*.5,f=(x-x1)*.094*d/l,g=(y-y1)*.094*d/l
   seg([[a-f*.61+g*.64,v-g*.61-f*.64],[a+f*.46,v+g*.46],[a-f*.61-g*.64,v-g*.61+f*.64]],cream,.029*d)
 }
 let centers=[]
 for(let [i,pos] of c.nodes.entries()){
   let [x,y]=p(...pos),seal=c.seals.includes(i),hot=!!(r.mask&1<<i),f=ReturnLight.bit(s,i)?1:-1
   centers.push([x/w,y/h,.453*d/h])
   if(seal)for(let j=0;j<10;j++){let a=tau*j/10;circle(x+.31*d*Math.cos(a),y+.31*d*Math.sin(a),d*.099,maroon)}
   circle(x,y,.316*d,ink,hot?cream:cold,.019*d)
   seg([[x-.255*d,y-.255*d*f],[x+.255*d,y+.255*d*f]],hot?cream:cold,.074*d)
   if(seal)txt('羽',x,y-.508*d,.21*d,'#ffb078')
 }
 let [x,y]=p(-1,c.from),[u,v]=p(c.w,c.to)
 circle(x,y,d*.33,ink,cream,.016*d);txt('灯',x,y,.328*d)
 circle(u,v,d*.346,r.reach?cream:ink,r.reach?maroon:cold,.024*d);txt('塔',u,v,.328*d,r.reach?ink:cream)
 if(r.reach)circle(u,v,d*.431,null,cream,.012*d)
 ctx.restore();return centers
}
