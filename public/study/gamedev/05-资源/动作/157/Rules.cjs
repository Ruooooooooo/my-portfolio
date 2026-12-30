const FerryFace=(()=>{
 const names=['SmileL','SmileR','BlinkL','BlinkR','Jaw','Brow','Bounce']
 const keys=names.concat(['FixL','FixR','LidFixL','LidFixR','TrailFixL','TrailFixR'])
 const pal={ivory:'ffe1ab',light:'fff2c6',black:'142d38',hair:'154556',glaze:'328483',pale:'87c7b2',gold:'ffa938',brass:'bc692a',red:'cd432b',rose:'f98962',lip:'732438',gleam:'fffef1'}
 const clamp=x=>Math.min(1,Math.max(0,x)),bell=x=>Math.exp(-x*x),S=.1
 const zero=Object.fromEntries(names.map(k=>[k,0]))
 function build(){
  let make=(q,write=false)=>{
   let pts=[],faces=[],colors=[],marks={}
   function point(x,y,z){pts.push([x*S,y*S,z*S]);return pts.length-1}
   function tris(a,b,c,col){if(!write)return;faces.push([a,b,c]);colors.push(col)}
   function shell(n,m,col,fn,rev=false){
     let base=pts.length
     for(let j=0;j<=m;j++){
       for(let i=0;i<n;i++){
         const t=2*Math.PI*i/n
         let p=fn(Math.cos(t),Math.sin(t),j/m,i,j)
         point(...p)
         if(j===0)continue
         let a=base+(j-1)*n+i,b=base+(j-1)*n+(i+1)%n,c=a+n,d=b+n
         let k=typeof col==='function'?col(i,j):col
         if(rev){tris(a,c,b,k);tris(c,d,b,k)}
         else{tris(a,b,c,k);tris(c,b,d,k)}
       }
     }
     return base
   }
   function ball(k,x,y,z,w,d,h,n=24,m=12){
     return shell(n,m,k,(c,s,t)=>{let a=(t-.5)*Math.PI*.99999;return [x+w*c*Math.cos(a),y+d*s*Math.cos(a),z+h*Math.sin(a)]})
   }
   function lathe(k,r1,r2,z1,z2,depth=.83,n=52){
     return shell(n,1,k,(c,s,t)=>[c*(r1+(r2-r1)*t),s*depth*(r1+(r2-r1)*t),z1+t*(z2-z1)])
   }
   function warp(x,y,z){
     let mask=clamp(-y/.3),sgn=x>=0?1:-1,v=q[x>=0?'SmileL':'SmileR'],cheek=bell((Math.abs(x)-.395)/.19)*bell((z+.198)/.195)*mask
     let chin=clamp((-z-.25)/.55)
     return [x+sgn*.017*cheek*v,y-.038*cheek*v+.029*chin*q.Jaw*mask,z+.051*cheek*v-.085*chin*q.Jaw+.030*cheek*q.Bounce]
   }
   function skin(x,z,h=0){
     let y=-.648*Math.sqrt(Math.max(.001,1-(x/.815)**2-(z/.89)**2))
     let p=warp(x,y,z);p[1]-=h;return p
   }
   // Color inlays are concentric rings on the front ellipsoid, same vertex order in every key.
   function inlay(k,fn,n=28,m=4){
     return shell(n,m,k,(c,s,u,i,j)=>fn(c*Math.max(.001,u),s*Math.max(.001,u),i,j),true)
   }
   shell(64,40,'ivory',(c,s,t)=>{let h=(t-.5)*Math.PI*.999999;return warp(.815*Math.cos(h)*c,.648*Math.cos(h)*s,.89*Math.sin(h))})
   for(let d of [-1,1]){
     let side=d>0?'L':'R',sm=q['Smile'+side],bl=q['Blink'+side]
     ball('gold',d*.784,0,-.066,.116,.097,.144)
     ball('red',d*.804,-.062,-.068,.064,.052,.082)
     ball('glaze',d*.814,-.025,-.28,.063,.058,.099)
     ball('hair',d*.708,-.09,.216,.100,.171,.224)
     let lid=(u,v,zoff=0)=>skin(d*.319+u*.079,.033+v*(.108-.098*bl)+.034*sm+bl*(.025-.043*u*u)+zoff,.019)
     let eye=inlay('black',(u,v)=>lid(u,v),32,5)
     marks['LidTop'+side]=eye+160+8;marks['LidBottom'+side]=eye+160+24
     inlay('gleam',(u,v)=>{let p=lid(-.264+.225*u,.34+.164*v);p[1]-=.006*(1-bl)-.027*bl;return p},18,2)
     inlay('black',(u,v)=>skin(d*.324+.145*u,.239+.026*v+.042*(1-u*u)+.019*u*d+.090*q.Brow+.013*sm,.021),32)
     let cheek=inlay('rose',(u,v)=>skin(d*.446+.111*u,-.187+.044*v,.015))
     marks['Cheek'+side]=cheek
     for(let j=0;j<3;j++){
       let v=d*(.422+.037*j)
       inlay('red',(c,s)=>skin(v+.008*c+.007*s,-.180+.014*s,.021),12,2)
     }
   }
   ball('rose',0,-.647,-.104,.044,.037,.028)
   function mouth(u,v,h){
     let r=clamp(.5+u*1.8),sm=q.SmileR*(1-r)+q.SmileL*r,j=q.Jaw
     let x=u*(.28+.11*sm+.07*j-.08*j*sm)
     let z=-.344+.032*u*u+sm*(.109*u*u-.012)-j*(.096-.066*u*u)+v*(.021+.119*j+.014*sm-.031*j*sm)
     return skin(x,z,h)
   }
   let lip=inlay('lip',(u,v)=>mouth(u,v,.032),48,7)
   marks.CornerL=lip+48*7;marks.CornerR=lip+48*7+24
   marks.UpperLip=lip+48*7+12;marks.LowerLip=lip+48*7+36
   inlay('red',(u,v)=>mouth(.62*u,.38*v-.47,.039),32,3)
   // Dark collar, lacquered cap, bronze edges and a lit ship emblem.
   lathe('hair',.55,.35,-1.13,-.758)
   lathe('gold',.552,.531,-1.126,-1.086)
   lathe('red',.449,.423,-.947,-.9)
   ball('gold',0,-.429,-.99,.065,.049,.065)
   ball('hair',0,.03,.522,.886,.717,.456,48,16)
   lathe('hair',.865,.836,.402,.594)
   lathe('glaze',.919,.871,.475,.616)
   lathe('gold',.871,.866,.613,.633)
   lathe('brass',.937,.917,.462,.479)
   lathe((i,j)=>i%6===0?'glaze':'hair',.875,.285,.632,.974,.83,60)
   ball('gold',0,0,.998,.167,.167,.095)
   ball('red',0,0,1.082,.079,.079,.080)
   ball('gold',0,-.749,.557,.137,.058,.136)
   ball('red',0,-.795,.557,.108,.025,.108)
   ball('light',0,-.82,.563,.034,.015,.066)
   for(let i of [-3,-2,-1,1,2,3]){
     let a=i*.269
     ball('gold',.899*Math.sin(a),-.752*Math.cos(a),.548,.026,.022,.025,12,6)
   }
   return {pts,faces,colors,marks}
  }
  let mesh=make(zero,true),delta={}
  for(let name of names){
    let q=make({...zero,[name]:1})
    delta[name]=q.pts.map((p,i)=>p.map((v,k)=>v-mesh.pts[i][k]))
  }
  for(let s of ['L','R']){
    let q=make({...zero,Jaw:1,['Smile'+s]:1})
    delta['Fix'+s]=q.pts.map((p,i)=>p.map((v,k)=>v-mesh.pts[i][k]-delta.Jaw[i][k]-delta['Smile'+s][i][k]))
  }
  for(let s of ['L','R'])for(let name of ['Smile'+s,'Bounce']){
    let k=name==='Bounce'?'TrailFix':'LidFix'
    let q=make({...zero,['Blink'+s]:1,[name]:1})
    delta[k+s]=q.pts.map((p,i)=>p.map((v,j)=>v-mesh.pts[i][j]-delta['Blink'+s][i][j]-delta[name][i][j]))
  }
  return {...mesh,delta,pal}
 }
 function weights(w,fix=true){
   let a={...zero,...w}
   for(let n of names)a[n]=clamp(a[n])
   return {...a,FixL:fix?a.Jaw*a.SmileL:0,FixR:fix?a.Jaw*a.SmileR:0,LidFixL:fix?a.BlinkL*a.SmileL:0,LidFixR:fix?a.BlinkR*a.SmileR:0,TrailFixL:fix?a.BlinkL*a.Bounce:0,TrailFixR:fix?a.BlinkR*a.Bounce:0}
 }
 function deform(mesh,w){
   let pts=mesh.pts.map(p=>p.slice())
   for(let k of keys){
    if(!w[k])continue
    let ds=mesh.delta[k]
    for(let i=0;i<pts.length;i++)for(let c=0;c<3;c++)pts[i][c]+=w[k]*ds[i][c]
   }
   return pts
 }
 return {names,keys,zero,pal,build,weights,deform}
})()
if(typeof module==='object')module.exports=FerryFace
const Capture=(()=>{
 const controls=FerryFace.names.slice(0,6),fps=30
 const low=[.08,.11,.06,.09,.12,.04],high=[.88,.91,.94,.94,.84,.82]
 const sat=x=>Math.max(0,Math.min(1,x))
 function source(){
   let rows=[]
   for(let f=0;f<=60;f++){
    function ramp(a,b){let t=sat((f-a)/(b-a));return t*t*(3-2*t)}
    let y=[ramp(5,14)-ramp(43,51),ramp(14,22)-ramp(43,51),ramp(11,13)-ramp(14,17),ramp(44,46)-ramp(47,50),ramp(22,28)-ramp(36,42),ramp(19,24)-ramp(38,43)]
    let confidence=(f>=31&&f<=34)?.1:1
    let values=controls.map((k,j)=>confidence<.5?0:Math.min(1,low[j]+(high[j]-low[j])*y[j]+(f<4?0:.012*Math.sin(f*1.7+j*3.9))))
    rows.push({f,confidence,values})
   }
   return rows
 }
 function stream(rows=source(),{smooth=.035,calibrate=true,mirror=false,hold=2,amp=.65}={}){
   let previous=controls.map(()=>0),lost=0,trail=0,result=[]
   if(!Number.isFinite(smooth)||smooth<0||!Number.isInteger(hold)||hold<0)throw Error('options')
   for(let [i,r] of rows.entries()){
     if(r.f!==i||r.values.length!==6||[...r.values,r.confidence].some(x=>!Number.isFinite(x)||x<0||x>1))throw Error('invalid input at '+i)
     let input=r.values.slice()
     if(mirror)input=[input[1],input[0],input[3],input[2],input[4],input[5]]
     let target=input.map((x,j)=>calibrate?sat((x-low[j])/(high[j]-low[j])):x)
     let valid=r.confidence>=.5
     lost=valid?0:lost+1
     if(!valid)target=lost<=hold?previous.slice():controls.map(()=>0)
     let frame={}
     for(let j=0;j<6;j++){
       let tau=valid?(j===2||j===3?smooth*.35:smooth):.1
       let a=tau===0?1:1-Math.exp(-1/(fps*tau))
       previous[j]+=a*(target[j]-previous[j])
       frame[controls[j]]=previous[j]
     }
     let mean=.5*(frame.SmileL+frame.SmileR)
     trail+=(mean-trail)*(1-Math.exp(-1/(fps*.085)))
     frame.Bounce=sat(amp*trail)
     result.push({f:i,valid,lost,frame,target})
   }
   return result
 }
 return {controls,fps,low,high,source,stream}
})()
if(typeof module==='object')module.exports={FerryFace,Capture}
