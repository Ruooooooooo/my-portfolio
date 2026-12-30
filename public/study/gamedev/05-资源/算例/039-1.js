// 可运行。由屏幕重心权重回推表面属性，并做一次正向检查。
const lambda=[.25,.5,.25], w=[1,2,4]
const normalize=v=>v.map(x=>x/v.reduce((a,b)=>a+b,0))
const beta=normalize(lambda.map((x,i)=>x/w[i]))
const back=normalize(beta.map((x,i)=>x*w[i]))
console.log('表面权重',beta,'UV',[beta[1],beta[2]])
console.log('投回屏幕',back)
console.assert(back.every((v,i)=>Math.abs(v-lambda[i])<1e-9),'投影往返')
console.assert(Math.abs(beta[2]-1/9)<1e-9,'远端权重')
