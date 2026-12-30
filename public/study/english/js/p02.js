"use strict";
function parcelLesson(c,u,stage){
 const note=(id,label)=>noteArea('P02-'+id,label,3);
 const record=()=>btn(icon('mic',18)+'录下来听听','record-free');
 const pair=(code,label)=>soundBtn([...code].join('^'),label);
 const example=(line,meaning)=>'<div class="actions">'+readLink(line)+btn('跟读','shadow','',attrs({line}))+pin(line,meaning,3)+'</div>';
 const check=(id,code)=>writeCheck('P02-'+id,'按听到的顺序写字母',code,true,'每听到一个字母写一格');
 if(stage==='text')return `
 <p class="leadline">那张老照片放大以后，车筐里的猫有半张桌子那么大。摄影社给它订了个框。今天，框到了。</p>
 ${topicArt(u)}
 <p>快递点的伯恩山犬把蓝围巾往肩上一甩，推来一只扁纸箱。你刚伸手，瞥见箱角的字母。</p>
 <blockquote lang="en">PICKUP SLIP　·　BOX B<br>ON THE BOX　·　P</blockquote>
 <p>上面一行是取件条，下面一行是箱子上的字。现在能签收吗？</p>
 <div class="passage"><p lang="en">“P?”</p><p lang="en">“B as in book.”</p><p lang="en">“Box B?”</p><p lang="en">“That’s right.”</p>
 ${soundBtn("P^B as in book.^Box B?^That's right.",'听四句 · 合成音拼接')}
 ${fold('对照中文','<p>伯恩山犬：“P？”<br>你：“B，book 开头的 B。”<br>伯恩山犬：“B 箱？”<br>你：“对。”</p>')}</div>
 ${quiz('P02-slip','你说 That’s right 的时候，确认了什么？',['对方刚复述的 B 箱','眼前的 P 箱可以拿走','箱里装的是书'],'Box B? 是紧挨着的那句问话。That’s right. 确认的是这个编号。book 只是拿来认字母的；还要等他换箱。')}
 <p>柜台后传来一阵纸板擦过纸板的声音。这回箱角写着 B。你把取件条贴在旁边，两个 B 挨在一起，才签了字。</p>
 <h2>把车筐里的自行车借来用一下</h2>
 <p>刚才用的是书。还记得车架上写着“青橘”的那辆车吗？你也可以说 <b lang="en">B as in bike.</b> 对方听漏了开头那一下，听到后面的 <i>bike</i>，还有机会把 B 找回来。</p>
 ${example('B as in book.','用 book 确认字母 B。')}
 <p>把四张字母卡 <b>B　P　D　T</b> 放在桌上。按顺序给这四件东西配卡：<i>tea · bike · desk · pen</i>。再试两张名牌：<i>Pat · Dan</i>。只看开头，不必背名字。</p>
 ${fold('翻过卡片','<p>T、B、D、P。名牌依次是 P 和 D。碰到陌生名字，照样可以用 pen 和 desk 报出首字母。</p>')}
 ${fold('下一位来取件的人也碰到了同样的事',passage(u)+closeReading(u.id)+'<p>这次先问的是 B，取件人却说了 No。别把上一个人的答案带过来。Here you are. 是把东西递给对方时说的“给你”。</p>')}`;
 if(stage==='listen')return `
 <p class="leadline">你刚走出快递点，手机里多了一条语音。小熊猫还要你替摄影社取一样东西。听完先别回拨，记下你有把握的部分。</p>
 <div class="listen-row">${soundBtn(u.clip,'听留言 · 英语合成音',1,'primary')}</div>
 ${noteArea('heard-P02','听到一个词也可以，没听清的位置留空。',2)}
 ${fold('第二遍 · 一共有几位？先后顺序呢？',soundBtn(u.clip,'重听')+soundBtn(u.clip,'慢速',.75)+check('message','BP')+quiz('listen-P02',u.ask,u.answers,u.why,u.clip,u.why))}
 ${fold('核对留言 · 小熊猫，一条音轨，两小句',`<p lang="en">It's B, as in bike. / Then P, as in pen.</p><p>是 B，自行车 bike 的 B。接着是 P，钢笔 pen 的 P。</p><p>第一句落笔写 B。第二句开头的 <i>then</i> 是“接着”，所以另开一格写 P。要是听见 <i>No, P.</i>，才要回去改。</p><p><i>as in</i> 里的 as 常轻读成 /əz/，末尾的 /z/ 和 in 连起来像 /əzɪn/。没听清这两个小词也可以，先把重读的两个例词捞出来。</p>${example(u.clip,u.why)}<p>关上原文，替小熊猫把号码报给柜台。别把两个例词也写进号码里。</p>`)}
 <h2>把例词拿掉</h2><p>每次听两声。先判断相同还是不同，再写下字母。四组都是单个字母录音拼接。</p>
 ${['PT','DD','BP','TT'].map((x,i)=>`<div class="work-block">${pair(x,'听第 '+(i+1)+' 组')}${quiz('P02-pair'+i,'两声一样吗？',x[0]===x[1]?['相同','不同']:['不同','相同'],[...x].join('、')+'。再听一次开头，别只听结尾的长元音。')}${check('pair'+i,x)}</div>`).join('')}
 <h3>最后一次，只报一遍试试</h3>${pair('TBD','听三位取件码')}${check('three','TBD')}${fold('看记录','<p>T → B → D。第一位和第三位都用舌尖起音，中间那一位才用嘴唇。把它报给下一班的同学，听他念回来的顺序。</p>')}${record()}`;
 if(stage==='spell')return `
 <p class="leadline">把手背放在嘴前，像试一杯茶烫不烫。先念 B，再念 P。手背上哪一次凉一点？</p>
 ${[['B','/biː/','bike','/baɪk/'],['P','/piː/','pen','/pen/'],['D','/diː/','desk','/desk/'],['T','/tiː/','tea','/tiː/']].map(([a,b,w,p])=>`<div class="actions">${soundBtn(a,a+' '+b)} → ${soundBtn(w,w+' '+p)}</div>`).join('')}
 <p>B、P 都从合拢双唇开始。D、T 则把舌尖抵在上门牙后面那道小凸起上，再放开。单独念字母时，P、T 的气流通常比 B、D 明显。隔着电话，手背可帮不上忙，这时就补例词。</p>
 <h2>为什么 T 和茶听起来一模一样？</h2>
 <p>碰巧 <i>tea</i> 里的 ea 读 /iː/，整个词和字母名 T 同音。换成 <i>ten</i>，开头还是 /t/，后面却是 /en/。十不是“踢恩”。</p>
 <p>同样，B 单念是 /biː/，到了 bike 里，双唇一放就接 /aɪ/，最后是 /k/。拍一下桌子念完 <i>bike</i>。如果拍了两下，听听自己是不是先念了一个“比”。</p>
 <h3>先听，再选</h3>${soundBtn('desk','听一个词')}${quiz('P02-word','录音里是哪一个？',['desk','disk','test'],'desk 是桌子。disk 的元音是 /ɪ/；test 开头是 /t/，结尾也没有 /k/。')}
 <h3>合上词表写一次</h3>${soundBtn('bike','听写一词')}${writeCheck('P02-bike','写出完整单词','bike',false,'一种交通工具')}
 ${fold('如果写成了 bik','<p>你听到了最后的 /k/，但没听见另一个音节，这很正常。bike 的 e 不单独出声。记住 i 和 e 中间夹着 k：b–i–k–e。把 b 换成 l，喜欢怎么拼？</p>'+writeCheck('P02-like','喜欢','like',false,'和 bike 只差首字母')+'<p>隔十秒再补一个空：这次是书桌，des_。</p>'+writeCheck('P02-desk','只填末尾一个字母','k',false,'听词尾')+fold('对照','<p>like，仍读 /aɪ/。desk 末尾是 /sk/，s 后还要写 k，不要再加 e。</p>'))}
 ${fold('还想练柜台上的几个词',vocabExercises(u))}`;
 if(stage==='talk')return `
 <p class="leadline">伯恩山犬腾不出爪子，还叼着一卷封箱带。这次他只朝 P 箱抬了一下下巴。你的条上写着 B。</p>
 <p>最短可以说 <b>B, please.</b> 要是他仍把 P 箱往前推，换一句：<b>Box B, please. B as in book.</b></p>
 ${example('B as in book.','B，book 开头的 B。')}
 <p>跟一遍。然后往下翻，让上面那句话离开屏幕。改用自行车举例，等他把编号念回来再说“对”。</p>
 <section class="work-block"><h2>柜台这边归你</h2><p>取件条：B。每听一句就停下来答。可以录音，也可以打字。</p>
 ${soundBtn('P','① 他推来一箱')}${soundBtn('Again, please.','② 他没听清')}${soundBtn('Box B?','③ 他又问了一句')}${record()}${note('counter','写下你的三次回应。')}
 ${fold('换到柜台另一边听','<p>P → <b>No, B.</b><br>Again, please. → <b>B as in bike.</b><br>Box B? → <b>That’s right.</b></p><p>也可以用 book 或 bag。最后说 Yes 就够了。回听时，留意对方能不能听出你要哪一箱，不用给口音打分。</p>')}
 ${fold('刚要走，他又叫住了你',soundBtn('Is it the big box or the small one?','听追问')+'<p>你订的是小号相框。现在答他。</p>'+record()+fold('他问了什么？','<p>Is it the big box or the small one? 大箱还是小箱？编号已经对了，他在问大小。</p>'+example('The small one, please.','请给我小的那个。')+'<p>只说 Small, please. 也可以。one 代替前面已经说过的 box。</p>'))}</section>
 <h2>换一张取件条</h2>${speakingExercise(u)}${fold('还能怎么说？','<p>No, T. T as in ten. 也可以。只说 Not D. 排除了 D，却没告诉对方该拿什么。</p>')}
 ${link('到快递点替两位林同学分包裹 '+arrow(),worldLink(u))}`;
 if(stage==='write')return `
 <p class="leadline">小熊猫发来一张便条的照片。上面写着 <b>Pick up box P.</b> 再过五分钟，另一位同学就要拿着它出门了。</p>
 <p>帮他改写便条：请取 B 箱，别取 P 箱。再添一个能在电话里读给人听的例词。只写一两句。</p>
 ${noteArea('write-P02','把改好的便条留在这里。',3)}
 ${fold('把便条贴回门上',`<p lang="en" class="quote-line">Please pick up box B, not box P. B as in bike.</p><p>也可以写 <i>Box B, please. B as in book.</i> 对方手上已经有一张写错的旧便条，我会留下 <i>not box P</i>，让他知道你看过旧的，确实要改。</p><p><b>pick up</b> 在这里是去取。只写 <i>Pick up a box.</i>，对方抱回任意一只都算完成任务。<i>box B</i> 是编号，像 <i>room B</i> 一样。</p>${pin('Please pick up box B, not box P.','请取 B 箱，别取 P 箱。',2)}`)}
 <h2>电话里的半句话</h2><p>“是 D，dog 开头的那个 D。”请把这句话说成英文，再凭记忆写下来。</p>
 ${note('dog','先写你会说的版本。')}
 ${fold('听译文，再看为什么',example(u.ref,u.src)+`<p>也可以只说 <b>D as in dog.</b> 完整说法里 <i>It</i> 指刚才没听清的那个字母，<i>is</i> 说明现在确认的是什么，合起来是 <i>It’s</i>。先给一个字母 D，再给一个例词。昨天接的电话，今天重新确认编号，仍然可以说 <i>It’s D.</i></p><p><s>It’s a dog.</s> 语法没错，事实却变成了“那是一只狗”。<i>D for dog</i> 也能帮助认字母，不能因为它没用 as in 就判错。</p>`)}
 ${anotherLine(c.id)}
 ${fold('积累页 · 把改动写清楚',`<p><b>B, not P.</b> 一口气先说正确的，再点出容易弄错的那一个。借去改时间：<i>Friday, not Thursday.</i> 写给不知前情的人，补上事情：<i>The exhibition opens on Friday, not Thursday.</i></p><p>只写 <i>Not Thursday.</i> 能叫人停下来，不能让人知道哪天该来。反过来，要是日期尚未定，别为了句子完整擅自填个 Friday。</p>${pin('The exhibition opens on Friday, not Thursday.','展览周五开幕，不是周四。',2)}<p>再试一句：会面地点是图书馆，不是摄影社。</p>${note('venue','写给明天要来的人。')}${fold('一种改法','<p>We’re meeting at the library, not at the photography club. 短消息里写 The library, not the photography club. 也行。</p>')}`)}
 ${fold('四六级翻译延伸 · 谁改了哪一处？',`<p>为避免志愿者取错相框，摄影社在每个箱子的两侧都标上了编号。</p>${note('long','先写谁做了什么，再安放目的。')}${fold('拆句与改稿','<p>To help volunteers pick up the right frames, the photography club marked both sides of each box with its code.</p><p>主语是摄影社，动作已经完成，用 marked。each box 是逐箱，both sides 是每箱两侧。写成 both boxes 就变成了总共两箱。目的也能后置：The photography club put a code on both sides of each box so that volunteers wouldn’t pick up the wrong frames.</p>')}`)}`;
 return `<p class="leadline">相框装好了。小熊猫把两张扫描件放在共享文件夹里。缩略图一模一样，只有一张修掉了猫胡子上的灰点。</p>
 <p lang="en" class="quote-line">BD.jpg　　BT.jpg　　PT.jpg</p>
 <p>修好的那张是 <b>BT.jpg</b>。你在电话上，不能指屏幕。请同学打开它。三个文件后缀一样，只报前两个字母就行。</p>
 ${record()}${note('file','先自己报一遍，再听对方复述。')}
 ${fold('他打开文件前，念了一遍',pair('BD','听他念')+`<p>你会让他继续打开吗？只改听错的那一位，再完整报一次。</p>${note('fix','把纠正的话写下来。')}${fold('对照电话记录',`<p>他念的是 BD。B 对了，第二位要换成 T。</p><p lang="en">“The second letter is T, as in tea. B, T.”</p><p>短一点也行：<i>“T, not D. B, T.”</i> 只说 T，他可能把第一位改了。听到 ${pair('BT','最后一次复述')} 再确认。</p><p>把这桩事转告小熊猫：<i>We opened BT, not BD.</i> 如果还没打开，就说 <i>It’s BT, not BD.</i> 两句差在事情做没做。</p>`)}`)}
 <h2>不看对方的手</h2><p>剪三张纸，分别写上 DP、TP、DT，贴在三个盒子上。请同伴背对你，把你报的 <b>DP</b> 拿来。没有同伴就录下来，隔一会儿只听录音选。对方不看你的手也能找到那一只，才算交代清楚。</p>
 ${fold('如果拿回了 TP','<p>第二位 P 没问题。把第一位换成桌子的 D：<i>D as in desk. P as in pen.</i> 若拿回 DT，反而要重说后面的 P。</p>')}
 ${fold('明天出门前 · 不翻上页',pair('PD','听门牌')+check('tomorrow','PD')+'<p>送货员记成了 PT。说一句话，别让他按错门铃。</p>'+record()+fold('核对门牌','<p>PD。<i>P, D. D as in desk.</i> 只错在末位。若今天听对却拼不出 desk，明天只补写 desk，不必重练四个字母。</p>'))}
 <p>这次漏掉的是声音、顺序，还是临时想不起例词？在下面留一条记录。月底再拿三个文件名试一次，记下第一次听对几位、重听几次、能否不用手指纠正。</p>
 ${finalPractice({...c,en:'B as in book.',cn:'B，book 开头的 B。',tasks:['重听四组字母，只记不同的两组。','念 B，再念 bike，各占一拍。','找出 Pat 和 Dan 的首字母。','听写留言里的两位取件码。','把 DP 报给同伴，等他复述再确认。']},u)}`;
}
