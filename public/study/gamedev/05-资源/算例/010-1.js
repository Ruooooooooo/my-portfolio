// 可运行。世界平面为东、北，UI 为右、下。
function marker(player, boat, radius = 80, stop = 0.1) {
  const x = boat[0] - player[0], y = boat[1] - player[1];
  const d = Math.hypot(x, y);
  if (d <= stop) return {arrived:true};
  return { x:160 + radius*x/d, y:120 - radius*y/d,
    degrees: +(-Math.atan2(y,x)*180/Math.PI).toFixed(2) };
}
for (const q of [[5,5],[8,9],[2,1],[-1,-3],[2,5]]) {
  const m = marker([2,1],q);
  console.log(q,m);
  if (!m.arrived) console.assert(Math.abs(Math.hypot(m.x-160,m.y-120)-80)<1e-8);
}
