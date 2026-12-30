function PaintedPond(){
 const S=100,W=1600,H=800,T=Math.PI*2
 const glaze=Glaze(),b=document.createElement('canvas');b.width=W;b.height=H
 const g=b.getContext('2d',{willReadFrequently:true})
 let n=1107,rand=()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}
 const cream='#fff6d7',blue='#113970',deep='#103766',mint='#90c6bc',white='#fffbea',rose='#d03526',warm='#f09364'
 function place(x,y,r,s,fn){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);fn();g.restore()}
 function path(d,f,l,w=1){let p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(l){g.strokeStyle=l;g.lineWidth=w;g.stroke(p)}}
 function dot(x,y,r,col){g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=col;g.fill()}
 function oval(x,y,r,h,col,w){g.beginPath();g.ellipse(x,y,r,h,0,0,T);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 function petal(x,y,k,angle,f,l,z=1){place(x,y,angle,k,()=>{
   path('M0 1 Q-18 -20 -1 -47 Q19 -22 0 1Z',f,l,1.4)
   path('M0 -4 Q-2 -21 -1 -39',null,l,z)
   path('M0 -5 Q5 -15 4 -24 M-1 -6 Q-6 -17 -5 -26',null,l,.7)
 })}
 function lotus(x,y,k,hue=false,angle=0){
    place(x,y,angle,k,()=>{
      for(let r=0;r<3;r++)for(let j=0;j<9;j++){
         let f=(!hue?[rose,'#f2654a','#fec49c']:[mint,'#dfebcc',cream])[r]
         petal(0,0,1-r*.203,T*(j+.39*r)/9,f,hue?blue:r===2?rose:cream,1)
      }
      dot(0,0,11,cream)
      for(let i=0;i<9;i++)dot(7*Math.cos(T*i/9),7*Math.sin(T*i/9),1.8,hue?blue:rose)
      dot(0,0,4,hue?blue:rose)
    })
 }
 function leaf(x,y,k,rotation,negative){
   place(x,y,rotation,k,()=>{
     let main=negative?cream:'#75b6ae',ink=negative?'#39768a':'#205573'
     path('M0 0 L-12 -49 Q-31 -53 -43 -33 Q-60 -14 -48 2 Q-53 22 -32 34 Q-22 51 6 47 Q27 49 35 33 Q53 22 49 3 Q59 -16 40 -31 Q28 -50 14 -49Z',main,cream,3.1)
     for(let i=1;i<18;i++){
        let r=T*i/18
        place(0,0,r,1,()=>path('M1 0 Q-2 -18 2 -44 M0 -28 Q-4 -34 -6 -36 M0 -19 L6 -26',null,ink,1.5))
     }
     dot(0,0,5,ink)
   })
 }
 function fish(x,y,k,angle,red){
   place(x,y,angle,k,()=>{
     let base=red?rose:cream,line=red?cream:blue,sec=red?warm:mint
     path('M-5 -12 Q13 -16 29 -34 Q11 -29 6 -45 Q-11 -33 -20 -13Z',sec,line,1.6)
     path('M0 11 Q18 15 25 35 Q4 31 -4 39 Q-13 29 -16 13Z',sec,line,1.6)
     path('M-40 1 Q-18 -41 18 -12 Q39 2 43 -3 Q56 -10 62 -22 Q73 -6 95 -15 Q86 13 45 6 Q84 17 85 43 Q64 24 51 36 Q37 17 18 13 Q-24 26 -40 1Z',base,line,2.3)
     path('M-11 -19 Q1 1 -9 14 M-5 -18 Q10 3 -3 14 M46 2 Q68 2 84 -9 M42 7 Q61 15 76 30',null,line,1.5)
     for(let i=0;i<4;i++)for(let j=0;j<3;j++)place(i*7.5+1,8*j-8,.05,1-i*.11,()=>path('M0 0 Q8 -5 0 -8',null,line,1.4))
     dot(-24,-5,4,cream);dot(-24,-5,2,blue)
     path('M-32 6 Q-51 13 -47 23 M-32 -5 Q-52 -9 -46 -26',null,line,1.5)
     for(let u=0;u<3;u++)oval(-52-12*u,u%2*9-3,3.4-u*.6,3.4-u*.6,cream,1.2)
   })
 }
 function plate(board,overlay=true){
   g.clearRect(0,0,W,H);g.lineJoin='round';g.lineCap='round'
   for(let [k,d] of board.entries())if(d>=0){
      let x=k%16*S+S/2,y=(k>>4)*S+S/2,m=(d>>16)&255,r=d>>24
      place(x,y,T*r/4,1,()=>g.drawImage(glaze.one(m),-S/2,-S/2,S,S))
   }
   if(!overlay)return b
   // water and ripples. The decorative layer is independent of the rotating edge.
   g.save();g.globalCompositeOperation='source-atop';n=1729
   for(let i=0;i<500;i++){
     let x=rand()*W,y=rand()*H
     place(x,y,0,.5+rand()*1.2,()=>{
       g.globalAlpha=.24+rand()*.25
       path('M-12 1 Q-3 -2 16 0 M19 0 L23 0',null,mint,1.2)
     })
   }
   for(let [x,y] of [[176,178],[432,92],[255,528],[650,667],[803,198],[1203,147],[1427,375],[1229,706],[830,620],[408,689]]){
     for(let k=1;k<=4;k++)oval(x,y,k*27,k*16,k>1?'#8bbdbc80':mint,k%2?1.7:1)
   }
   g.restore()
   for(let [x,y,k,a,r] of [[1,1,.73,-.12,true],[3,1,.88,.5,false],[4,1,.53,-1,true],[4,0,.66,.43,false],[5,0,.33,.6,true],[8,1,.79,.73,false],[9,1,.46,2,true],[13,2,.77,.72,false],[14,2,.94,1,true],[14,3,.55,-1.6,false],[15,2,.37,-1.24,true],[0,3,.41,.7,false],[1,4,1.1,1,false],[2,4,.73,2,true],[2,5,.62,-1.2,false],[3,6,.67,.32,false],[4,6,.53,-.36,true],[8,6,.96,.38,false],[8,5,.48,-.88,true],[9,6,.49,.5,true],[10,6,.8,2,false],[11,6,.74,.42,true],[12,7,.62,1.5,false],[14,5,.54,1.6,true],[7,2,.42,-1.1,true],[11,3,.52,-.15,true],[11,0,.47,.65,false]]){
     if(board[16*y+x]>=0)leaf(S*x+46,S*y+44,k,a,r)
   }
   for(let [x,y,k,angle,red] of [[1,2,1.02,2.8,true],[6,1,.90,.55,true],[12,1,.94,-.51,true],[12,3,.74,.15,false],[1,5,.78,-1.17,true],[5,6,.67,2.2,false],[6,6,.68,.10,true],[10,7,.81,-1.55,false],[13,6,.81,-.90,true]]){
      if(board[y*16+x]>=0){
        const cc=Math.cos(angle),ss=Math.sin(angle)
        let fits=t=>[[-62,0],[-41,-13],[0,-42],[0,38],[55,36],[79,-13],[89,33],[99,-13]].every(([u,v])=>{
          let a=x+.5+((u-13)*cc-v*ss)*t/100,b=y+.49+((u-13)*ss+v*cc)*t/100
          if(a<0||a>=16||b<0||b>=8)return false
          let m=board[Math.floor(a)+Math.floor(b)*16]
          return m>=0&&glaze.field((m>>8)&255,a%1,b%1)>.055
        })
        while(k>.38&&!fits(k))k-=.045
        fish(S*x+50-13*k*cc,S*y+49-13*k*ss,k,angle,red)
      }
   }
   for(let [x,y,k,h,a] of [[3,0,.79,false,.61],[5,1,.48,true,2],[8,2,.62,true,.7],[12,0,.45,true,1],[14,2,.61,false,0],[13,3,.79,true,1],[2,4,.55,false,1.4],[4,7,.5,true,.68],[9,5,.88,false,.36],[11,7,.65,false,.36],[14,4,.5,true,.67]]){
     if(board[y*16+x]>=0)lotus(S*x+56,S*y+54,k,h,a)
   }
   return b
 }
 let base=document.createElement('canvas');base.width=W;base.height=H
 let bg=base.getContext('2d'),q=bg.createImageData(W,H)
 for(let i=0;i<q.data.length;i+=4){
    let f=(rand()-.5)*14+2*Math.sin(i%W*.083)
    q.data[i]=248+f;q.data[i+1]=243+f;q.data[i+2]=221+f;q.data[i+3]=255
 }
 bg.putImageData(q,0,0)
 function show(out,board,overlay=true,sel=-1,hot=-1,debug=false){
   let c=out.getContext('2d');c.drawImage(base,0,0);c.drawImage(plate(board,overlay),0,0)
   if(debug){
     c.fillStyle='#766f5477'
     for(let x=0;x<=16;x++)for(let y=0;y<=8;y++){
       c.fillRect(x*S-4,y*S-1,8,2);c.fillRect(x*S-1,y*S-4,2,8)
     }
     for(let k of [hot,sel])if(k>=0){
       const x=k%16*S,y=(k>>4)*S
       c.strokeStyle=k===sel?'#fff7cf':'#845322';c.lineWidth=k===sel?8:3;c.strokeRect(x+4,y+4,92,92)
       if(k===sel){c.strokeStyle='#d12c22';c.lineWidth=5;c.strokeRect(x+3,y+3,94,94)}
     }
   }
 }
 return {show,plate,glaze}
}
