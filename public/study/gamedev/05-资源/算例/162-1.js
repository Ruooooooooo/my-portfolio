// 可运行。改变 rate 或 hz，模拟整整一秒。
let hz=120, rate=25, balance=0, births=[]
for(let k=1;k<=hz;k++){
  balance+=rate
  while(balance>=hz){
    births.push(k)
    balance-=hz
  }
}
console.log(births.slice(0,8),births.length,balance)
console.assert(births.length===rate && balance===0)
