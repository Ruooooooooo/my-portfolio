// 可运行。限时方案的一次新按键，已知它属于哪一格。
function settle(before, target, edge) {
  if (edge >= 744 && edge < 840 && edge >= before && edge <= target)
    return ['护灯',edge]
  return target >= 840 ? ['归岸',840] : ['未决定',null]
}
for (const f of [743,744,839,840]) console.log(f,settle(743,920,f))
console.assert(settle(743,920,839)[0] === '护灯')
