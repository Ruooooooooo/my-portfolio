// 可运行。把右边的弯道从 9 换成 3，检查是哪个口没接上。
function pair(left, right) {
  const a = (left & 2) !== 0, b = (right & 8) !== 0
  return [a === b, a && b]
}
console.log(pair(10,9),pair(10,3),pair(9,3))
console.assert(pair(9,3)[0] && !pair(9,3)[1])
