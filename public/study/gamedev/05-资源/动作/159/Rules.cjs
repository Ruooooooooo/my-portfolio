const SoftLab=(()=>{
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
 const mul=(p,f)=>[p[0]*f,p[1]*f,p[2]*f],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
 const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
 const len=p=>Math.sqrt(dot(p,p)),unit=p=>mul(p,1/Math.max(1e-9,len(p)))
 function tet(a,b,c,d){
    let u=sub(b,a),v=sub(c,a),w=sub(d,a),B=mul(cross(v,w),1/6),C=mul(cross(w,u),1/6),D=mul(cross(u,v),1/6)
    return {value:dot(u,B),g:[mul(add(add(B,C),D),-1),B,C,D]}
 }
 function build(kind='rope'){
    let rest=[],w=[],edges=[],cells=[],faces=[],groups=[]
    function point(p,m){rest.push(p);w.push(m?1/m:0);return rest.length-1}
    function edge(a,b,c,tag){edges.push({nodes:[a,b],d:len(sub(rest[a],rest[b])),c,tag,L:0})}
    if(kind==='stamp'){
      let id=(x,y,z)=>x+3*y+9*z
      for(let k=0;k<27;k++){
        let x=k%3,y=Math.floor(k/3)%3,z=Math.floor(k/9)
        let a=(x-1)*.18,b=(y-1)*.18
        point([a*.96-b*.28,.91+a*.28+b*.96,(z-1)*.18],.035)
        if(x)edge(k,k-1,.005,'stretch')
        if(y)edge(k,k-3,.005,'stretch')
        if(z)edge(k,k-9,.005,'stretch')
      }
      const tri=new Map(),diags=new Set()
      for(let x=0;x<2;x++)for(let y=0;y<2;y++)for(let z=0;z<2;z++){
        let o=id(x,y,z)
        for(let u of [1,3,9])for(let v of [1,3,9])if(u!==v){
          let pts=[o,o+u,o+u+v,o+13],measure=()=>tet(...pts.map(j=>rest[j])).value
          if(measure()<0)[pts[1],pts[2]]=[pts[2],pts[1]]
          cells.push({nodes:pts,d:measure(),c:.00000035,tag:'volume',L:0})
          for(let i of pts)for(let j of pts)if(i<j&&len(sub(rest[i],rest[j]))>.19&&!diags.has(i*27+j)){diags.add(i*27+j);edge(i,j,.015,'shear')}
          let [a,b,c,d]=pts
          for(let f of [[b,c,d],[a,d,c],[a,b,d],[a,c,b]]){
             let key=f.slice().sort((a,b)=>a-b).join(',')
             if(tri.has(key))tri.delete(key);else tri.set(key,f)
          }
        }
      }
      faces=[...tri.values()]
    }else{
      let hair=kind==='hair'
      for(let j=0;j<(hair?7:1);j++){
        let ids=[]
        for(let i=0;i<=(hair?12:16);i++){
           let t=i/(hair?12:16),x=hair?.023*(j-3)*(1+t)+.09*Math.sin(t*5+.05*j):0
           let k=point([x,1.22-t*(hair?.74-.018*Math.abs(j-3):.96),hair?.016*Math.sin(j*3.6):0],i<=(hair?1:0)?0:hair?.004:i===16?.12:.016)
           ids.push(k)
           if(i)edge(k-1,k,hair?.00011:.00019,'stretch')
           if(i>=2)edge(k-2,k,hair?.0015:.04,'bend')
        }
        groups.push(ids)
      }
    }
    return {rest,w,edges,cells,faces,groups}
 }
 function simulate(kind='rope',{rate=120,rounds=5,method='XPBD',bend=true,volume=true,contact=true,flex=1,wind=1}={}){
   if(![30,60,120,240].includes(rate)||!['XPBD','PBD'].includes(method)||!Number.isInteger(rounds)||rounds<1||rounds>24||!(flex>=0&&flex<=20&&wind>=0&&wind<=5))throw Error('parameters')
   let m=build(kind),{rest,w,edges,cells,groups}=m,h=1/rate
   let p=rest.map(v=>v.slice()),vel=rest.map(v=>[0,0,0]),rows=[]
   let rules=edges.filter(e=>bend||e.tag!=='bend').concat(volume?cells:[]),center=[.195,.715,0],radius=.127
   function push(k,u,t){let a=p[k];a[0]+=u[0]*t;a[1]+=u[1]*t;a[2]+=u[2]*t}
   function solve(rule){
      let ids=rule.nodes,g,y,sum=0
      if(ids.length===2){
        let d=sub(p[ids[0]],p[ids[1]]);y=len(d)
        if(y<1e-10)return
        g=[mul(d,1/y),mul(d,-1/y)]
      }else{
        let r=tet(p[ids[0]],p[ids[1]],p[ids[2]],p[ids[3]])
        g=r.g;y=r.value
      }
      for(let i=0;i<ids.length;i++)sum+=w[ids[i]]*dot(g[i],g[i])
      if(sum<=1e-15)return
      let a=method==='XPBD'?rule.c*flex/(h*h):0,dl=(-(y-rule.d)-a*rule.L)/(sum+a)
      rule.L+=dl
      for(let i=0;i<ids.length;i++)push(ids[i],g[i],w[ids[i]]*dl)
   }
   function capture(f){
      let ratio=0,min=Infinity,max=0,pen=0,mean=0,n=0
      for(let e of edges)if(e.tag==='stretch'){
        let strain=len(sub(p[e.nodes[0]],p[e.nodes[1]]))/e.d-1
        max=Math.max(max,strain);mean+=Math.abs(strain);n++
      }
      for(let c of cells){let r=tet(...c.nodes.map(k=>p[k])).value/c.d;ratio+=r;min=Math.min(min,r)}
      for(let q of p)pen=Math.max(pen,-q[1],kind==='stamp'?0:radius-len(sub(q,center)))
      rows.push({f,p:p.map(q=>q.slice()),ratio:cells.length?ratio/cells.length:null,min:cells.length?min:null,max,mean:mean/n,pen})
   }
   capture(0)
   for(let i=1;i<=rate*2;i++){
     let old=p.map(v=>v.slice()),t=i*h
     let sx=kind==='stamp'?0:-.18+.36*Math.cos(4.1*t)*Math.sin(Math.min(t*3,1.57))+.18*Math.exp(-5*t)
     for(let k=0;k<p.length;k++){
       if(!w[k]){p[k]=add(rest[k],[sx,0,0]);continue}
       let gust=kind==='stamp'?0:wind*(4+6*Math.cos(4*t+1.4*p[k][1]))
       vel[k]=add(mul(vel[k],Math.exp(-h*(kind==='stamp'?1.3:1.9))),mul([gust,-9.81,.2*gust],h))
       push(k,vel[k],h)
     }
     for(let e of rules)e.L=0
     for(let j=0;j<rounds;j++){
       for(let k=0;k<rules.length;k++)solve(rules[j%2?rules.length-1-k:k])
       for(let k=0;k<p.length;k++)if(w[k]){
          if(contact&&kind!=='stamp'){
             let d=sub(p[k],center),r=len(d)
             if(r<radius)p[k]=add(center,r>1e-9?mul(d,radius/r):[0,0,radius])
          }
          if(p[k][1]<0)p[k][1]=0
       }
     }
     vel=p.map((v,k)=>w[k]?mul(sub(v,old[k]),1/h):[0,0,0])
     if(i%(rate/30)===0)capture(i/(rate/30))
   }
   return {kind,m,rows,center,radius}
 }
 return {tet,build,simulate}
})()
if(typeof module==='object')module.exports=SoftLab
