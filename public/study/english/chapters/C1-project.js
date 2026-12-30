"use strict";
readerProjects['C1']=l=>{
 const key=k=>'project-C1-'+k;
 const hear=(line,label='听一遍',rate=1)=>soundBtn(line,label,rate);
 const pick=(k,prompt,opts,why)=>quiz(key(k),prompt,opts,why);
 const fill=(k,answer,label,hint,alts='')=>writeCheck(key(k),label,answer,false,hint,alts);
 const mic=()=>btn(icon('mic',18)+'录音与回听','record-free');
 const note=(k,label,rows=3)=>noteArea(key(k),label,rows);
 const model=(line,zh)=>'<div class="actions">'+readLink(line)+btn('跟读','shadow','',attrs({line}))+pin(line,zh,3)+'</div>';
 const sourceTable='<div class="table-wrap"><table><thead><tr><th>材料</th><th>说了什么</th><th>能说明到哪一步</th></tr></thead><tbody><tr><td>市政通告<br>2019-03</td><td>因路口改造，原 7 路站台自 3 月 15 日起迁至东侧 80 米。</td><td>时间、地点、距离明确；没提新站台的设施。</td></tr><tr><td>社区小报<br>2019-04</td><td>“新站台更靠近斑马线，也遮雨。”采访了一位每天坐车的居民。</td><td>一位使用者的体验；没提长椅、雨棚申请和老年人。</td></tr><tr><td>项目周报<br>2019-05</td><td>收到 12 份长椅/雨棚申请；市政回复本年度无预算。访谈已录 8 人，其中 6 人乘公交。</td><td>申请数与预算回复有记录；8 人访谈不是全部居民。</td></tr></tbody></table></div>';
 return '<div class="page textpage">'+backTitle('C1 课表','book/C1')+sectionHead('C1','阶段作品 · 社区影像展','把街坊的说法、背景材料和一段有争议的剪辑，整理成一场经得起追问的展览。',vignette(3))+
 `<article class="prose"><p>社区中心要和你们合办一次小型影像展，题目叫“最后一班车”。三个月来，你们录了 8 位居民的访谈，找到 3 份背景材料，还粗剪了一段 90 秒的短片。</p><p>布展前，策展人把最难的三件事交给你：分清事实、归因和推断；为同一张照片写两种展签；向观众解释为什么拿掉一段有争议的 12 秒剪辑。开幕后你还要做一次 3 分钟导览，并接住追问。</p><p><b>这一页会留下四类东西：</b>剪辑取舍说明、公众版与同行版展签、导览提纲与问答记录、带出处的综合文章，以及换一次后的修订版。写完按「存入积累本」，归到「长期作品」；导览录音按「保存录音」，归到「原稿与录音」。</p></article>
 <h2>一 · 先听三位街坊怎么说</h2>
 <p>每听完一段，先标出“他说的”（直接陈述）、“他引用的”（归因）和“他推出来的”（推断）。</p>
 ${hear('I have lived on this street for thirty-two years. The bus used to stop right outside the noodle shop. When they moved the stop, my mother could not visit us easily anymore.', '听陈阿姨')}
 ${pick('chen-fact','陈阿姨的话里，哪一句是可以直接核对的事实？',['公交站以前就停在面馆外面','陈阿姨的母亲很难过','这条街已经被遗忘了'],'used to stop right outside the noodle shop 是可核对的地点与变化；母亲来不方便是她描述的结果；“被遗忘”没有人说。')}
 ${fill('years','thirty-two years','陈阿姨在这条街住了多久？写两个词','… years')}
 ${hear("The council says the new stop is safer because it is closer to the crossing. We asked for a shelter and a bench, but the council says there is no budget this year.", '听周师傅')}
 ${pick('zhou-source','“新站台更安全”在周师傅的话里属于什么？',['他转述的市政说法（归因），不是他本人测得的数据','周师傅自己测量的结果','陈阿姨的原话'],'The council says… 明确标出说话人；周师傅没有给出测量数据，只转述了市政的理由。')}
 ${fill('budget','no budget this year','市政对雨棚和长椅的回复是什么？写三个词','there is …')}
 ${hear('I interviewed ten residents. Eight mentioned the old stop. I think most people on the street still miss it, though I did not speak to anyone under thirty.', '听小林')}
 ${pick('lin-infer','哪一句是小林的推断而不是访谈结果？',['这条街上大多数人还在想念旧站台','十位受访者中有八位提到旧站台','没有访问过三十岁以下的人'],'Eight mentioned the old stop 是访谈结果；most people… 是从十个人推出来的，而且他也承认没有访问三十岁以下的人。')}
 ${fill('under','under thirty','小林的样本漏掉了哪一类人？写两个词','… thirty')}
 ${fold('三条分开记的纪律','<p>① 事实：谁在何时说了什么、通告写了什么（可直接核对）。② 归因：把某句话、某个判断归给谁（The council says… / Ms Chen was quoting a neighbour.）。③ 推断：从材料推出来、但材料没有直接说的（Most residents miss it / She may feel…）。写文章时，推断要标明，归因要写出出处。</p>')}
 <h2>二 · 读三份背景材料</h2>
 ${sourceTable}
 ${pick('all','哪一项被三份材料共同支持？',['站台在 2019 年 3 月迁到了东侧 80 米','所有居民都满意新站台','市政已经批准了雨棚和长椅的预算'],'只有站台迁移的时间和距离同时出现在通告与后文背景里；小报只采访了一位居民；周报说预算被拒。')}
 ${fill('metres','80 metres','原站台迁到东侧多少米外？写两个词','… metres')}
 ${pick('paper','社区小报的报道最缺什么？',['只有一位居民的看法，也没提长椅和雨棚申请','没有提新站台位置','没有提斑马线'],'报道引了一位每天坐车的居民，但缺少其他使用者、设施申请和预算被拒的背景；它不能代表“大家都满意”。')}
 ${fold('材料之间怎样互相校正','<p>通告给时间地点，小报给体验但没有代表性，周报给申请与预算记录。三份材料不是“赞成/反对”两派，而是各自只回答一部分问题。写文章时，先问“这份材料能说明什么、不能说明什么”，再决定把它放在哪一句。</p>')}
 <h2>三 · 一段有争议的 12 秒剪辑</h2>
 <p>粗剪里有一段：陈阿姨在镜头前说“他们根本不住在这里”。有人看了觉得她是在排斥新住户。策展人要求你重听原录音。</p>
 ${hear("The clip makes it sound as if Ms Chen called the new residents 'outsiders'. She was quoting a neighbour. If we keep it, we must include the next sentence.", '听策展人的说明')}
 ${pick('clip','这段剪辑真正的问题是什么？',['把陈阿姨引用邻居的话剪成了她自己的判断','镜头太短，观众来不及看清','陈阿姨不应该出现在纪录片里'],'She was quoting a neighbour 是她实际在做的事；剪掉下一句之后，观众会以为那是她自己的立场。问题不在时长或她该不该入镜。')}
 ${fill('quote','she was quoting a neighbour','陈阿姨当时实际在做什么？写五个词','she was …')}
 ${fold('剪辑取舍说明怎样写','<p>一段透明的说明要回答四句：① 原话的完整意思是什么（她在引用邻居）；② 粗剪删掉了哪一句，造成什么误读；③ 为什么决定拿掉这 12 秒；④ 拿掉之后，怎样在展签或口述里保住原意（例如注明“这一段在片中未使用，原话是在转述邻居的说法”）。不写“为了不惹麻烦”就完事。</p>')}
 ${note('clip','剪辑取舍说明：原意 / 删掉了什么 / 误读是什么 / 拿掉后怎样保住原意',4)}
 <h2>四 · 为同一张照片写两种展签</h2>
 <p>照片：陈阿姨站在旧站台的长椅旁，手里捏着一张旧车票。她的原话录音里有一句：</p>
 ${hear('The last bus used to go past my window at ten. I knew it was time to close the shop.', '听照片配文原话')}
 ${fold('公众版展签样张','<blockquote lang="en">The Last Bus · Chen Lian<br>Chen Lian has lived on this street for thirty-two years. She kept her shop open until the last bus passed her window at ten. When the stop moved in March 2019, her mother found it harder to visit. This photograph was taken beside the old stop.</blockquote>')}
 ${note('label-public','公众版展签（60–80 词）：不用术语，说清照片里是谁、发生了什么，让第一次来的观众也读得懂',4)}
 ${fold('同行版展签样张','<blockquote lang="en">The Last Bus (2019) · Photograph and interview: community archive team<br>Chen Lian, a shopkeeper of 32 years, stands by the former stop of Route 7, which the council moved 80 metres east on 15 March 2019. In her interview she says the last bus passed at ten, when she used to close. Her account is one of eight interviews; six of the eight participants are bus users.<br>Note: her claim that the stop moved is confirmed by the council notice. Her view that most residents miss it is her own impression, not a survey result.</blockquote>')}
 ${note('label-peer','同行版展签（80–100 词）：补出处、时间、归因，并标出哪一句只是个人印象',4)}
 <h2>五 · 三分钟导览与问答</h2>
 <p>开幕当天，你要在展厅里做一次三分钟导览：为什么做这个展、你听到了哪三种不同的声音、为什么拿掉那 12 秒、观众能怎样核对。录下来，再请一位同伴打断你一次。</p>
 ${model("That's a fair question. Let me finish this point in one sentence, then I'll come to it.",'这个问题问得好。我先用一句话把这一点说完，然后就回答你。')}
 ${model('What I can say from the recordings is…; what I cannot yet say is….','录音能支持的是……；目前还不能说的是……。')}
 <div class="actions">${mic()}</div>
 ${fold('被打断后回到主线的三句话','<p>① 接住：That’s a fair question — I’ll come back to it in a moment. ② 收束当前点：Let me finish this one point in a sentence. ③ 回来的路标：So, back to the question of why we cut that clip… 或者把观众的问题先记在白板上，别让追问把整场导览带散。</p>')}
 ${pick('line','同伴打断你，问“那 12 秒到底是谁说的”。哪一句最能既回应又不丢主线？',['That’s a fair question — let me finish this point in one sentence, then I’ll show you the full recording.','We don’t have time for that now.','You misunderstood the video.'],'第一句先接住问题、约定时间点，再继续主线；第二句敷衍，第三句把观众推远。')}
 ${note('qa','导览报告提纲 + 问答记录：谁问了什么 / 你怎么回应 / 哪一点需要事后补证',4)}
 <h2>六 · 带出处的综合文章</h2>
 <p>给展览小册子写 120–150 词的综合文章，题目自定。按问题组织（例如“站台搬走以后，谁受了影响？”），不要按“通告说、小报说、周报说”逐段罗列。每一句事实、归因、推断都要能让读者分清，并在括号里标出来源。</p>
 ${fold('综合文章样张','<blockquote lang="en">Who was affected when the stop moved?<br>On 15 March 2019, the council moved the Route 7 stop 80 metres east of its old position (council notice, March 2019). A local paper reported that the new stop is closer to the crossing and has a roof, but its account rests on one daily bus user (community paper, April 2019). The project’s weekly report records 12 requests for a bench or shelter and a reply from the council that there was no budget that year (project report, May 2019). In interviews, eight of ten residents mentioned the old stop, though the volunteer who conducted them did not speak to anyone under thirty (Xiao Lin, interview). Read together, the sources suggest that the move was welcomed for safety but left certain users—especially older residents—with a longer walk and nowhere to sit. That last point is an inference from the interviews, not a finding of the council’s review.</blockquote>')}
 ${note('article','综合文章（120–150 词）：以问题组织，事实 / 归因 / 推断分开，括号标出处',6)}
 <h2>七 · 换一次：两种读者都说要改</h2>
 <p>布展前，一位社区读者和一位同行各提了一条意见。听清他们各自不满意什么。</p>
 ${hear("I read the first paragraph and I still don't know what this exhibition is about. Could you say it in plain language?", '听社区读者')}
 ${hear("Your claim that the whole neighbourhood lost its only transport goes beyond the sources: two bus routes still run on the next street.", '听同行')}
 ${pick('both','两条意见分别要求你改什么？',['把开头改得更直白；把“失去唯一交通”改成证据允许的范围','把所有年份删掉；多放几张照片','把陈阿姨的话删掉；把标题改长'],'读者要 plain language；同行指出 overclaim（“only transport”不成立，因为还有两条公交在邻街）。')}
 ${fill('routes','two bus routes','同行说还有几条公交在邻街运行？写三个词','… bus routes')}
 <p>改写你的开头和结论：公众读得懂，同时不超出证据。把修订后的两段录下来，并说明你删掉了哪句过度概括。</p><div class="actions">${mic()}</div>
 ${note('rewrite','修订后的开头与结论：公众读得懂，结论不超出证据',4)}
 ${fold('修订可以参考','<p>开头：When the bus stop moved 80 metres down the street in 2019, some neighbours had to walk further—and there was nowhere to sit and wait. This exhibition listens to what changed.<br>结论：The recordings show that several older residents found the new stop harder to reach. They do not show that the whole neighbourhood lost its transport: two other bus routes still stop on the next street. 事实、归因、推断和限制各就各位。</p>')}
 <h2>八 · 做完之前，自己核对四件事</h2>
 ${fold('检验','<p>① 能分清事实、归因和推断，并在文中标出来。<br>② 被打断后能把话接回主线，不丢掉观众的问题。<br>③ 能根据读者改写同一段，不改变事实。<br>④ 能修复含义或语气上的误会，并说清下一步。</p>')}
 <div class="endpage">${link('查看已存作品','notes/c7')}${link('回到 C1 课表','book/C1')}${link('升到 C2 · 第一课 '+arrow(),'read/C2-01')}</div>
 ${toolbar()}</div>`;
};
