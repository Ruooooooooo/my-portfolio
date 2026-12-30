async function timeLight(f,b,t,o={},n=19,notice=()=>{}){
 const gl=f.gl,ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
 if(!ext)throw Error('当前浏览器未开放 GPU 计时。')
 const debug=gl.getExtension('WEBGL_debug_renderer_info')
 const backend=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'不公开'
 const yieldFrame=()=>new Promise(ok=>requestAnimationFrame(ok))
 const disjoint=()=>gl.getParameter(ext.GPU_DISJOINT_EXT)
 let out=[],info
 disjoint()
 for(let i=0;i<9;i++){info=f.draw(b,t,o);await yieldFrame()}
 for(let i=0;i<n;i++){
    notice('测量中　'+(i+1)+' / '+n)
    const q=gl.createQuery()
    try{
       if(disjoint())throw Error('GPU 时钟中断，未采用本轮。')
       gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
       info=f.draw(b,t,o)
       gl.endQuery(ext.TIME_ELAPSED_EXT)
       gl.flush()
       let start=performance.now()
       while(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)){
         if(performance.now()-start>3500)throw Error('等待 GPU 超时。')
         await yieldFrame()
       }
       if(disjoint())throw Error('GPU 时钟中断，未采用本轮。')
       let ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
       if(!(Number.isFinite(ms)&&ms>0))throw Error('未获得有效的 GPU 时间。')
       out.push(ms)
    }finally{gl.deleteQuery(q)}
    await yieldFrame()
 }
 const sorted=out.slice().sort((a,b)=>a-b),pct=x=>sorted[Math.ceil(n*x)-1]
 return {v:'canal-timing/1',date:new Date().toISOString(),browser:navigator.userAgent,backend,query:'EXT_disjoint_timer_query_webgl2',rejectedDisjoint:true,warmup:9,frame:info.stats,opts:o,bay:b.index,state:b.s,seconds:t,ms:out,p50:pct(.5),p95:pct(.95),min:sorted[0],max:sorted.at(-1)}
}
