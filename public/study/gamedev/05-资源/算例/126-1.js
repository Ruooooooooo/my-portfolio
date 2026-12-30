// 可运行。单核逐层模拟，同层的对子之间互不重叠。
const keep=[1,0,1,1,0,1,0,1], t=keep.slice(), n=t.length
for(let d=1;d<n;d*=2){
  for(let j=2*d-1;j<n;j+=2*d)t[j]+=t[j-d]
  console.log("上行",d,t.join(" "))
}
const count=t[n-1]
t[n-1]=0
for(let d=n/2;d>=1;d/=2){
  for(let j=2*d-1;j<n;j+=2*d){
    let left=t[j-d];t[j-d]=t[j];t[j]+=left
  }
  console.log("下行",d,t.join(" "))
}
const ids=new Array(count)
keep.forEach((v,i)=>{if(v)ids[t[i]]=i})
console.log("名单",ids.join(","))
console.assert(ids.join(",")==="0,2,3,5,7")
