// The 114 software rasterizer is the source of the immutable geometry observations.
// No pass below uses 114's edge mask. That mask is used only for the tests.
// arrays hold four floats per pixel even for one-channel results, for aliasing practice.
function Expose10(source,opt={}){
 const w=source.n,F=source.frame({kind:2,axis:opt.axis??138,z:215}),N=w*w
 const g=opt.graph||ContactSheet(), px=Float32Array.BYTES_PER_ELEMENT*4
 const lookup=(x,y)=>4*(Math.max(0,Math.min(w-1,y))*w+Math.max(0,Math.min(w-1,x)))
 function run(plan,{share=true,capture=false}={}){
   const bank=[],snap={},log=[],where={},docs={}
   for(let i of plan.active){
     const [name,read,write]=g.passes[i],data={}
     for(let key of read){
       let cell=where[key]
       if(!cell||cell.key!==key)throw Error('premature reuse '+key)
       data[key]=cell.v
     }
     for(let key of write){
       const slot=share?plan.life[key].slot:bank.length
       let cell=bank[slot]
       if(cell&&plan.life[cell.key].end>=i)throw Error('overlap '+cell.key+' '+key)
       if(!cell)bank[slot]=cell={v:new Float32Array(4*N)}
       cell.key=key;cell.v.fill(0)
       where[key]=cell
       data[key]=cell.v
     }
     const {S,C,T,M,H,L,X}=data
     function inside(b,p){
       return T[b+1]===5&&T[b]<=S[b]+1&&T[b]<=S[p]+1
     }
     for(let y=0,k=0;y<w;y++)for(let x=0;x<w;x++,k+=4){
       switch(name){
         case 'A':
           C[k]=F.color[k];C[k+1]=F.color[k+1];C[k+2]=F.color[k+2]
           S[k]=F.field[k]
           break
         case 'B':T[k]=F.field[k+1];T[k+1]=F.field[k+2];break
         case 'C':M[k]=Number(!inside(k,k)&&(inside(lookup(x-1,y),k)||inside(lookup(x+1,y),k)||inside(lookup(x,y-1),k)||inside(lookup(x,y+1),k)))
           break
         case 'D':
           {let h=0
            for(let t=-6;t<=6;t++)h+=M[lookup(x+t,y)]*(7-Math.abs(t))
            H[k]=h/49}
           break
         case 'E':
           {let v=0
            for(let t=-6;t<=6;t++)v+=H[lookup(x,y+t)]*(7-Math.abs(t))
            for(let j=0;j<3;j++)L[k+j]=M[k]?[255,227,137][j]:C[k+j]+v/49*[405,182,46][j]}
           break
         case 'F':
           {const id=T[k+1],tone=.98-Math.min(T[k],600)*.001
            if(M[k]){X[k]=255;X[k+1]=235;X[k+2]=138}
            else if(id){X[k]=(id===5?172:75)*tone;X[k+1]=(id===5?123:202)*tone;X[k+2]=(id===5?100:197)*tone}
            else {X[k]=21;X[k+1]=34;X[k+2]=38}}
           break
         default:throw Error(name)
       }
     }
     for(let key of write)if(capture)snap[key]=data[key].slice()
     log.push(name)
   }
   for(let key of new Set([plan.screen,...plan.hold]))if(key){
     if(where[key].key!==key)throw Error('lost result '+key)
     docs[key]=where[key].v
   }
   return {snap,log:log.join(''),docs,bytes:bank.length*N*px}
 }
 function show(key,arr){
   let out=new Uint8ClampedArray(4*N)
   for(let i=0;i<4*N;i+=4){
     const a=arr[i],id=arr[i+1]
     if('CXL'.includes(key)){out[i]=a;out[i+1]=arr[i+1];out[i+2]=arr[i+2]}
     else if(key==='T'){
       let f=.98-Math.min(a,600)*.001
       if(id===5){out[i]=230*f;out[i+1]=150*f;out[i+2]=104*f}
       else if(id===9){out[i]=38;out[i+1]=166;out[i+2]=174}
       else {out[i]=19;out[i+1]=27;out[i+2]=34}
     }else{
       let b=key==='S'?a/900:(key==='H'?a*4:a)
       out[i]=out[i+1]=out[i+2]=b*255
     }
     out[i+3]=255
   }
   return out
 }
 return {run,show,w,check:F.mask}
}
if(typeof module!=='undefined')module.exports=Expose10
