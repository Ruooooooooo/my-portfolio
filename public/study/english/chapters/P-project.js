"use strict";
// A stage project that goes further than the short syllabus note in BOOK.levels.
// Add other stages here the same way; projectPage() in book.js falls back to l.work when absent.
const readerProjects=Object.create(null);
readerProjects['Pre-A1']=l=>{
 const key=k=>'project-Pre-A1-'+k;
 const hear=(line,label='听一遍',rate=1)=>soundBtn(line,label,rate);
 const pick=(k,prompt,opts,why)=>quiz(key(k),prompt,opts,why);
 const fill=(k,answer,label,hint,alts='')=>writeCheck(key(k),label,answer,false,hint,alts);
 const mic=()=>btn(icon('mic',18)+'录音与回听','record-free');
 const model=(line,zh)=>'<div class="actions">'+readLink(line)+btn('跟读','shadow','',attrs({line}))+pin(line,zh,3)+'</div>';
 return '<div class="page textpage">'+backTitle('Pre-A1 课表','book/Pre-A1')+sectionHead('Pre-A1','阶段作品 · 周末摄影活动','报上名字，领到东西，问清教室。把入门十二课连起来用一遍。',vignette(0))+
 `<article class="prose"><p>周末的摄影活动要招志愿者。签到桌后坐着小熊猫，桌上摊着三样东西：空白名牌、一叠贴纸、几台等主人来领的相机。</p><p>这一页不教新东西。你戴上名牌，把志愿者第一天要办的事用英语办完：报上名字，领到该领的东西，再问清在哪间教室集合。卡住时可以翻回前面的课，但先自己开口。</p></article>
 <article class="prose"><p><b>这一页会留下三样东西：</b>一张填好的名牌、一小段报姓名的录音、一份容易听混的字母和声音清单。写完按「存入积累本」，它们会归到积累本的「长期作品」；录音按「保存录音」，归到「原稿与录音」。</p></article>
 <h2>一 · 做一张名牌</h2><p>先写名牌。三栏：NAME、GROUP、NUMBER。姓名用自己的昵称或拼音；组别写 Volunteers；编号自己编三位数，不用真实证件号。写完对着样张检查大小写。</p>
 ${noteArea(key('badge'),'NAME　…\nGROUP　…\nNUMBER　…',3)}
 ${fold('对照样张','<blockquote lang="en">NAME　Lin<br>GROUP　Volunteers<br>NUMBER　042</blockquote><p>编号逐位念：oh, four, two。零在号码里常读作 oh，也可以读 zero。姓名栏只放名字，组别和编号各归各栏。</p>')}
 <h2>二 · 谁领什么，听清楚</h2><p>小熊猫开始念今天的领取名单。三个人，三种安排。每条先听一遍，再回答。</p>
 <p>${hear('Jo, number thirteen. Take a sticker and a camera. Room six at ten.','① 第一条')}　${hear('Lin, number thirty. Take a sticker. Leave the camera here. Room seven at two.','② 第二条')}　${hear('Sam, room four at nine.','③ 第三条')}</p>
 ${pick('jo-num','Jo 的编号是几号？',['13 号','30 号','6 号'],'number thirteen 是编号；Room six 是教室；at ten 是十点。三个数字各管一件事。')}
 ${pick('lin-camera','Lin 的相机怎么处理？',['留在这儿，不带走','领一台带走','交给 Jo'],'Leave the camera here. 相机留在窗口，他只领贴纸。')}
 ${pick('sam','Sam 在哪间教室，几点？',['4 号房，9 点','49 号房，9 点','9 号房，4 点'],'Room four at nine：听到 at 就知道后面是时间。four 和 nine 分开念，没有连成 forty-nine。')}
 ${fill('lin-room','Room seven at two','替 Lin 写教室和时间','先教室，后时间')}
 <h2>三 · 没听清，就请对方慢一点</h2><p>小熊猫念下一条时又快了，你只抓住 <b>Room</b> 和后面的 <b>at</b>。别猜。</p>
 <p>${hear('Jo, number thirteen. Take a sticker and a camera. Room six at ten.','原速再听')}　${hear('Jo, number thirteen. Take a sticker and a camera. Room six at ten.','慢速重放',.72)}</p>
 <p>听不清时，手里有四句话可用：${hear('Sorry?','Sorry?')} 或 ${hear('Again, please.','Again, please.')} 请对方重复；${hear('Slowly, please.','Slowly, please.')} 请对方放慢；${hear('Could you say that again?','Could you say that again?')} 把话说完整。</p>
 ${pick('ask','第一遍只听到 Room 和 at。哪一句最合适？',['Could you say that again more slowly?','Yes, please.','Here you are.'],'听不清就明说要重复、要慢。Yes, please. 只表示同意；Here you are. 是递东西时说的。')}
 <p>现在点一次慢速，把 Jo 的教室和时间写下来：</p>${fill('jo-slow','Room six at ten','Jo 的教室和时间','慢速听完再写')}
 <h2>四 · 问清在哪间教室</h2><p>轮到你。贴纸拿了，相机也拿了，可你只记得一个 <b>Room</b>，后面的数字被人声盖住了。小熊猫正低头给下一个人登记。先开口，别猜。</p>
 <p>最短这样问：</p>${model('Sorry, which room?','不好意思，是哪间教室？')}<p>也可以把话说完整：<i>Could you say the room number again, please?</i></p>
 ${mic()}${noteArea(key('said'),'写下你开口说的那一句。',2)}
 ${fold('听她的回答',`${hear('Room six at ten. Right.','听小熊猫回答')}<p>你把听到的念回去：<i>Room six at ten, right?</i> 她点头，你再去找。</p>`)}
 <h2>五 · 换一次：新的一套名牌和路线图</h2><p>活动当天早上，名单全换了。这回没有人替你念第二遍，路也换了方向。听 Kim 的登记，自己办完。</p>
 ${hear('Kim, number twenty-one. Take a sticker. Leave the camera here. Room eight at three.','听 Kim 的登记')}
 ${pick('kim-num','Kim 的编号和要留下的东西',['21 号；相机留在这儿','21 号；相机带走','8 号；贴纸留在那儿'],'number twenty-one 是编号；Leave the camera here. 相机留在窗口。')}
 ${fill('kim-room','Room eight at three','Kim 的教室和时间','先教室，后时间')}
 <p>新路线图：出楼梯口，右手边从近到远是 6 号、7 号；左手边从近到远是 8 号、9 号。</p>
 ${pick('kim-route','Kim 该往哪边走？',['出楼梯口左转，第一间','出楼梯口右转，第一间','出楼梯口左转，第二间'],'Room eight 在左手边最近的 8 号，不是 9 号。')}
 ${pick('kim-say','第一次没听清时，哪一句最得体？',['Sorry, could you say that again more slowly?','I don’t know.','Room eight at three.'],'请对方放慢重复，比直接说不知道更能把事情办成。')}
 <h2>六 · 留下你的三样东西</h2>
 <h3>1　一小段报姓名的录音</h3><p>按下录音，一次说完：名字、拼写、组别。录坏了就重来，满意后按「保存录音」。</p>
 ${fold('录音样例','<p lang="en" class="quote-line">Hi, I’m Lin. L, I, N. I’m from Volunteers.</p><p>说完停一拍再松开。录音会留在积累本的「原稿与录音」。</p>')}
 <div class="actions">${mic()}</div>
 <h3>2　容易混的字母和声音清单</h3><p>从这一阶段的课里挑三到五对最容易听混的字母或声音，各配一个词，用中文写清你的分辨办法。</p>
 ${noteArea(key('list'),'例如：G /dʒiː/ 和 J /dʒeɪ/ → 听结尾是“衣”还是“诶”……',4)}
 ${fold('参考清单','<p>字母：G /dʒiː/ 与 J /dʒeɪ/；M /em/ 与 N /en/；L /el/ 与 N /en/；I /aɪ/ 与 Y /waɪ/（美式）。<br>声音：fourteen /ˌfɔːˈtiːn/ 与 forty /ˈfɔːti/；cups 的 /s/ 与 bags 的 /z/；pen /pen/ 与 pan /pæn/；thirteen 与 thirty。<br>写法：pass 两个 s，room 两个 o，twelve 收尾 ve。</p>')}
 <h3>3　填好的名牌</h3><p>回看第一步，改到满意为止。</p>
 ${fold('做完之前，自己核对三件事','<p>① 听见名字和号码，能找到对应的卡片。<br>② 一条太快的指令，请对方放慢重说后能照做。<br>③ 没听清时先开口问，而不是猜一个数字。</p><p>三条都做到了，就把三样东西留好。</p>')}
 <div class="endpage">${link('查看已存作品','notes/c7')}${link('回到 Pre-A1 课表','book/Pre-A1')}${link('升到 A1 · 第一课 '+arrow(),'read/A1-01')}</div>
 ${toolbar()}</div>`;
};
