const Journey={cuts:[{"start":0,"at":[5.267],"depart":7,"span":3.5},{"start":10.5,"at":[12.97,14.24,15.74],"depart":17.26,"span":3.24},{"start":20.5,"at":[23.64,24.83,26.14,27.29,28.51,29.86],"depart":32,"span":4.1}]}
const WaterSound=(()=>{
 const sr=48000,clamp=x=>Math.max(-1,Math.min(1,x))
 function recording(dur,seed=14731){
    let n=Math.trunc(sr*dur),data=[new Float32Array(n),new Float32Array(n)]
    function noise(){seed=seed*48271%2147483647;return seed/1073741824-1}
    function burst(start,time,pan,hz,q,attack,vol,drop=0){
       let off=Math.round(sr*start),count=Math.floor(sr*time),u=0,v=0
       let a=Math.sqrt(.5-.5*clamp(pan)),b=Math.sqrt(.5+.5*clamp(pan))
       for(let i=0;i<count;i++){
         let t=i/sr,f=2*Math.sin(Math.PI*hz*(1+drop*i/count)/sr)
         u+=f*v
         v+=f*(noise()-u-q*v)
         let samp=v*vol*Math.min(1,t/attack)*Math.exp(-5*i/count)*(1-i/count)
         let k=i+off
         for(let j=0;j<3;j++){
           let z=k+[0,1631,3294][j]
           if(z<0||z>=n)continue
           data[0][z]+=samp*(j===0?a:j===1?.17*b:.074*a)
           data[1][z]+=samp*(j===0?b:j===1?.15*a:.063*b)
         }
       }
    }
    function add(id,t=0,x=0){
       if(id==='mirror'){
         burst(t,.155,x,621,.25,.004,.31,-.14)
         burst(t+.041,.195,x,1297,.24,.002,.148,.21)
         burst(t+.206,.31,x,366,.14,.002,.354,-.09)
         burst(t+.218,.213,x,2531,.19,.003,.084)
       }else if(id==='lit'){
         for(let i=0;i<6;i++)burst(t+i*.051,.37,x,959+noise()*460,.24,.026,.067,.74)
         burst(t,.939,x,178,.41,.083,.184,1.48)
         burst(t+.12,.53,x,3311,.54,.077,.074,.36)
       }else if(id==='sail'){
         for(let i=0;i<14;i++){
           let y=i/14
           burst(t+.09+i*.164,.732,y*1.82-.93,467+noise()*213,.94,.106,.314,.77)
           burst(t+.18+i*.164,.568,y*1.82-.93,1538+noise()*772,.82,.096,.122,-.47)
         }
       }else if(id==='lake'){
         for(let i=-2;i<dur*2+1;i++){
           let k=i*.5,side=noise()
           burst(k,2.52,side,246,.88,.58,.362,.14)
           burst(k+.3,1.39,-side,1860,.83,.38,.063,.05)
           burst(k+.176,1+noise()*.46,side,770+306*noise(),.63,.10,.129,.67)
           if(noise()>.13)burst(k+.13,.15,-side,973+300*noise(),.18,.023,.059,1.6)
         }
       }
    }
    function finish(ambient=false){
      let peak=0,sum=0
      for(let ch of data)for(let [i,x] of ch.entries()){
        let s=Math.tanh(x*3.18)*Math.min(1,i/(ambient?5512:64),(n-i)/(ambient?13401:641))
        ch[i]=s;peak=Math.max(peak,Math.abs(s));sum+=s*s
      }
      return {data,sr,n,peak,rms:Math.sqrt(sum/(2*n))}
    }
    return {add,finish}
 }
 function preview(){
    let a=recording(39)
    a.add('lake')
    for(let part of Journey.cuts){
       for(let t of part.at)a.add('mirror',t)
       a.add('lit',part.at.at(-1)+.3,.56)
       a.add('sail',part.depart+.24)
    }
    return a.finish(true)
 }
 function live(){
    let ac=null,enabled=false,air,master,age=0
    function emit(key,x=0){
       if(!enabled)return
       let r=recording(({lake:18,mirror:.64,lit:1.36,sail:3.23})[key],14356+age++)
       r.add(key,0,x)
       let raw=r.finish(key==='lake')
       let b=ac.createBuffer(2,raw.n,sr)
       for(let j=0;j<2;j++)b.copyToChannel(raw.data[j],j)
       let node=ac.createBufferSource();node.buffer=b;node.connect(master)
       node.loop=key==='lake';node.start()
       if(node.loop)air=node
    }
    async function start(){
       if(!ac){ac=new AudioContext();master=ac.createGain();master.gain.value=.78;master.connect(ac.destination)}
       await ac.resume()
       enabled=true
       if(!air)emit('lake')
       master.gain.setTargetAtTime(.78,ac.currentTime,.025)
    }
    function stop(){
       enabled=false
       if(ac){master.gain.setTargetAtTime(0,ac.currentTime,.026);setTimeout(()=>{if(!enabled)ac.suspend()},190)}
    }
    return {emit,start,stop,get enabled(){return enabled}}
 }
 return {recording,preview,live}
})()
const fs=require('node:fs'),a=WaterSound.preview(),raw=Buffer.alloc(44+a.n*4)
raw.write('RIFF');raw.writeUInt32LE(raw.byteLength-8,4);raw.write('WAVEfmt ',8);raw.writeUInt32LE(16,16)
raw.writeUInt16LE(1,20);raw.writeUInt16LE(2,22);raw.writeUInt32LE(a.sr,24);raw.writeUInt32LE(a.sr*4,28)
raw.writeUInt16LE(4,32);raw.writeUInt16LE(16,34);raw.write('data',36);raw.writeUInt32LE(4*a.n,40)
for(let i=0;i<a.n;i++)for(let j=0;j<2;j++)raw.writeInt16LE(Math.round(a.data[j][i]*32767),44+4*i+2*j)
if(!(a.peak<1&&a.rms>.002))throw Error('sound out of range')
fs.writeFileSync(process.argv[2]||'Ripples.wav',raw)
console.log('39s / stereo / 48kHz',a.peak,a.rms)
