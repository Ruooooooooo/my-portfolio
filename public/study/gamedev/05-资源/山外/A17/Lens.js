// Four miniature lens fronts. Drawn at native resolution for the equipment shelf.
function lensFront(canvas,i){
 canvas.width=canvas.height=288
 const c=canvas.getContext('2d')
 c.translate(144,144)
 const tau=Math.PI*2
 let disk=(d,col,x=0,y=0)=>{c.beginPath();c.arc(x,y,d,0,tau);c.fillStyle=col;c.fill()}
 let ring=(d,col,w=1,start=0,end=tau)=>{c.beginPath();c.arc(0,0,d,start,end);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 let ray=(r,R,col,a,w=1)=>{c.beginPath();c.moveTo(r*Math.cos(a),r*Math.sin(a));c.lineTo(R*Math.cos(a),R*Math.sin(a));c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function grade(rows,x=0,y=0,d=120){
   let g=c.createRadialGradient(x,y,2,0,0,d)
   rows.forEach((r,i)=>g.addColorStop(i/(rows.length-1),r))
   return g
 }
 function chrome(values){
   let g=c.createLinearGradient(-87,-117,86,116)
   values.forEach((v,i)=>g.addColorStop(i/(values.length-1),v))
   return g
 }
 const steel=chrome(['#383835','#e8e4db','#a7a497','#464237','#fff4d7','#a29a89','#302f2e','#757773','#423f3a'])
 const caseMetal=chrome(i%2===0?['#d6c395','#625845','#353939','#151716','#4b4640']:['#e0e1d9','#66665f','#292b2b','#242322','#35312d'])
 let size=[52,61,73,80][i]
 disk(137,'#090905');disk(133,caseMetal)
 for(let n=0;n<184;n++){
   let col=n%2?'#060809b5':'#d7c8a448'
   ray(119,133,col,n*tau/184,2.6)
 }
 ring(128,'#0c090b8f',2);ring(119,'#242323',2)
 disk(118,steel);disk(114,'#191918');disk(111,chrome(['#1f1e1d','#373639','#1b1b1c','#353631','#171818']))
 disk(100,chrome(['#232324','#1a1918','#141719']))
 ring(108,steel,1.4);ring(104,'#4a4639',1)
 let grooves=90
 while(grooves>size){
   ring(grooves,'#030406',2.8)
   ring(grooves-1.5,'#57564b',1.1,-3,-.8)
   grooves-=3
 }
 function type(phrase,r,m,ink){
    c.font='bold 14.4px Consolas, monospace'
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
    const dx=m/r
    for(let j=0;j<phrase.length;j++){
       c.save();c.rotate((j-(phrase.length-1)*.5)*dx);c.fillText(phrase[j],0,-r);c.restore()
    }
 }
 type(['35   1 : 2.0','70    1 : 2.8','140    1 : 4.0','210    1 : 5.6'][i],99,11.9,'#f8edce')
 c.save();c.rotate(Math.PI);type('Nº  00'+(i+7)+'  /  16',99,11.4,'#baac8b');c.restore()
 for(let n of [-1,1]){
   disk(4.5,steel,n*101,0);ray(97,105,'#2a201c',n===1?0:Math.PI,2.5)
 }
 disk(5.2,i===2?'#ffd998':'#f8502d',73,-70)
 disk(size+2,'#080d10')
 const blues=[['#0d181d','#263a32','#112022','#050c11','#233136'],['#0b111c','#1f3141','#313149','#131322','#27344d'],['#05091b','#2c2a1f','#3e2d1f','#1d100d','#1a2420'],['#0b0918','#25244a','#162e3d','#081421','#233031']]
 const colors=blues[i]
 const glass=grade(colors,.31*size,-.28*size,size)
 disk(size-1,glass)
 c.save();c.scale(size/75,size/75)
 ring(72,'#ba8b6866',.95)
 ring(67,'#829c966b',2,-2.8,-.2)
 ring(54,'#32494f',1.9)
 for(let j=0;j<8;j++){
   c.save();c.rotate(tau*j/8);c.fillStyle=['#11232ad6','#111318ab','#201e21d6','#0b1216c9'][j%4]
   let path=new Path2D('M0 -41L30 -28L17 -12L-11 -20L-35 -33Z')
   c.fill(path);c.restore()
 }
 disk(23,'#07090a');ring(24,'#c698772f',2)
 let glow=grade(['#e9ffff7f','#bedddb50','#82cfbc03'],-33,-31,60)
 c.fillStyle=glow;c.fill(new Path2D('M-63 -3Q-43 -65 13 -59Q-24 -39 -25 -9Z'))
 c.fillStyle=['#77c9bd6f','#7188b07d','#da805055','#ae7abb75'][i]
 c.fill(new Path2D('M25 17Q43 14 60 -6Q71 39 17 60Q37 33 25 17Z'))
 c.fillStyle='#fffedd76';c.fill(new Path2D('M-49 -22Q-45 -36 -23 -42L-34 -23Z'))
 disk(4.1,'#fff3c9ce',-18,-24);disk(2.9,'#bafbe9bc',22,29)
 ring(47,'#ffc57663',1.8,.2,1.45);ring(39,'#91e5ee4e',1.9,2,4)
 c.restore()
}
