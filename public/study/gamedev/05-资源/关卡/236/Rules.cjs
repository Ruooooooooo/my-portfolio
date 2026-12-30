const TidalLane=(()=>{
 const ids='ABCDEFGHIJKLMNOP',names=['乌篷','瓦铺','米行','榕湾','药摊','玉环','朱鼓','船坞','水轮','双鱼','金铃','西晒','水井','薄窑','纸扇','潮塔']
 const links='AB BC CD EF FG GH IJ JK KL MN NO OP AE BF DH EI FJ GK IM KO LP'.split(' ')
 const route='AEIJFGKOP',nodes=[...ids],marks=[...'AIJFGKOP'],x=id=>ids.indexOf(id)%4,y=id=>Math.floor(ids.indexOf(id)/4),pos=id=>[(x(id)-1.5)*9,(y(id)-1.5)*9+13]
 const name=id=>names[ids.indexOf(id)],dir=['北','东','南','西'],dx=[0,1,0,-1],dy=[1,0,-1,0]
 const edge=(a,b)=>a<b?a+b:b+a
 function adj(id,d,net=links){
    let i=x(id)+dx[d],j=y(id)+dy[d]
    if(i<0||i>3||j<0||j>3)return ''
    let q=ids[j*4+i]
    return net.includes(edge(id,q))?q:''
 }
 function toward(a,b){return dx.findIndex((_,i)=>adj(a,i)===b)}
 function point(at,look,to){
    let forward=(x(to)-x(at))*dx[look]+(y(to)-y(at))*dy[look]
    let right=(x(to)-x(at))*dy[look]-(y(to)-y(at))*dx[look]
    return {forward,right,angle:Math.atan2(right,forward)*180/Math.PI}
 }
 function code(path=route,d=0){
    let q=''
    for(let i=1;i<path.length;i++){
      let m=toward(path[i-1],path[i])
      if(m<0)throw Error('不相连 '+path.slice(i-1,i+1))
      q+=['','D','S','A'][(m-d+4)%4]+'W';d=m
    }
    return {q,d}
 }
 const reverse=p=>[...p].reverse().join('')
 function start(from=route[0],look=0){
    return {at:from,look,path:from,seq:'',blocked:0,turns:0,events:[]}
 }
 function step(z,c){
    if(!['W','A','S','D'].includes(c)||z.seq.length>=512)throw Error('仅 WASD，最多 512 个动作')
    let from=z.at,before=z.look,wall=false
    if(c==='W'){
      let t=adj(z.at,z.look)
      if(t){z.at=t;z.path+=t}else{wall=true;z.blocked++}
    }else{z.look=(z.look+({A:3,S:2,D:1})[c])%4;z.turns+=c==='S'?2:1}
    z.seq+=c
    let e={c,from,to:z.at,wall,before,look:z.look};z.events.push(e);return e
 }
 function run(seq='',id='A',look=0){let z=start(id,look);for(let c of seq)step(z,c);return z}
 function distance(a,b,net=links){
   let q=[a],seen=new Set(q)
   for(let i=0;i<q.length;i++){
     if(q[i].at(-1)===b)return q[i]
     for(let d=0;d<4;d++){let next=adj(q[i].at(-1),d,net);if(next&&!seen.has(next)){seen.add(next);q.push(q[i]+next)}}
   }
   return ''
 }
 function edges(p){return [...p.slice(1)].map((b,i)=>edge(p[i],b))}
 function review(z,p=reverse(route)){
    let list=z.path,wrong=-1
    for(let i=0;i<Math.max(list.length,p.length);i++)if(p[i]!==list[i]){wrong=i;break}
    let target=new Set(edges(p)),got=new Set(edges(list)),hits=[...got].filter(e=>target.has(e)).length
    let repeat=list.length-new Set(list).size
    return {wrong,hits,recall:hits/target.size,precision:hits/(got.size||1),repeat,legs:list.length-1,arrived:z.at===p.at(-1),turns:z.turns,blocked:z.blocked}
 }
 function mapScore(cells,keys=['I','J','F','G','K','O']){
   let exact=0,manhattan=0,done=0
   for(let k of keys){
     let t=cells[k]
     if(!t)continue
     if(!nodes.includes(t))throw Error('未知方格')
     done++;exact+=+(t===k);manhattan+=Math.abs(x(k)-x(t))+Math.abs(y(k)-y(t))
   }
   return {exact,done,manhattan}
 }
 function label(d){return ['前','右','后','左'][d]}
 function relative(id,view){
    return dir.map((s,j)=>adj(id,(j+view)%4)?label(j):null).filter(Boolean)
 }
 return {ids,links,route,nodes,marks,name,names,x,y,pos,edge,adj,toward,dx,dy,dir,code,reverse,start,step,run,point,edges,distance,review,mapScore,relative}
})()
if(typeof module!=='undefined')module.exports=TidalLane
const Quay=(()=>{
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k)
 const dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t))
 const up=[0,1,0],tau=Math.PI*2
 const boards=['#916039','#996842','#805233','#946743','#825737','#a07046']
 const wood='#703f29',umber='#452a20',indigo='#284051',tile='#374653',brick='#956041',cream='#e6d5a9',linen='#ead4a7',lacquer='#be4526',stone='#978876',rope='#c89a5e',moss='#6b7949'
 const tint=['#607a82','#b68648','#cc6443','#279080','#434952','#953b26','#8da69d','#bbd582']
 const defaults={stage:3,fix:true,block:false,docked:false,open:true,simple:true}
 function make(opts={}){
  const state={stage:2,simple:false,marks:1,tide:0,...opts}
  let seed=973
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  let items=[],bounds=[],item
  function group(name,layer){item={name,layer,faces:[]};items.push(item)}
  function tri(a,b,c,color,flag=0,dir){
   let n=cross(sub(b,a),sub(c,a))
   if(Math.hypot(...n)<1e-7)return
   if(dir&&dot(n,dir)<0){let tmp=b;b=c;c=tmp}
   item.faces.push([...a,...b,...c,color,flag])
  }
  function quad(a,b,c,d,color,flag=0,dir){tri(a,b,c,color,flag,dir);tri(a,c,d,color,flag,dir)}
  function prism(p,U,V,W,col,flag=0){
   let v=[]
   for(let i=0;i<8;i++)v.push(add(p,add(mul(U,i&1?1:-1),add(mul(V,i&2?1:-1),mul(W,i&4?1:-1)))))
   for(let [a,b,c,d] of [[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4],[0,2,3,1],[4,5,7,6]]){
    quad(v[a],v[b],v[c],v[d],col,flag,sub(v[a],p))
   }
  }
  function box(x,y,z,w,h,d,col,flag=0,ang=0){
   let c=Math.cos(ang),s=Math.sin(ang)
   prism([x,y,z],[c*w*.5,0,s*w*.5],[0,h*.5,0],[-s*d*.5,0,c*d*.5],col,flag)
  }
  function beam(a,b,w,h,col,flag=0){
   let axis=norm(sub(b,a)),v=norm(cross(Math.abs(axis[1])<.95?up:[1,0,0],axis)),y=cross(axis,v)
   prism(mix(a,b,.5),mul(v,w/2),mul(y,h/2),mul(sub(b,a),.5),col,flag)
  }
  function cyl(a,b,r,col,N=8,flag=0,rt=r){
   let k=norm(sub(b,a)),i=norm(cross(Math.abs(k[1])<.9?up:[1,0,0],k)),j=cross(k,i)
   function point(t){return add(mul(i,Math.cos(t)),mul(j,Math.sin(t)))}
   for(let l=0;l<N;l++){
    let u=point(l*tau/N),v=point((l+1)*tau/N),A=add(a,mul(u,r)),B=add(a,mul(v,r)),C=add(b,mul(v,rt)),D=add(b,mul(u,rt))
    quad(A,B,C,D,col,flag,u);tri(A,B,a,col,flag,mul(k,-1));tri(C,D,b,col,flag,k)
   }
  }
  function post(x,z,lo,hi,r,col=wood,n=8){cyl([x,lo,z],[x,hi,z],r,col,n)}
  function ring(x,y,z,r,w,col,n=16,axis=0){
   let fn=t=>{let a=Math.cos(t)*r,b=Math.sin(t)*r;return axis===0?[x,y+a,z+b]:axis===1?[x+a,y,z+b]:[x+a,y+b,z]}
   for(let i=0;i<n;i++)beam(fn(i*tau/n),fn((i+1)*tau/n),w,w,col)
  }
  function roof(x,y,z,hw,hd,rise,peak,axis=0,col=tile,ends=true){
   const P=(a,b,c)=>axis?[x+c,y+b,z+a]:[x+a,y+b,z+c]
   if(state.simple&&item.name==='Opposite_Village'){
    for(let k of [-1,1]){
     let a=P(-hw,.07,k*hd),b=P(hw,.07,k*hd),c=P(peak,rise,0),d=P(-peak,rise,0)
     quad(a,b,c,d,col,0,up)
     tri(P(k*hw,.07,-hd),P(k*hw,.07,hd),P(k*peak,rise,0),tile,0,up)
    }
    return
   }
   const cold=state.stage===0?'#879695':col
   for(let sign of [-1,1]){
    let at=(u,t)=>P(u*(peak+(hw-peak)*t),rise*((1-t)**1.45)+Math.pow(Math.abs(u),4)*t*t*.36,t*hd*sign)
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
     let a=i*.25-1,b=a+.25,l=j/3,h=l+1/3
     quad(at(a,l),at(b,l),at(b,h),at(a,h),cold,0,up)
     if(j===2)beam(at(a,h),at(b,h),.115,.14,umber)
     if(state.stage>=2){
      for(let q of [a,(a+b)/2])beam(at(q,l),at(q,h),.043,.05,indigo)
     }
    }
    for(let k of [-1,1])for(let j=0;j<3;j++)beam(at(k,j/3),at(k,(j+1)/3),.11,.11,indigo)
   }
   if(ends)for(let side of [-1,1]){
    let pt=(t,u)=>P(side*(peak+(hw-peak)*t),rise*((1-t)**1.45)+Math.pow(Math.abs(u),4)*t*t*.36,t*hd*u)
    for(let m=0;m<3;m++)for(let k=-3;k<3;k++){
     let A=pt(m/3,k/3),B=pt((m+1)/3,k/3),C=pt((m+1)/3,(k+1)/3),D=pt(m/3,(k+1)/3)
     quad(A,B,C,D,cold,0,up)
     if(m===2)beam(B,C,.11,.13,umber)
     if(k&&state.stage>=2)beam(A,B,.042,.046,indigo)
    }
   }
   beam(P(-peak-.12,rise+.03,0),P(peak+.12,rise+.03,0),.18,.17,indigo)
   if(state.stage>0)for(let k of [-1,1])beam(P(k*peak,rise+.04,0),P(k*(peak+.29),rise+.21,0),.105,.14,indigo)
  }
  function rail(a,b){
   let n=Math.ceil(Math.hypot(...sub(b,a))/1.55)
   for(let i=0;i<=n;i++){
    let p=mix(a,b,i/n);post(p[0],p[2],p[1]-.1,p[1]+.94,.067,wood)
    if(state.stage>=2)post(p[0],p[2],p[1]+.85,p[1]+.91,.077,rope)
   }
   for(let h of [.42,.78])beam(add(a,[0,h,0]),add(b,[0,h,0]),.08,.075,wood)
  }
  function lantern(x,y,z,w=.42){
   post(x,z,y+.22*w/.42,y+.57*w/.42,.017,umber,6)
   for(let k of [-1,1])post(x,z,y+k*w*.61-.05,y+k*w*.61+.05,w*.43,umber,10)
   cyl([x,y-w*.55,z],[x,y+w*.55,z],w*.52,'#ff9339',10,4)
   post(x,z,y-w*1.15,y-w*.61,.025,lacquer)
  }
  function crate(x,y,z,w,h,d,col,rot=0){
   box(x,y+h/2,z,w,h,d,col,0,rot)
   for(let m of [-1,1]){
    box(x,y+h*(.5+.4*m),z,w+.035,.08,d+.035,umber,0,rot)
    let c=Math.cos(rot),s=Math.sin(rot)
    for(let a of [-1,1])box(x+m*w*.3*c-a*d*.505*s,y+h/2,z+a*d*.505*c+m*w*.3*s,.045,h,.03,rope,0,rot)
   }
  }
  function bollard(x,z,r=.12){
   post(x,z,-1.6,.53,r,umber,10)
   for(let j of [.18,.23,.28])post(x,z,j,j+.043,r+.013,rope,10)
   post(x,z,.50,.56,r+.012,wood,10)
  }
  function block(x1,z1,x2,z2,label){bounds.push({x1,z1,x2,z2,label})}



   const L=TidalLane,world=state.scale||1
   const chalk='#e5d5b0',sea='#226366',lapis='#1c535f',red='#be4927',gold='#dfa34b',teal='#298383',sl='#797975',ash='#c2af86'
   let white=state.stage===0
   const N=state.links||L.links
   group('Estuary_Water',6)
   quad([-115,-.75,-135],[115,-.75,-135],[115,-.75,150],[-115,-.75,150],'#367e78',3,up)
   group('Sienna_Hills',6)
   for(let i=0;i<3;i++)for(let j=0;j<64;j++){
    let at=(k,t)=>{
      let a=k*tau/64,r=35+i*22+4*Math.sin(11*a+i)+t*12
      return [r*Math.cos(a),t?4.8+i*4.9+Math.sin(a*9+2*i)*3.68+Math.cos(a*16)*2.1:-1,13+r*Math.sin(a)]
    }
    quad(at(j,0),at(j+1,0),at(j+1,1),at(j,1),['#677c76','#67878b','#79938d'][i],0,up)
   }
   for(let x of [-18,-9,0,9,18])for(let z of [-5,4,13,22,31]){
     let q=(x+z)*11,j=rand(),h=2.8+Math.floor(j*3)*1.18
     let wall=['#a0ab90','#dccaa2','#dcc29b','#dbb990','#d2c9a1'][Math.floor(rand()*5)]
     let y=h*.5
     group('Shophouse_'+x+'_'+z,1)
     box(x,y-.46,z,4.72,h+1,4.72,white?'#b6bfbe':wall)
     if(white)continue
     box(x,.24,z,4.8,.54,4.8,'#79796b')
     box(x,1.97,z,4.83,.15,4.83,wood)
     box(x,h-.05,z,4.98,.18,4.98,umber)
     let color=[indigo,'#174c57','#546557','#5c5045'][Math.floor(rand()*4)]
     // 低面数歇山与挑出的檐角
     for(let v of [-1,1]){
       let a=[x-2.9,h+.03,z+v*2.9],b=[x+2.9,h+.03,z+v*2.9]
       quad(a,b,[x+2.32,h+1.19,z],[x-2.32,h+1.19,z],color,0,up)
       tri([x+v*2.9,h+.03,z-2.9],[x+v*2.9,h+.03,z+2.9],[x+v*2.32,h+1.19,z],color,0,up)
       beam(a,b,.13,.14,indigo)
       for(let m of [-1,1])beam([x+v*2.26,h+1.22,z],[x+v*3,h+.18,z+m*3],.125,.134,indigo)
     }
     box(x,h+1.23,z,5.26,.17,.23,'#283e47')
     for(let p of [-1,1]){
       for(let u of [-1,1])box(x+u*2.33,y,z+p*2.33,.19,h,.19,wood)
       for(let s of [0,1]){
        let panel=(r,e,w,l,k,col,off=0)=>box(x+(s?p*(2.39+off):r),e,z+(s?r:p*(2.39+off)),s?k:w,l,s?w:k,col)
        panel(0,1.18,2.63,1.44,.07,lapis)
        for(let i=-3;i<=3;i++)panel(i*.41,1.19,.068,1.4,.052,wood,.046)
        panel(0,1.26,2.65,.09,.07,wood,.046)
        if(h>3.8){
          panel(0,h-.88,3,1.24,.065,'#46443b')
          for(let i of [-1,0,1])panel(i*.91,h-.85,.78,.89,.05,rand()>.6?'#cd8649':sea,rand()>.5?.035:.04)
        }
        if(rand()>.51)panel(0,2.28,3.56,.11,1.03,rand()>.6?'#ab5232':sea,.38)
       }
     }
     if(j>.78){
       let a=x+1,z0=z-1
       post(a,z0,h+.5,h+3.24,.23,wood)
       for(let k=0;k<7;k++){
         let r=rand()*1.69+.64,b=[a+Math.sin(k*2.77)*1.6,h+2.66+rand()*.91,z0+Math.cos(2.77*k)*1.7]
         cyl(b,add(b,[.2,1.03,.18]),r,k%3?'#687647':'#ae7933',6,0,r*.61)
       }
     }
   }
   group('Street_Basalt',0)
   for(let id of L.nodes){
      let [x,z]=L.pos(id)
      box(x,-.77,z,4.4,1.5,4.4,white?'#cad0cc':'#958371')
      box(x,-.05,z,4.4,.1,4.4,white?'#dddde1':'#b29e80')
      if(!white){
        box(x,.008,z,2.39,.025,2.39,'#76604b',0,Math.PI/4)
        box(x,.022,z,2.15,.022,2.15,'#a89172',0,Math.PI/4)
        for(let a of [-1,1])for(let b of [-1,1]){
          post(x+a*1.99,z+b*1.99,0,3.9,.106,wood)
          post(x+a*1.99,z+b*1.99,0,.55,.17,sl)
          post(x+a*1.99,z+b*1.99,3.35,3.62,.15,gold)
        }
      }
   }
   let roads=state.roads||{}
   for(let e of N){
     let [x,z]=L.pos(e[0]),[u,v]=L.pos(e[1]),across=Math.abs(x-u)>1,mid=[(x+u)*.5,0,(z+v)*.5],m=roads[e]||{}
     const span=(j,h,w,H,d,col,offset=0,flag=0)=>box(mid[0]+(across?offset:j),h,mid[2]+(across?j:offset),across?d:w,H,across?w:d,col,flag)
     group('Way_'+e,2)
     let type=m.mode||'stone',pass=m.pass!==false
     if(pass&&type!=='water'){
       span(0,type==='stone'?-.45:-.22,4.2,type==='stone'?.84:.36,4.65,type==='stone'?sl:wood)
       for(let i=0;i<10;i++){
         let col=white?'#dfdbd7':type==='stone'?['#a59b83','#aca08c','#928976','#a3998a'][i%4]:boards[i%6]
         span(0,-.026,4.17,.05,.449,col,(i-4.5)*.46)
       }
     }
     if(!white)for(let j of [-1,1]){
       span(1.93*j,.17,.119,.19,4.71,sl)
       if(type==='stone')span(1.93*j,.072,.3,.16,4.7,sl)
       for(let k of [-2,2])span(1.93*j,.41,.22,1,.16,wood,k)
       if(type!=='stone')span(1.93*j,.81,.1,.094,4.8,wood)
     }
     if(!pass){
       for(let j of [-1,1]){
         span(0,.53,3.96,.14,.105,lacquer,j*2.02)
         for(let s of [-1,1])span(s*1.21,.66,.105,1.24,.091,wood,j*2)
       }
     }
     if(m.lock){
       for(let i=-5;i<=5;i++)span(i*.36,1.6,.2,3.34,.21,umber)
       span(0,1.1,4,.22,.3,red);span(0,2.2,4,.22,.3,red)
     }
   }
   group('End_Screens',1)
   for(let id of L.nodes){
    let [x,z]=L.pos(id)
    for(let d=0;d<4;d++){
      let dx=L.dx[d],dz=L.dy[d],u=[dz,0,-dx],f=[dx,0,dz],y=1.17
      let place=(a,b,c)=>[x+a*dz+c*dx,b,z-a*dx+c*dz]
      const slab=(a,b,c,w,h,depth,col,flag=0)=>box(...place(a,b,c),dx?depth:w,h,dx?w:depth,col,flag)
      let next=L.adj(id,d,N)
      if(!next){
        let seaGate=(id==='A'&&d===2)||(id==='P'&&d===0)||((d===1&&id==='L')||(d===3&&id==='I'))
        if(!seaGate||white){
          slab(0,1.49,2.41,4.34,3,.25,white?'#b0b6b7':chalk)
          if(!white){
            slab(0,3,2.34,4.6,.24,.61,indigo)
            slab(0,.38,2.29,4.33,.79,.18,'#9b8970')
            slab(0,1.7,2.26,1.71,1.7,.15,sea)
            for(let j=-3;j<=3;j++)slab(j*.239,1.71,2.17,.078,1.74,.063,wood)
            for(let j of [-1,1])slab(0,1.7+j*.81,2.14,1.94,.102,.08,umber)
          }
        }else{
          slab(0,.66,2.1,4.4,.09,.12,wood)
          slab(0,.34,2.1,4.4,.09,.12,wood)
          for(let j of [-1,0,1])slab(j*1.55,.41,2.1,.15,.96,.15,wood)
          if(id==='A'){
            slab(0,-.28,4.1,4,.31,1.71,wood)
            for(let j of [-1,1])slab(0,-.04,4.1+j*.73,4,.18,.16,umber)
            for(let j of [-1,0,1])cyl(place(-1+j*.52,.19,4),place(-.46+j*.52,.19,4),.81,indigo,10)
          }
          if(id==='P')for(let j=0;j<3;j++){
             let lo=j*2.81+1.1,w=3.1-j*.48
             slab(0,lo,8,w,3.9,w,j===2?red:chalk)
             slab(0,lo+1,8,w+.97,.3,w+.97,indigo)
             for(let m of [-1,1])slab(m*w*.31,lo,8-w*.5,.56,1.14,.059,gold,2)
          }
        }
      }
      if(white)continue
      slab(0,3.78,1.98,4.38,.21,.17,umber)
      slab(0,3.96,1.98,4.59,.13,.34,lapis)
      for(let k of [-1,1])beam(place(k*1.43,3.77,1.99),place(k*1.99,3.12,1.99),.114,.11,wood)
      let id2=state.marks===0?'_':L.marks.includes(id)?id:'_'
      if(state.marks===2&&id==='J')id2='F'
      if(state.marks===2&&id==='F')id2='J'
      sign(id2,place,slab,f,u,d)
    }
   }
   function sign(id,place,slab,f,u,d){
     let ox=.93,oy=2.49,oz=1.935,face=id==='_'?'#31605c':({A:'#256067',P:'#a52d19',I:'#985122',J:'#125877',F:'#2a705a',G:'#98271b',K:'#78402f',O:'#8c4d24'})[id]||sea
     let at=(x,y,z=0)=>place(ox+x,oy+y,oz-z)
     const signRect=(x,y,w,h,c,l=0)=>slab(ox+x,oy+y,oz-.065-.004*l,w,h,.06,c)
     function disc(x,y,r,c,l=0){let b=at(x,y,.123+.019*l);cyl(b,sub(b,mul(f,.015)),r,c,12,0)}
     function rod(x,y,a,b,r,c,l=0){beam(at(x,y,.143+.019*l),at(a,b,.143+.019*l),r,r,c)}
     function patch(col,pts,l=0){
       for(let i=2;i<pts.length;i++)tri(...[pts[0],pts[i-1],pts[i]].map(p=>at(...p,.136+.019*l)),col,0,mul(f,-1))
     }
     let bone='#ffebbf',butter='#ffc450'
     for(let side of [-1,1])slab(ox+side*.22,3.41,oz,.025,.78,.026,rope)
     slab(ox,oy,oz,.97,1.12,.12,umber)
     slab(ox,oy,oz+.066,.862,.988,.042,lapis)
     for(let j of [-1,1])slab(ox+.29*j,oy,oz+.099,.046,.95,.053,rope)
     signRect(0,0,.935,1.08,rope)
     signRect(0,0,.866,1.014,face,1)
     slab(ox,oy+.537,oz,1.13,.091,.21,lapis)
     slab(ox,oy-.547,oz,1.07,.07,.17,wood)
     for(let side of [-1,1])slab(ox+side*.34,oy-.696,oz,.065,.253,.066,id==='_'?rope:red)
     if(id==='I'||id==='F'||id==='_'){
       disc(0,0,.363,id==='F'?'#93e1be':bone);disc(0,0,id==='I'?.301:.2,face,1)
       if(id==='I')for(let i=0;i<4;i++){
         let t=tau*i/8;rod(.34*Math.cos(t),.34*Math.sin(t),-.34*Math.cos(t),-.34*Math.sin(t),.04,butter,2)
       }
       if(id==='F'){disc(0,.26,.071,butter,2);rod(0,.29,0,.51,.045,butter,2)}
       if(id==='_'){rod(-.31,0,.31,0,.052,bone,2);rod(0,-.31,0,.31,.052,bone,2)}
     }else if(id==='J'){
       for(let k of [-1,1]){
         let p=(x,y)=>[x*k,(y+.168)*k]
         patch(k===1?bone:butter,[p(-.38,0),p(-.17,.123),p(.09,.113),p(.213,0),p(.09,-.113),p(-.17,-.123)])
         patch(k===1?bone:butter,[p(.176,0),p(.368,.123),p(.368,-.123)])
         disc(...p(-.19,.027),.03,indigo,4)
       }
     }else if(id==='G'){
       disc(0,.064,.325,red);disc(0,.064,.265,bone,1)
       for(let k of [-1,1]){rod(.28*k,.32,-.175*k,-.38,.055,butter,2);disc(.28*k,.32,.071,red,4)}
     }else if(id==='K'){
       patch(butter,[[-.35,-.204],[-.24,-.1],[-.18,.24],[0,.36],[.18,.24],[.24,-.1],[.35,-.204]])
       disc(0,-.287,.075,bone,3);rod(-.246,-.109,.246,-.109,.031,face,3)
     }else if(id==='O'){
       for(let i=0;i<7;i++){
         let p=j=>[Math.sin(j*.297-1.0395)*.45,Math.cos(j*.297-1.0395)*.5-.128]
         patch(i%2?bone:butter,[[0,-.29],p(i),p(i+1)])
       }
       disc(0,-.288,.074,red,4)
     }else if(id==='A'){
       patch(bone,[[-.385,-.052],[.385,-.052],[.233,-.232],[-.227,-.232]])
       patch(butter,[[0,.4],[.235,.003],[0,.003]])
       rod(0,.39,0,-.06,.047,bone)
     }else if(id==='P'){
       for(let j=0;j<3;j++){let r=.182+j*.086,y=.38-j*.242;patch(butter,[[-r,y-.148],[r,y-.148],[0,y]])}
       rod(0,-.36,0,.29,.104,bone,3)
     }
   }
   // PLAY_GEOMETRY
   return {items,bounds,state,count:items.reduce((a,v)=>a+v.faces.length,0)}
 }
 return {tint,make,add,sub,cross,dot,norm,mul,mix}
})()
if(typeof module!=='undefined')module.exports={Quay,TidalLane}
const WaySession=(()=>{
 const L=TidalLane,keys=['I','J','F','G','K','O'],moves=L.code().q,returnPath=L.reverse(L.route),rev=L.code(returnPath,3).q
 const own=(q,k)=>Object.prototype.hasOwnProperty.call(q,k)
 function fresh(style=1){
   if(![0,1,2].includes(style))throw Error('路牌版本未知')
   return {style,phase:'out',z:L.start(),i:0,trail:[],compass:false,peek:false,cells:{},bearing:null}
 }
 function guide(h){
   if(h.phase==='out')return moves[h.i]
   if(h.phase==='arrive')return 'R'
   return ''
 }
 function go(h,c){
   if(h.phase==='arrive'&&c==='R'){
      h.z=L.start('P',3);h.phase='home'
   }else if(h.phase==='out'&&guide(h)===c){
      L.step(h.z,c);h.i++;if(h.i===moves.length)h.phase='arrive'
   }else if(h.phase==='home'){
      L.step(h.z,c)
      if(h.z.at==='A')h.phase='sketch'
   }else throw Error('当前阶段不接收这个动作')
   h.trail.push(c)
 }
 function place(h,k,id){
    if(!keys.includes(k)||!L.nodes.includes(id)||['A','P'].includes(id))throw Error('请在起终点之外放路牌')
    if(h.cells[k]===id)delete h.cells[k]
    else{
      for(let q of keys)if(h.cells[q]===id)delete h.cells[q]
      h.cells[k]=id
    }
 }
 function judge(h){
    let e=L.review(h.z),g=L.mapScore(h.cells,keys)
    const p=L.point('J',2,'A'),answer=h.bearing
    return {travel:e,map:g,angle:p.angle,error:answer===null?null:Math.abs(((answer-p.angle+540)%360)-180)}
 }
 function log(h){
   return {schema:'lane-test/1',style:h.style,trail:h.trail.join(''),compass:h.compass,peek:h.peek,cells:{...h.cells},bearing:h.bearing}
 }
 function read(o){
   if(!o||o.schema!=='lane-test/1'||typeof o.trail!=='string'||o.trail.length>530||typeof o.compass!=='boolean'||typeof o.peek!=='boolean'||!o.cells||typeof o.cells!=='object'||Array.isArray(o.cells))throw Error('试走文档不符')
   let u=fresh(o.style)
   for(let c of o.trail)go(u,c)
   if(o.bearing!==null&&(!Number.isInteger(o.bearing)||Math.abs(o.bearing)>180))throw Error('角度超范围')
   if(new Set(Object.values(o.cells)).size!==Object.keys(o.cells).length)throw Error('路牌重叠')
   for(let [k,id] of Object.entries(o.cells))place(u,k,id)
   u.bearing=o.bearing;u.peek=o.peek;u.compass=o.compass;return u
 }
 function mock(seq,cells={},bearing=null,style=1){let h=fresh(style);for(let c of moves+'R'+seq)go(h,c);h.cells=cells;h.bearing=bearing;return h}
 return {keys,moves,rev,returnPath,fresh,guide,go,place,judge,log,read,mock}
})()
if(typeof module!=='undefined')module.exports={TidalLane,WaySession,Quay}
