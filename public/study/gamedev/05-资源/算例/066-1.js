// 可运行。只估表面积的理想有效格数，不含边距、打包与压缩。
const baseArea=84, narrowArea=0.45;
for (const [big,small] of [[12,12],[60,60],[12,60]]) {
  const count=baseArea*big**2+narrowArea*small**2;
  console.log("主体和窄面密度",big,small,"有效格",Math.ceil(count),"窄面高",.05*small);
}
console.assert(Math.abs(.05*60-3)<1e-6);
