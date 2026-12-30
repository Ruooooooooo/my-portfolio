/* Two tearooms. An original pair of vector studies. Geometry is identical on both sides.
   Measurement rectangle inside the bowl runs from (228,264) to (332,300). */
(function(root){
'use strict'
const W=560,H=432,center=[280,282],base=[134,157,146]
const room=[
 ['#f2c582','#fadca7','#b26036','#fef0c9','#df8642','#edb665','#9a492c','#74341f','#692f1b','#ffd485','#f9af4f','#c46028','#f6a04b','#9c4525','#ffe5a4','#e5ad62','#482a1e','#ad4c24','#fbd382','#f7d68f'],
 ['#2a5567','#55869a','#163647','#f1e9c7','#264e5c','#3d697e','#1d4056','#102c3e','#132f3f','#6391a4','#74989e','#203d4e','#245269','#142b3a','#bcd6d8','#1d4459','#0c2431','#345d6e','#97b7b9','#638792']
]
const decode=u=>{u/=255;return u<=.04045?u/12.92:Math.pow((u+.055)/1.055,2.4)}
const encode=u=>Math.round(255*Math.max(0,Math.min(1,u<=.0031308?12.92*u:1.055*Math.pow(u,1/2.4)-.055)))
const luminance=rgb=>[.2126,.7152,.0722].reduce((a,v,i)=>a+v*decode(rgb[i]),0)
function pigment(which,side,mix=0.5){
  if(which===0)return base.slice()
  if(which===1)return base.map((v,k)=>encode(decode(v)*(side?[.72,.9,1.24]:[1.28,1,.7])[k]))
  let a=[48,56,48],b=[235,221,189]
  if(side)return a.map((v,k)=>encode(decode(v)*(1-mix)+mix*decode(b[k])))
  return a.map((v,k)=>Math.round(v*(1-mix)+mix*b[k]))
}
function draw(ctx,side,pot,world=side){
 ctx.save()
 const C=room[world],tone='rgb('+pot.join(',')+')'
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const oval=(x,y,rx,ry,c,angle=0)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
 const fill=(c,d)=>{ctx.fillStyle=c;ctx.fill(new Path2D(d))}
 const ink=(c,w,d)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke(new Path2D(d))}
 rect(0,0,W,H,C[0])
 rect(0,84,W,144,C[1])
 oval(369,63,43,43,C[3])
 fill(C[5],'M-5 141L46 80L92 122L164 68L183 86L211 78L234 103L246 91L296 115L315 109L355 136L393 117L413 131L454 74L493 106L535 98L567 155V202H-5Z')
 fill(C[4],'M0 157L49 142L104 149L177 138L242 166L332 150L373 158L417 147L473 150L560 134V218H0Z')
 fill(C[5],'M0 187L167 168L190 181L242 188L377 171L450 189L560 162V206H0Z')
 for(let x=212;x<468;x+=24)rect(x,186+Math.round(5*Math.sin(x*.16)),16,1.3,C[1])
 for(let k=0;k<6;k++) {
  const x=248+k*10,y=56+Math.sin(k*2.04)*11+k*3
  fill(C[8],'M'+x+' '+y+'q-1 -3 -7 -3q4 -1 7 1q4 -5 9 -5q-6 2 -9 7')
 }
 // The plum tree, drawn before the mullions.
 fill(C[8],'M-8 -8H72Q82 35 122 66L148 92Q172 97 181 101L252 112L197 109Q156 101 135 119L109 117L39 78L-6 81Z')
 fill(C[8],'M68 31L93 50L171 41L222 10L172 45L117 56L148 91L131 92L69 49Z')
 ink(C[8],3,'M128 105Q168 77 203 69L214 60M163 97L184 124L226 141M158 44L195 47L232 33M93 84L92 136L83 155')
 ink(C[8],1.55,'M185 124L205 159M204 155L225 165M175 102L215 86M242 111L270 96L280 98M200 70L229 75L246 69M170 42L180 20L178 6M220 12L245 15')
 function flower(x,y,r,light){
    let petal=light?C[3]:world?'#cf9d8a':'#c83620'
    for(let k=0;k<5;k++){
      let a=k*Math.PI*.4+x*.72
      oval(x+r*.58*Math.cos(a),y+r*.58*Math.sin(a),r*.56,r*.45,petal,a)
    }
    oval(x,y,.29*r,.29*r,light?C[6]:C[1])
    for(let k=-1;k<=1;k++)oval(x+r*.33*k,y-r*.19,.07*r,.07*r,C[8])
 }
 for(let [x,y,r,l] of [[88,52,11,0],[117,50,6,1],[122,79,10,1],[177,44,9,0],[174,60,3,0],[161,28,5,0],[208,50,4,1],[231,33,7,1],[228,80,7,0],[206,70,5,1],[192,99,8,1],[211,105,4,1],[246,111,6,0],[272,96,4,1],[159,114,6,0],[181,123,10,0],[198,137,5,1],[196,158,3,0],[104,129,8,1],[82,152,3,0],[175,16,5,1],[223,19,4,0],[138,56,9,0]])flower(x,y,r,l)
 rect(0,0,21,231,C[8]);rect(40,0,8,214,C[7])
 rect(19,0,4,227,C[6]);rect(50,0,3,222,C[6])
 for(let k=0;k<3;k++)rect(466+k*38,0,k===0?12:6,223,C[8])
 for(let j=0;j<7;j++){rect(477,j*32+15,85,5,C[8]);rect(477,j*32+20,85,1,C[6])}
 rect(0,192,W,8,C[7]);rect(0,200,W,19,C[8]);rect(0,202,W,2,C[6])
 rect(0,219,W,213,C[12])
 fill(C[11],'M0 219H173L0 384ZM560 219H498L297 432H560Z')
 fill(C[18],'M62 219H79L0 310V291ZM443 219H454L245 432H235Z')
 for(let y of [257,335,421]){rect(0,y,W,2,C[11]);rect(0,y+2,W,1,C[10])}
 // Cast shadow and table runner.
 fill(C[13],'M480 351L349 421H130L79 375L191 325L410 304Z')
 fill(C[15],'M59 328L363 308L517 370L186 413Z')
 fill(C[17],'M59 328L186 407L517 370V376L186 416L59 333Z')
 for(let i=0;i<4;i++)ink(C[18],i%2?1:2,'M'+(86+6*i)+' '+(332+4*i)+'L'+(360+6*i)+' '+(314+4*i))
 for(let i=0;i<8;i++)ink(C[13],1,'M'+(188+i*8)+' '+(411-i)+'l9 6')
 oval(278,343,167,37,C[8])
 oval(280,338,167,36,C[16]);oval(280,335,166,33,C[6])
 oval(280,333,161,32,C[8]);oval(280,337,151,27,C[7])
 oval(269,343,107,18,C[16])
 // Wafts of steam are screen-printed, not part of the measurement.
 ctx.save();ctx.globalAlpha=.58
 fill(C[3],'M276 198C329 154 234 164 282 122C254 165 345 145 276 198ZM303 168C337 129 278 139 317 98C294 133 353 130 303 168Z')
 ctx.restore()
 oval(280,349,59,10,C[8]);rect(221,334,118,15,C[16]);oval(280,344,59,10,C[17])
 // The entire ceramic belly, including the sample area, has one flat fill.
 const bowl='M143 222C151 278 186 345 280 345C374 345 409 278 417 222Z'
 fill(tone,bowl)
 ctx.save();ctx.clip(new Path2D(bowl))
 ctx.globalAlpha=.2
 fill('#102431','M143 219H176Q183 329 292 347H143Z')
 ctx.globalAlpha=.36
 fill('#fff6d6','M397 224Q390 303 327 340L363 341L423 254L421 216Z')
 ctx.restore()
 ink('#e4c592',2,'M143 236C213 258 363 258 417 236')
 ink('#dbc28f',2.8,'M197 318Q280 341 363 318')
 oval(280,222,137,25,'#f6ebce')
 oval(280,222,132,22,'#33575b')
 oval(280,226,127,18,'#613524')
 oval(280,229,120,15,'#944e27')
 oval(324,223,33,2,'#e69451',-.04)
 oval(346,228,18,1,'#d78842',-.04)
 // A small wave and two slips of brass below the sample.
 ink('#efdfbf',1.4,'M222 309Q239 303 253 309T283 309T313 309T340 309')
 fill('#efdfbf','M275 317L280 312L285 317L280 321Z')
 oval(129,285,6,3,world?'#d09e85':'#ae351d',-.63)
 oval(148,297,4,2,C[3],-.2);oval(453,319,5,2,C[1],.6)
 ctx.restore()
}
root.Porcelain={W,H,center,base,luminance,pigment,room,draw,encode,decode}
})(typeof module==='object'?module.exports:window)
