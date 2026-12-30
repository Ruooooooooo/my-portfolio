"use strict";
readerProjects['B2']=l=>{
 const key=k=>'project-B2-'+k;
 const hear=(line,label='听一遍',rate=1)=>soundBtn(line,label,rate);
 const pick=(k,prompt,opts,why)=>quiz(key(k),prompt,opts,why);
 const fill=(k,answer,label,hint,alts='')=>writeCheck(key(k),label,answer,false,hint,alts);
 const mic=()=>btn(icon('mic',18)+'录音与回听','record-free');
 const note=(k,label,rows=3)=>noteArea(key(k),label,rows);
 const model=(line,zh)=>'<div class="actions">'+readLink(line)+btn('跟读','shadow','',attrs({line}))+pin(line,zh,3)+'</div>';
 const money='<div class="table-wrap"><table><thead><tr><th>项目</th><th>A · 街角夜展</th><th>B · 暗房工作坊</th></tr></thead><tbody><tr><td>主要支出</td><td>展板打印 12 幅 £120<br>灯光租赁 £90<br>宣传单 £30</td><td>药水与相纸 £150<br>指导老师 2 场 £80<br>旧放大机维修 £60</td></tr><tr><td>合计</td><td><b>£240</b>（余 £60）</td><td><b>£290</b>（余 £10）</td></tr><tr><td>预计规模</td><td>到场约 120 人 · 2 个晚上</td><td>参加 24 人 · 2 场周末下午</td></tr><tr><td>人手</td><td>志愿者 8 人（每晚 4 人）</td><td>志愿者 3 人</td></tr><tr><td>门槛</td><td>无需报名，路过可看</td><td>需提前一周报名；每人做完 3 张</td></tr><tr><td>主要风险</td><td>下雨；转室内另加 £40</td><td>报名不足；旧放大机只有一台能用</td></tr></tbody></table></div>';
 const data='<div class="table-wrap"><table><thead><tr><th>去年同类活动</th><th>参加人数</th><th>满意度（1–5）</th><th>交回问卷</th><th>志愿者</th></tr></thead><tbody><tr><td>夜展</td><td>150</td><td>4.2</td><td>48 份</td><td>6 人</td></tr><tr><td>工作坊</td><td>20</td><td>4.8</td><td>19 份</td><td>3 人</td></tr></tbody></table></div>';
 return '<div class="page textpage">'+backTitle('B2 课表','book/B2')+sectionHead('B2','阶段作品 · 一笔经费，两份方案','读方案、看数据、听几方意见，主持一次选择，再交出一页执行说明。',vignette(3))+
 `<article class="prose"><p>摄影社这学期只有一笔 <b>£300</b> 的经费。桌上有两份方案：小满的“街角夜展”和阿哲的“暗房工作坊”。旁边还有一张去年的活动数据表，以及四位相关的人。</p><p>周五晚上要开会定下来，你来主持。这一页不教新语法，你把四件事做完：公平地读出两份方案和数据的条件，听清每一方的理由，主持讨论并在被追问后调整判断，最后写一页能让人照着做的执行说明。</p><p><b>这一页会留下四类东西：</b>一份会议纪要、一次讨论录音、一篇比较简报和一篇立场文、一页执行说明。写完按「存入积累本」，归到「长期作品」；录音按「保存录音」归到「原稿与录音」。</p></article>
 <h2>一 · 先读两份方案和一张数据表</h2>
 <p>不要先决定喜欢哪一个。先把两份方案的账算清，再看数据到底能说明什么。</p>
 ${money}
 ${data}
 <p class="quiet">表注：夜展和工作坊在不同学期举办；问卷在活动结束后由自愿留下的参加者填写。满意度只代表交回问卷的人。</p>
 ${pick('math','从数据表能直接确定哪一项？',['去年夜展的参加人数多于工作坊','夜展比工作坊更让人满意','夜展只需要更少志愿者'],'表里直接写着夜展 150 人、工作坊 20 人。满意度 4.2 与 4.8 分别来自 48 份和 19 份自愿交回的问卷，不能直接当成“谁更受欢迎”。志愿者人数是夜展更多。')}
 ${pick('limit','为什么不能由“4.8 高于 4.2”直接断定工作坊更受欢迎？',['两次活动在不同学期，样本和交回问卷的人不同，满意度只代表交回问卷的人','因为 4.8 不是有效数字','因为工作坊只办了一场'],'数据表标明了时间不同、问卷自愿填写；工作坊 20 人交了 19 份，夜展 150 人只交了 48 份。两组回答者并不能代表全部参加者，更不能代表全校。')}
 ${fill('left','£60','夜展方案合计 £240，预算 £300，还剩多少？写金额','300 − 240')}
 ${fill('risk','£40','夜展如果下雨改到室内，要另加多少钱？写金额','看 A 方案“主要风险”一栏')}
 ${fold('读方案与数据的三条纪律','<p>① 先看合计和余额：夜展 £240 余 £60，但下雨转室内加 £40，仍够；工作坊 £290 只余 £10，维修一旦超支就没有缓冲。② 数字要带口径：参加人数、交回问卷数、满意度人群不是同一批人。③ 数据只能说明“去年这两次活动里发生了什么”，不能自动证明“今年选哪个更好”。</p>')}
 <h2>二 · 听几方意见，先准确复述再看你同不同意</h2>
 <p>四段录音分别来自夜展负责人小满、工作坊负责人阿哲、指导老师王老师和刚入社的小林。每一段先记“他最在意什么”，再记“他给出的理由或条件”。</p>
 ${hear("The night exhibition cost two hundred and forty pounds and reached a hundred and fifty people last year. I think that's the best way to show our work to the whole campus.", '听小满')}
 ${pick('man','小满最看重什么？',['让更多同学看到作品','让每个人学会冲印','把预算全部花在维修上'],'reached a hundred and fifty people 和 show our work to the whole campus 说明她的首要目标是“被看见”。')}
 ${hear('The workshop only takes twenty-four people, but satisfaction was four point eight. Students learn a real skill and go home with three prints. The old enlarger is slow, though.', '听阿哲')}
 ${pick('zhe','阿哲最看重什么？',['让参加者学到实际技能并带回作品','让最多人看到作品','减少志愿者的工作量'],'learn a real skill and go home with three prints 是他的核心优势；他也主动承认旧放大机慢这个代价。')}
 ${hear('Both plans fit the budget. Before you choose, decide what this semester needs: more visitors, or more members who can use the darkroom. If you choose the workshop, open sign-up a week early and have a plan B if the old enlarger fails.', '听王老师')}
 ${pick('wang','王老师认为做决定前应先明确什么？',['本学期更需要“更多人看到”还是“更多人学会”','哪份方案更便宜','哪份方案用的志愿者更少'],'decide what this semester needs: more visitors, or more members who can use the darkroom 把问题从“哪个好”改成“我们要什么”。他还给了选工作坊的两个条件。')}
 ${fill('condition','open sign-up a week early','选工作坊的话，王老师要求提前做什么？写四个词','… sign-up …')}
 ${hear("I don't know many people in the club yet. A two-night exhibition feels easier to join, because I can come for one evening and help. A workshop sounds great, but I'd be nervous about signing up for two afternoons.", '听小林')}
 ${pick('lin','小林最在意什么？',['参与门槛和时间投入','满意度分数','预算还剩多少'],'easier to join / come for one evening / nervous about signing up for two afternoons 都在说参与门槛和时间投入，而不是活动质量。')}
 ${fold('四个人其实都同意什么','<p>小满和阿哲都认为自己的方案能让社团受益，也都愿意承认对方的优点；王老师和小林都没有否定任何一方。大家共同的前提是：预算不能超、活动要对社员有用、志愿者人手有限。真正的分歧是“本学期优先要哪一种收益”，以及愿意承担哪种风险。主持时先把共同点说出来，讨论会容易很多。</p>')}
 <h2>三 · 主持一次短讨论</h2>
 <p>现在由你主持。开场先确认“怎样算成功”，再请小满和阿哲各用一句话说证据，然后问还没怎么发言的小林。最后问双方：“什么证据会让你改变主意？”录一分钟左右。</p>
 ${model("Let's agree on what counts as success before we compare the two options.", '我们先说好怎样才算成功，再比较两个方案。')}
 ${model("We haven't heard from Xiaolin yet. What are you seeing from where you sit?", '我们还没听小林说。从你的位置看，你注意到什么？')}
 ${model('What would make you change your mind?', '什么会让你改变主意？')}
 <div class="actions">${mic()}</div>
 ${fold('主持短会的四句骨架','<p>① 定标准：Our aim this semester is…; success means… ② 两边各说证据：Xiaoman, what does the data show for your plan? ③ 邀请沉默的人：We haven\'t heard from… ④ 收束：So we\'ll decide by…, and … will … by Friday. 每句都让讨论往前走一步。</p>')}
 ${note('minutes','会议纪要：已定的事 / 未解决的分歧 / 下一步（谁、做什么、何时）',4)}
 <h2>四 · 被追问以后，调整你的论点</h2>${''}
 ${hear('What if only ten people sign up for the workshop? The room and the teacher still cost the same.', '听王老师追问')}
 ${pick('reply','哪一种回应最站得住？',['承认风险，设一个报名门槛：周五前不足 12 人就改办夜展或缩小场次','坚持说工作坊一定会满员','把责任推给负责报名的小林'],'十个人报名时，£290 的支出几乎不变，人均成本变高，活动效果也会打折。成熟的回应是承认这个条件，把它变成可执行的判断标准，而不是硬撑或怪人。')}
 ${fill('threshold','twelve people','回应里可以设一个门槛：less than ____ by Friday，就改方案。','数字 + people')}
 <p>用三句话回应王老师：先承认他指出的风险，再说明你调整后的主张，最后给出什么时候、按什么标准改方案。录下来。</p><div class="actions">${mic()}</div>
 ${note('adjust','承认风险 + 调整后的主张 + 判断标准与日期。',3)}
 ${fold('参考回应','<p>You\'re right — if only ten people sign up, the cost per person is too high. I still recommend the workshop, but only if twelve people have signed up by Wednesday. If we have fewer than twelve by then, we\'ll switch to the smaller night exhibition and use the deposit for printing. 先承认条件成立时的代价，再保留主张并加上门槛，最后给替代方案。</p>')}
 <h2>五 · 写一份比较简报</h2>
 <p>给没来开会的社员写一份比较简报，90–110 词。按同一组标准比较两份方案：能触达多少人、能学到什么、预算余量、风险与人手。每一栏都写两边，不许只列一边的优点。</p>
 ${note('brief','比较简报：标准一 …；标准二 …；标准三 …；结论与待验证条件。',5)}
 ${fold('比较简报样张','<blockquote lang="en">Both plans fit the £300 budget. The night exhibition reaches far more people: about 120 expected visitors, and no sign-up is needed. The workshop reaches only 24, but each participant finishes three prints and learns darkroom skills. The exhibition uses more volunteers (8) and depends on the weather; a wet-weather indoor option costs an extra £40. The workshop leaves only £10 for unexpected repairs and depends on one old enlarger. Which plan is better depends on this semester\'s aim.</blockquote>')}
 <h2>六 · 写一篇立场文</h2>
 <p>选一个你支持的方案，写 100–120 词的立场文。必须包含：明确主张、一条最强证据、对方最强的反例、你对这个反例的回应，以及一个能让你改变主意的条件。不要替对方编一个很弱的理由。</p>
 ${note('position','立场文：主张 … / 最强证据 … / 反例 … / 回应 … / 改变主意的条件 …',5)}
 ${fold('立场文样张','<blockquote lang="en">I recommend the darkroom workshop for this semester. It serves only 24 people, but each participant finishes three prints and learns a skill they can use again. The strongest objection is that a single old enlarger may fail. However, that risk can be managed: we can book the room for one session first, and only add the second session after the first runs smoothly. If fewer than twelve people sign up by Wednesday, we should switch to the smaller night exhibition instead. The workshop is worth it only if we are willing to accept a smaller audience in return for a deeper result.</blockquote>')}
 <h2>七 · 写一页执行说明</h2>
 <p>把最终决定写成一页执行说明，100 词左右：决定与理由一句；预算怎么花；时间线；每件事的负责人；怎样算成功、什么时候复测。让没参加讨论的人拿着这一页就能接手。</p>
 ${note('plan','执行说明：决定 / 预算 / 时间线 / 负责人 / 成功标准与复盘日期',5)}
 ${fold('执行说明样张','<blockquote lang="en">Decision: run the darkroom workshop for up to 24 members, conditional on 12 sign-ups by Wednesday.<br>Budget: £150 chemicals and paper, £80 tutors, £60 enlarger repair; £10 held back for supplies.<br>Timeline: sign-up opens Monday; deadline Wednesday 18:00; sessions on the next two Saturday afternoons.<br>Owners: Azhe leads the workshop; Xiaolin handles sign-ups; Xiaoman photographs the sessions.<br>Success: at least 20 participants finish three prints, and 80% say they would take a second workshop. Review on the Sunday after the second session.</blockquote>')}
 <h2>八 · 换一次：预算只剩 £200</h2>
 <p>会刚开完，财务来消息：这学期经费减到 £200。听消息，看看两份方案各还能怎么改。</p>
 ${hear('Bad news. The society budget has been cut to two hundred pounds. The workshop can still run one session: chemicals and paper for one class cost ninety pounds, the teacher forty, and the old enlarger still needs sixty to repair. The night exhibition could still run two nights if we print eight photos and borrow the lights.', '听预算变动')}
 ${pick('revised','预算降到 £200 后，哪一项说得对？',['工作坊能缩小成一场，夜展能靠少印照片和借灯继续办两晚','两份方案都完全办不了','工作坊仍能办两场且不用修放大机'],'工作坊一场：90 + 40 + 60 = 190；夜展少印照片（8 幅）并向剧社借灯，仍能办两晚。两份方案都需要缩小，不是全盘取消。')}
 ${fill('cost','£190','缩小后的工作坊一场合计多少？写金额','90 + 40 + 60')}
 <p>用三句话给出修订后的建议：预算变了以后你选什么、要放弃什么、什么条件下改选另一个。录下来。</p><div class="actions">${mic()}</div>
 ${note('revised','修订后的建议 + 放弃的东西 + 改选条件。',3)}
 ${fold('参考回应','<p>With £200, I would still choose a smaller workshop: one session for twelve people at £190, which means giving up the second session and holding only £10 back. If fewer than ten people sign up by Wednesday, we should switch to the smaller night exhibition, which costs less and reaches more people. 预算变化后重新算账，明确放弃什么，再给条件。</p>')}
 <h2>九 · 做完之前，自己核对四件事</h2>
 ${fold('检验','<p>① 能公平复述另一方最强的理由。<br>② 能从方案和数据里读出条件、例外与限制。<br>③ 被追问后能调整主张，而不是硬撑或全盘放弃。<br>④ 执行说明有依据、有分工、有日期、有成功标准。</p>')}
 <div class="endpage">${link('查看已存作品','notes/c7')}${link('回到 B2 课表','book/B2')}${link('升到 C1 · 第一课 '+arrow(),'read/C1-01')}</div>
 ${toolbar()}</div>`;
};
