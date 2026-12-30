function sounds259(){
 let c,master,clock,pan,noise,on=false,rumble
 const clamp=x=>Math.max(-1,Math.min(1,x))
 const source=(obj,x,a=1)=>{
    let p=c.createStereoPanner(),gain=c.createGain()
    p.pan.value=clamp(x);gain.gain.value=a
    obj.connect(p);p.connect(gain);gain.connect(master)
    return {p,gain}
 }
 function burst(hz,length,x,gain,delay=0){
    let n=c.createBufferSource(),filter=c.createBiquadFilter(),v=c.currentTime+delay
    n.buffer=noise;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=1.4
    n.connect(filter)
    let m=source(filter,x)
    m.gain.gain.setValueAtTime(.001,v)
    m.gain.gain.linearRampToValueAtTime(gain,v+.004)
    m.gain.gain.exponentialRampToValueAtTime(.0001,v+length)
    n.start(v,.1,length+.01)
 }
 async function start(center=1500){
   if(!c){
      c=new AudioContext()
      master=c.createGain();master.gain.value=0;master.connect(c.destination)
      noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate)
      let data=noise.getChannelData(0),k=137
      for(let i=0;i<data.length;i++){k=k*16807%2147483647;data[i]=k/1073741824-1}
      let air=c.createBufferSource(),low=c.createBiquadFilter()
      air.buffer=noise;air.loop=true;air.connect(low);low.type='lowpass';low.frequency.value=442
      pan=source(low,-.9,.15);air.start()
      let core=c.createBufferSource(),thrum=c.createBiquadFilter()
      core.buffer=noise;core.loop=true;thrum.type='bandpass';thrum.frequency.value=106;thrum.Q.value=8
      core.connect(thrum);rumble=source(thrum,0,.29);core.start()
   }
   await c.resume()
   on=true;master.gain.setTargetAtTime(.65,c.currentTime,.022)
   orient(center)
 }
 function orient(center){
   if(!on)return
   let ts=c.currentTime
   pan.p.pan.setTargetAtTime(clamp((385-center)/920),ts,.05)
   pan.gain.gain.setTargetAtTime(.34/(1+Math.abs(385-center)/460),ts,.04)
   rumble.p.pan.setTargetAtTime(clamp((1370-center)/920),ts,.05)
 }
 function tick(center,n){
   if(!on||n===clock)return
   clock=n
   let dx=1916-center
   burst(n%2?1882:1590,.046,clamp(dx/900),.38/(1+Math.abs(dx)/670))
   if(n%6===1){
     let x=clamp((2301-center)/850)
     burst(720,.152,x,.41,.03);burst(2710,.095,x,.38,.142)
   }
 }
 function move(i,center){
   if(!on)return
   let pos=clamp((SearchRoll.items[i][1]-center)/890)
   if(i===5){burst(700,.16,pos,.6);burst(2900,.086,pos,.47,.082);burst(610,.118,pos,.54,.17)}
   else if(i===4)burst(1780,.09,pos,.36)
   else {burst(i===2||i===6?611:3800,.32,pos,.22);burst(1680,.16,pos,.16,.11)}
 }
 function stop(){
   on=false
   if(c){master.gain.setTargetAtTime(0,c.currentTime,.013);setTimeout(()=>{if(!on)c.suspend()},160)}
 }
 return {start,orient,tick,move,stop,get active(){return on},get context(){return c}}
}
