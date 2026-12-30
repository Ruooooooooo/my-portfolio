function azureHill(){
 const b=document.createElement('canvas');b.width=6144;b.height=1280
 let c=b.getContext('2d'),W=b.width,H=b.height
 const sin=Math.sin,cos=Math.cos,pi=Math.PI,T=pi*2
 let k=319280,r=()=>{k=16807*k%2147483647;return k/2147483647}
 function grad(y,v,...cols){let g=c.createLinearGradient(0,y,0,v);cols.forEach((q,i)=>g.addColorStop(i/(cols.length-1),q));return g}
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function el(x,y,w,h,f,line=null,n=1){
   c.beginPath();c.ellipse(x,y,w,h,0,0,T)
   if(f){c.fillStyle=f;c.fill()}
   if(line){c.strokeStyle=line;c.lineWidth=n;c.stroke()}
 }
 function path(p,col,line,n=1){
   c.beginPath()
   for(let [x,y] of p)c.lineTo(x,y)
   if(col){c.closePath();c.fillStyle=col;c.fill()}
   if(line){c.strokeStyle=line;c.lineWidth=n;c.stroke()}
 }
 rect(0,0,W,H,grad(118,1052,'#0c1e32','#123951','#246979','#dc9262','#ffd58c'))
 for(let i=0;i<3100;i++){
   let x=W*r(),y=800*r(),a=.247+1.16*r()
   el(x,y,a,a,'#ffe3b994')
   if(i%69===0){rect(x-4,y-.4,8,.81,'#f8c772');rect(x-.4,y-4,.81,8,'#fade93')}
 }
 function cloud(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s)
    for(let sign of [-1,1]){
       c.save();c.scale(sign,1)
       let p=new Path2D('M-12 0 C17 -68 67 -49 72 -20 C98 -51 145 -40 137 -7 C135 7 111 8 110 0 C99 24 137 24 164 20 Q247 23 283 36 L75 36 Q-66 38 -12 0')
       c.fillStyle='#f1b8752b';c.fill(p)
       c.lineWidth=2;c.strokeStyle='#ffe3a087';c.stroke(p)
       for(let t of [12,19,26])rect(37,t,70+t*2,1.4,'#fcebb559')
       c.restore()
    }
    c.restore()
 }
 for(let j=0;j<44;j++)cloud(r()*W,536+r()*374,.18+.833*r())
 for(let [x,y] of [[W*.5-112,858],[W*.5-2120,857],[W*.5+1732,798]]){
    let h=c.createRadialGradient(x,y,0,x,y,289)
    h.addColorStop(0,'#ffefb5ee');h.addColorStop(.54,'#ffc96f67');h.addColorStop(1,'#efb18300')
    rect(x-291,y-291,582,582,h)
    el(x,y,83,83,'#fff0b4')
    for(let j of [91,105,127])el(x,y,j,j,null,'#ffe5a297',1.5)
    for(let j=0;j<72;j++) {
      let t=j*T/72
      path([[x+91*cos(t),y+91*sin(t)],[x+(j%3?99:113)*cos(t),y+(j%3?99:113)*sin(t)]],null,'#ffeca6',.63)
    }
    for(let j=0;j<372;j++){
       let u=r()*175-87,v=r()*153-76
       if(u*u+v*v>7190)continue
       rect(x+u,y+v,4*r()+1,.93,'#bd7d4a44')
    }
 }
 for(let j=0;j<3;j++){
  let p=[],off=947+j*58
  for(let x=0;x<=W;x+=2){
    let v=x*T/W
    let wave=57*sin(v*16+j)*sin(v*7+j*.7)+31*cos(v*41+j*.71)+14*cos(v*83+j)+9*sin(v*136+j*.47)+3.3*sin(v*347)+r()*2
    let low=Math.max(.25,1-.75*Math.exp(-((x-W*.5+112)**2)/51033))
    p.push([x,off+wave*low])
  }
  path([...p,[W,H],[0,H]],grad(off-84,off+110,...[['#ae745b','#edb979'],['#506978','#eb9c6b'],['#224756','#846758']][j]),'#fed09077',1.8)
  for(let offset=0;offset<5;offset++){
    path(p.map(([x,y])=>[x-offset*3,y+4.3*(offset+1)]),null,'#ffe99246',.9)
  }
  for(let n=0;n<284;n++){
    let [x,y]=p[Math.floor(r()*p.length)]
    for(let i=0;i<8;i++){
       let high=y+16+8*i,wide=12+27*r()
       path([[x,high],[x-wide*.21,high+3],[x-wide,high+38+24*r()]],null,'#172c412b',1.2)
    }
  }
 }
 for(let j=0;j<44;j++){
   let x=W*r(),y=866+73*r()
   cloud(x,y,.14+.22*r())
 }
 for(let j=0;j<10;j++){
   let x=2874+j*15,y=822+Math.abs(j-5)*4+9*r()
   path([[x-6,y-4],[x-2,y-3],[x,y],[x+3,y-3],[x+8,y-4]],null,'#353e49',1.3)
 }
 return b
}
