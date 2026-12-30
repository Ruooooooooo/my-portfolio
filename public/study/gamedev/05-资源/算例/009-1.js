// 可运行。单位是米，返回归一化透明度。
function hint(d, near, far, p) {
  if (![d, near, far, p].every(Number.isFinite) ||
      d < 0 || near < 0 || far <= near || p <= 0)
    throw new RangeError("检查距离区间和正幂次");
  const t = Math.max(0, Math.min(1, (far - d) / (far - near)));
  return t ** p;
}
for (const d of [0, 2, 3, 4, 5, 6, 8])
  console.log(d, hint(d, 2, 6, 2));
const p = Math.log(0.35) / Math.log(0.5);
console.log("新幂次", p.toFixed(4));
console.assert(Math.abs(hint(4, 2, 6, p) - 0.35) < 1e-9);
console.assert(hint(8, 2, 6, 2) === 0);
