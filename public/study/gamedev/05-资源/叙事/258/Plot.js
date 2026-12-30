const Negatives=(()=>{
 const L=LastShift
 function graph(count){
   const g=L.enumerate(count)
   const cols=Array.from({length:count+2},()=>[])
   const edges=new Map(),lookup=new Map(),rows=new Map()
   for(let path of g.all){
     let s=L.start(count),prev=null
     for(let i=0;i<=path.length;i++){
       let prefix=path.slice(0,i)
       if(i)s=L.advance(s,path[i-1])
       let id=L.tag(s)
       if(!lookup.has(id)){
          let obj={id,x:i,y:0,paths:[],s,k:path[i-1]||'',title:prefix.map(k=>L.labels[k]).join('　')}
          lookup.set(id,obj);cols[i].push(obj)
       }
       let node=lookup.get(id)
       node.paths.push(path)
       if(prev){
          let key=prev.id+'/'+node.id
          if(!edges.has(key))edges.set(key,{key,a:prev,b:node,paths:[]})
          edges.get(key).paths.push(path)
       }
       prev=node
     }
   }
   let end=cols.at(-1)
   end.sort((a,b)=>L.finals.indexOf(a.s.end)-L.finals.indexOf(b.s.end))
   cols.forEach((col,i)=>{
      if(i>1&&i<count+1)col.sort((a,b)=>a.s.mask-b.s.mask)
      col.forEach((n,j)=>{n.y=j})
   })
   return {cols,edges:[...edges.values()],nodes:[...lookup.values()],g}
 }
 const pair=(a,b)=>a.length===b.length&&a.every((k,i)=>k===b[i])
 function layout(q){
   const n=q.nodes.length
   let h=496,w=1170
   for(let col of q.cols){
      for(let p of col){
         let last=p.s.end
         p.cx=last?1042:43+780*p.x/(q.cols.length-2)
         if(!p.x)p.cx=38
         p.cy=53+(p.y+.5)*(h-80)/col.length
         if(p.x===1&&!last&&q.cols.length===3)p.cx=568
         if(!last&&p.x>0&&q.cols.length===4)p.cx=70+p.x*345
         if(!last&&p.x>0&&q.cols.length===5)p.cx=35+p.x*260
      }
   }
   return {q,w,h}
 }
 function svg(parent,count,A,B,onSelect,selected=''){
   let {q,w,h}=layout(graph(count))
   const ns='http://www.w3.org/2000/svg'
   const add=(t,a,txt,base=parent)=>{
      let el=document.createElementNS(ns,t)
      for(let k in a)el.setAttribute(k,a[k])
      if(txt!=null)el.textContent=txt
      base.append(el);return el
   }
   parent.replaceChildren()
   parent.setAttribute('viewBox','0 0 '+w+' '+h)
   let colors=['#a79e86','#9f311a','#1c6464','#1d322e']
   function used(p,v){let target=p.b||p
    return v.length>=target.x&&p.paths.some(full=>pair(full.slice(0,v.length),v))
   }
   function through(p){return (used(p,A)?1:0)+(used(p,B)?2:0)}
   let rank=(a,b)=>through(a)-through(b)
   for(let col of q.cols){
      let f=col[0],x=f.cx
      add('text',{x,y:29,'text-anchor':f.s.end?'start':'middle',fill:'#544e44','font-size':17},!f.x?'入场':f.s.end?'收场　'+col.length+' 种状态':'第 '+f.x+' 次后　'+col.length+' 种')
      add('line',{x1:x,y1:47,x2:x,y2:h-14,stroke:'#c3baa4','stroke-dasharray':'2 5'})
   }
   for(let e of q.edges.sort(rank)){
      let a=e.a,b=e.b,f=(a.cx+b.cx)*.5,hue=through(e)
      add('path',{d:'M'+a.cx+' '+a.cy+' C'+f+' '+a.cy+' '+f+' '+b.cy+' '+b.cx+' '+b.cy,stroke:colors[hue],fill:'none','stroke-width':hue?4:1.4,opacity:hue?1:.58})
   }
   for(let n of q.nodes.sort(rank)){
      let hue=through(n),g=add('g',{role:'button',tabindex:0,'aria-label':(n.title||'全部')+' '+n.paths.length+' 条','data-key':n.id})
      let call=()=>onSelect(n)
      g.onclick=call;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();call()}}
      add('title',{},(n.title||'入场')+' 等，共 '+n.paths.length+' 条完整路线',g)
      add('circle',{cx:n.cx,cy:n.cy,r:selected===n.id?10:7,stroke:selected===n.id?'#ecac29':'#f9f2df','stroke-width':3,fill:colors[hue]||'#333'},null,g)
      if(!n.x||n.s.end)continue
      let name=n.x===1?L.labels[n.k]:String(n.s.mask).padStart(2,'0')
      let x=n.cx-16,y=n.cy-9
      add('text',{x,y,'text-anchor':'end',fill:colors[hue]===colors[0]?'#4b473c':colors[hue],'font-size':17,stroke:'#f7f2e7','stroke-width':6,'paint-order':'stroke','font-weight':hue?700:400},name,g)
   }
   for(let e of L.finals){
      let pts=q.cols.at(-1).filter(p=>p.s.end===e)
      if(!pts.length)continue
      let x=1067,y=(pts[0].cy+pts.at(-1).cy)/2
      add('line',{x1:x-10,y1:pts[0].cy-5,x2:x-10,y2:pts.at(-1).cy+5,stroke:'#aa9c77','stroke-width':2})
      add('text',{x,y:y+6,'font-size':17,fill:'#39392d'},L.labels[e])
   }
 }
 return {graph,pair,svg}
})()
