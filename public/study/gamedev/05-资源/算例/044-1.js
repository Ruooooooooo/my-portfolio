// 可运行。模拟 8 位模板中的 Replace 与 Equal。
const replace=(old,ref,mask)=>((old & (~mask & 255)) | (ref & mask)) & 255
const equal=(old,ref,mask)=>(old & mask)===(ref & mask)
const mark=replace(10,1,1)
console.log('盖章',mark,'只看最低位',equal(mark,1,1),'看全部位',equal(mark,1,255))
console.assert(mark===11 && replace(mark,0,1)===10,'其余位必须保留')
console.assert(replace(mark,0,0)===11,'写掩码零不清除')
