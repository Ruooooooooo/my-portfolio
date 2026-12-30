function drawTide(g,plan,shift,clutter,proof,lit=true){
 const inks=[
  ['#152c41','#244860','#467385','#789b9d','#b8c7b0','#f3d992','#ff7731','#fff3b8'],
  ['#242738','#485064','#7c8393','#b9baba','#e2dccf','#fff9ee','#bd5025','#fcce64'],
  ['#272b38','#493143','#775050','#ad6850','#e49357','#ffdb86','#ef392b','#fffac1']
 ][plan]
 const [deep,dark,mid,rock,mist,paper,red,warm]=inks
 let r=820;const noise=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296)
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function poly(c,...a){g.fillStyle=c;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}
 function stroke(c,w,...a){g.lineWidth=w;g.strokeStyle=c;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()}
 function ell(c,x,y,w,h=w){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()}
 function grad(x,y,h,...cols){let z=g.createLinearGradient(x,y,x,y+h);cols.forEach((c,i)=>z.addColorStop(i/(cols.length-1),c));return z}
 function glow(x,y,R,col){let z=g.createRadialGradient(x,y,0,x,y,R);z.addColorStop(0,col);z.addColorStop(1,col.slice(0,7)+'00');rect(x-R,y-R,R*2,R*2,z)}
 const w=g.canvas.width,h=g.canvas.height
 g.save();g.scale(w/960,h/540)
 rect(0,0,960,316,grad(0,0,310,plan===0?dark:rock,mist,paper))
 if(plan!==0)ell(paper,plan===2?360:715,plan===2?159:123,plan===2?85:48)
 for(let i=0;i<22;i++){let x=noise()*960,y=30+noise()*220;stroke(mist+'60',2+noise()*10,x,y,x+noise()*260,y)}
 for(let k=0;k<3;k++){
  let a=[-5,320],c=[mist,rock,mid][k],p=0
  for(let x=-5;x<990;x+=7){
   p=p*.82+noise()*12-6
   a.push(x,plan===1?240+k*22+p-50*Math.sin(x*.019+k*.8)**2:181+43*k+p-44*Math.sin(x*.019+k)-50*Math.cos(x*.014-k*1.3))
  }
  poly(c,...a,990,320)
 }
 const pan=shift*.22
 for(let i=0;i<16;i++){let x=57*i+noise()*50,y=295-noise()*27;rect(x,y,45,34,mid);poly(mid,x-6,y+1,x+18,y-11,x+26,y-11,x+52,y+1)}
 rect(0,292,960,248,grad(0,291,252,mist,mid,dark))
 for(let i=0;i<280;i++){let x=noise()*970,y=noise()*214+294;rect(x,y,2+noise()*(y-253)*.4,1+noise()*1.7,i%3===1?paper+'50':dark+'40')}
 for(let i=0;i<4;i++){let x=204+52*i-shift*.25,y=214+i*5;stroke(dark,2,x,y,x,y+76);poly(i%2?rock:mist,x-1,y,x-26,y+64,x-38,y+65,x-23,y+25);poly(dark,x-44,y+66,x+27,y+66,x+14,y+71,x-30,y+71)}
 function beamHouse(x,y,s){
  g.save();g.translate(x,y);g.scale(s,s)
  rect(-80,-93,160,93,plan===1?paper:rock);rect(-80,-90,160,15,mid)
  rect(-50,-69,52,69,deep)
  for(let i=-72;i<=74;i+=36)rect(i,-91,5,91,dark)
  for(let i=1;i<=3;i++)rect(9+i*12,-64,8,26,mid)
  poly(dark,-109,-84,-73,-104,-31,-127,33,-127,81,-100,105,-89,96,-85,-86,-79)
  poly(deep,-110,-86,-12,-91,104,-89,94,-81,-85,-75)
  stroke(dark,5,-42,-134,-33,-128,35,-128,45,-136)
  stroke(rock,2,-58,-108,-69,-100,-90,-94)
  g.restore()
 }
 const X=620-pan
 for(let j=0;j<3;j++){let x=774+j*97-pan;beamHouse(x,310,.65+j*.21)}
 poly(dark,X-120,299,960,302,960,360,X+130,340,X-129,336,X-145,316)
 poly(mid,X-132,307,X+160,308,X+228,333,X-123,327)
 for(let i=0;i<8;i++)rect(X-140+i*40,328,8,15+noise()*14,deep)
 // Twin flame station above the landing.
 g.save();g.translate(X,307)
 poly(deep,-48,2,-30,-110,30,-110,50,2)
 poly(rock,-36,-1,-23,-106,8,-106,17,-1)
 for(let i=0;i<4;i++)rect(-28-i*2,-99+i*25,37+i*3,4,dark)
 rect(-21,-32,16,31,dark);rect(-62,-119,124,12,deep)
 for(let i=-60;i<64;i+=15)rect(i,-139,3,21,dark)
 rect(-62,-139,125,3,dark)
 rect(-34,-195,68,78,dark);rect(-40,-200,80,12,deep)
 poly(deep,-67,-183,-44,-196,-20,-218,0,-231,22,-220,45,-197,65,-186,38,-182,-37,-180)
 stroke(deep,4,0,-220,0,-255);ell(deep,0,-247,6)
 for(let s of [-1,1]){
  let x=s*15
  rect(x-11,-178,22,36,lit?red:mid)
  if(lit){glow(x,-160,72,red+'95');rect(x-7,-175,14,29,warm)}
 }
 rect(-2,-187,4,48,deep)
 g.restore()
 if(lit)for(let i=0;i<35;i++){let y=noise()*124+340;rect(X-44+noise()*60,y,4+noise()*27,2,noise()>.4?red+'89':warm+'b0')}
 // Wood gangway widens toward the eye.
 const far=X-33,start=380-shift
 poly(deep,start-162,540,start+162,540,far+38,332,far-38,332)
 function edge(f,k){return far+(start-far)*f+k*(38+124*f)}
 for(let j=1;j<=23;j++){
  let f=(j/23)**1.7,prev=((j-1)/23)**1.7
  poly(j%4===0?dark:mid,edge(f,-1),332+f*208,edge(f,1),332+f*208,edge(prev,1),333+prev*208,edge(prev,-1),333+prev*208)
  if(j%3)stroke(rock,1,edge(f,-1)+6,334+f*208,edge(f,.1),334+f*208)
 }
 for(let k of [-1,1]){
  let a=[]
  for(let j=0;j<=6;j++){let f=(j/6)**1.8,x=edge(f,k),y=333+f*208,r=4+7*f
   rect(x-r,y-r*6,r*2,r*8,deep);rect(x-r,y-r*6,r*2,r,rock)
   a.push(x,y-r*4.7)
  }
  stroke(dark,3,...a)
 }
 // A merchant canopy and the cart which vacated its spot.
 let mx=-shift*.66;g.save();g.translate(mx,0)
 poly(deep,-180,367,195,361,373,540,-180,540)
 poly(dark,-180,365,210,352,351,498,105,523,-180,512)
 beamHouse(48,366,1.71)
 stroke(deep,10,94,169,91,382);stroke(deep,9,225,211,225,381)
 poly(plan===2?red:mid,42,173,153,179,276,220,238,229,140,205,42,201)
 for(let i=0;i<4;i++){let x=66+i*32;rect(x,199+i*5,28,37+i*3,i===1&&plan===2?red:dark)}
 for(let i=0;i<3;i++){let x=93+i*49,y=349+6*i;rect(x,y,47,34,mid);rect(x,y,41,5,rock);stroke(dark,4,x+2,y+2,x+45,y+30)}
 stroke(deep,6,191,381,281,393);ell(deep,197,397,28);ell(mid,197,397,21);ell(deep,197,397,5)
 for(let i=0;i<clutter;i++){
  let x=52+i*36,y=247+Math.cos(i)*18;stroke(deep,2,x,y-70,x,y)
  glow(x,y,51,red+'a5');ell(red,x,y,14,24);rect(x-6,y-16,12,32,warm)
  rect(x-10,y-26,20,6,deep);rect(x-9,y+21,18,6,deep)
 }
 g.restore()
 g.save();g.translate(-shift*1.4,0)
 // Reeds and rope silhouettes on the framing ledge.
 poly(deep,655,540,812,387,1150,366,1150,540)
 for(let i=0;i<90;i++){let x=725+noise()*435,y=587-(x-719)*.41,h=27+noise()*164
  poly(noise()>.55?dark:deep,x-6,y,x+5,y,x-20+66*(noise()-.6),y-h)}
 for(let i=0;i<3;i++){let x=852+115*i,y=281-i*42;stroke(deep,15,x,y,x+5,493);stroke(rock,4,x-9,y+10,x+10,y+10)}
 stroke(deep,6,852,309,905,321,985,274,1093,249)
 g.restore()
 if(plan===1)for(let j=0;j<250;j++)ell(paper+'ac',noise()*960,noise()*540,noise()*1.9+.3)
 g.restore()
 if(proof>0){
  let a=g.getImageData(0,0,w,h),d=a.data
  for(let i=0;i<d.length;i+=4){
   let k=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]
   d[i]=d[i+1]=d[i+2]=proof===1?k:k<85?38:k<160?130:224
  }
  g.putImageData(a,0,0)
 }
 return inks
}
