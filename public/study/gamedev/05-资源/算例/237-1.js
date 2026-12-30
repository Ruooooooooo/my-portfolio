// 可运行。找两次护纸的合法组合。每行是第一次和第二次按下的时刻。
function pairs(a,b){
  const found=[]
  for(let i=a-3;i<=a;i++)
    for(let j=b-3;j<=b;j++)
      if(j-i>=9) found.push([i,j])
  return found
}
console.log(pairs(182,182),pairs(100,107))
console.assert(pairs(182,182).length===0)
console.assert(pairs(100,107).length===3)
