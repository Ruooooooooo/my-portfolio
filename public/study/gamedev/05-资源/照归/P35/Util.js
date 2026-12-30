const $=id=>document.getElementById(id)
function offer(name,data,mime='application/json'){
 let url=URL.createObjectURL(new Blob([typeof data==='string'?data:JSON.stringify(data,null,2)],{type:mime+';charset=utf-8'})),a=document.createElement('a')
 a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2500)
}
function keepShot(element,name){
 let a=document.createElement('a');a.download=name+'.png';a.href=element.toDataURL('image/png');a.click()
}
