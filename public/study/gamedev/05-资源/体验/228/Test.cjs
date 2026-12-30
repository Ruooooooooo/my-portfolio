const S=require('./Rules.cjs'),a=require('node:assert/strict')
let n=0
a.equal(S.bound().last,377)
for(let f=275;f<=419;f++)a.equal(S.probe({override:f}).final.hit,f<=377)
for(let style of Object.keys(S.styles))for(let pan=170;pan<=600;pan+=5)for(let w=0;w<=350;w+=5){
 let {first,lead}=S.visible(S.twin(),2,pan,w,style)
 let d=style!=='lamp'?144:Math.min(144,Math.max(0,Math.floor((1000-w-54-pan)/3)))
 a.equal(lead,d);a.equal(first,419-d);n++
}
console.log(n,'layouts',145,'start times',S.bound(),S.ratio('#8e7738','#fff6ce'))
