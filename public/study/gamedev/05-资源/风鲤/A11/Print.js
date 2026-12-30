// 2048 x 1536. Both halves share the same surface drawing. V is mirrored at top/bottom.
function CarpPrint(red=false,scale=1){
 const c=document.createElement("canvas")
 c.width=2048*scale;c.height=1536*scale
 const a=c.getContext('2d'),tau=Math.PI*2
 let state=red?2187:736
 const ri=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 const ink=red?'#74252b':'#0c3044',base=red?'#e24a28':'#1d7190',pale=red?'#ff8450':'#50b0b4',light=red?'#ffb660':'#9bd1c2'
 const paper='#fff1c9',gold='#efb047',night='#11232a'
 function card(x,y,w,h,f){a.fillStyle=f;a.fillRect(x,y,w,h)}
 function p(d,fill,line,w=3){
   const q=new Path2D(d)
   if(fill){a.fillStyle=fill;a.fill(q)}
   if(line){a.strokeStyle=line;a.lineWidth=w;a.stroke(q)}
 }
 function disk(x,y,w,h,f){
   a.beginPath();a.ellipse(x,y,w,h,0,0,tau);a.fillStyle=f;a.fill()
 }
 function ring(x,y,r,h,f,w){
   a.beginPath();a.ellipse(x,y,r,h,0,0,tau);a.strokeStyle=f;a.lineWidth=w;a.stroke()
 }
 a.scale(scale,scale);a.lineJoin='round';a.lineCap='round'
 // Printed ground. A little offset between dark and light impressions.
 const dye=a.createLinearGradient(0,0,0,770)
 for(let [p,c] of [[0,ink],[.28,base],[.68,base],[.89,pale],[1,paper]])dye.addColorStop(p,c)
 card(0,0,2048,770,dye)
 // wave fields on the trunk
 a.save()
 a.clip(new Path2D('M355 -2 L1830 -2 Q1550 310 1800 629 Q1270 776 449 678Z'))
 for(let row=0;row<12;row++)for(let k=20;k>=0;k--){
   const x=397+78*k+(row%2)*39,y=713-row*68
   const sel=ri(),c0=(row>8?ink:row<3?pale:sel<.53?base:pale)
   a.save();a.translate(x,y)
   if((k+row)%5===1)a.scale(1.055,.99)
   p('M-39 -68 Q27 -73 52 0 Q18 76 -39 66 Q-68 -2 -39 -68Z',c0,ink,5)
   p('M-35 -64 Q22 -68 47 0 Q19 63 -34 66',null,sel<.13?gold:paper,6)
   p('M-39 -51 Q10 -53 32 0 Q5 50 -40 52',null,sel<.27?light:ink,3.2)
   p('M-33 -35 Q-1 -35 15 0 Q-1 36 -33 36',null,light,6)
   if(sel<.092)disk(19,0,6,6,gold)
   a.restore()
 }
 a.restore()
 // Lower belly and tail ribs
 p('M255 589 C790 682 1220 630 1815 555 L1799 900 L238 900Z',paper)
 for(let k=0;k<3;k++)p('M307 '+(588+17*k)+' Q1040 '+(692+18*k)+' 1800 '+(549+15*k),null,[ink,gold,base][k],k===0?7:5)
 p('M1780 -20 L2110 -20 L2110 775 L1760 775 Q1490 425 1780 -20Z',dye,ink,11)
 for(let t=0;t<=36;t++){
   let y=(t/36)*810-15,dy=(y-393)/380
   let x=1622+119*dy*dy
   p('M'+x+' '+(304+.39*(y-298))+' Q1854 '+(369+(y-394)*.76)+' 2078 '+y,null,[gold,ink,light,paper][t%4],t%2?4:9)
 }
 for(let j=0;j<4;j++)p('M'+(1730+17*j)+' -20 Q'+(1490+17*j)+' 385 '+(1760+17*j)+' 780',null,[ink,paper,gold,ink][j],[8,15,9,5][j])
 card(2001,0,47,768,ink);card(2004,0,8,768,gold);card(2020,0,14,768,paper)
 // Fan-shaped pectoral fin
 a.save();a.translate(456,435);a.rotate(-.065)
 p('M10 0 C93 -72 215 -84 368 -53 Q323 40 410 123 C298 171 105 104 10 0Z',base,ink,11)
 p('M19 2 Q190 -80 351 -47 C302 23 347 76 388 117 Q179 144 19 2Z',paper)
 for(let t=0;t<=14;t++){
    let s=t/14,u=(s-.5)*2,h=-47+160*s,q=313+52*u*u+20*u
    p('M32 5 Q142 '+(-62+s*185)+' '+q+' '+h,null,t%2?gold:base,t%2?6:9)
 }
 a.restore()
 // Head and gill plates
 p('M0 -10 L457 -10 C374 166 670 349 406 583 Q317 698 188 780 L0 780Z',dye)
 p('M361 124 C566 158 531 463 342 567 Q451 455 397 319 Q370 247 361 124',ink)
 p('M385 142 C518 197 500 408 389 514 C444 440 463 296 385 142',paper)
 for(let j=0;j<3;j++)p('M'+(367+25*j)+' 33 C'+(620+25*j)+' 327 '+(544+20*j)+' 482 '+(265+22*j)+' 690',null,[ink,paper,gold][j],[10,12,7][j])
 p('M34 369 Q110 158 249 162 Q339 157 386 237 C306 209 230 232 193 272 Q108 367 34 369Z',paper)
 p('M28 534 C77 581 267 554 297 481 C308 425 219 419 240 465 C259 494 285 463 267 451',null,ink,21)
 p('M27 519 C107 575 263 538 284 472 C293 420 222 432 246 467 Q260 480 268 457',null,gold,10)
 p('M90 482 Q118 426 203 438 Q138 443 90 482',paper)
 for(let [r,h,f] of [[124,137,ink],[112,123,paper],[94,101,gold],[80,88,ink],[63,69,pale],[53,60,night]])disk(231,315,r,h,f)
 ring(231,315,105,115,ink,4)
 disk(206,287,21,21,paper);disk(200,337,8,8,paper)
 for(let i=0;i<7;i++)disk(248+i*14,143-8*Math.sin(i*.48),5,6,gold)
 // Upper seam, gold nails and mouth binding
 card(0,0,2048,29,ink);card(0,20,2048,5,gold);card(0,752,2048,20,ink)
 for(let i=0;i<2048;i+=54)card(i+5,6,26,4,paper)
 card(0,0,67,768,ink);card(0,0,9,768,gold);card(17,0,23,768,paper);card(49,0,6,768,gold)
 for(let i=0;i<768;i+=51)disk(29,i+25,7,8,ink)
 // second side is the matching print, not a second draw call in the shader
 a.setTransform(1,0,0,-1,0,c.height)
 a.drawImage(c,0,0,c.width,c.height/2,0,0,c.width,c.height/2)
 a.resetTransform()
 let raw=a.getImageData(0,0,c.width,c.height)
 for(let i=0;i<raw.data.length;i+=4){
   let u=i/4%c.width,v=Math.floor(i/(4*c.width))
   let film=ri();let f=1+(film<.058?-.047:film>.964?.043:0)+(u%4===0?-.022:0)+(v%4===0?.028:0)
   for(let k=0;k<3;k++)raw.data[i+k]*=f
 }
 a.putImageData(raw,0,0)
 return c
}
