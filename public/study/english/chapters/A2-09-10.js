"use strict";
readerChapters['A2-09']={
 open:()=>`<p class="leadline">集市服装摊前，一位顾客把一件还挂着吊牌的衬衫放在木箱上。太小了。长毛三花猫翻遍抽屉，没找到小票。</p><p>顾客掏出手机，点开那封下单邮件。三花猫看了一眼，点头：“That will do.”</p><p>读完后，找出顾客丢了什么，又拿什么代替了它。</p>`,
 read:({hear,pick})=>`<p><i>I’d like to exchange this shirt.</i> exchange 是把手里的东西换出去。<i>I’ve lost it, but I still have the email.</i> 丢小票是过去发生、现在仍在影响的事，用现在完成时；still 说的是“邮件还在”。</p>
 <p>${hear('lost the receipt','听丢了什么')}　${hear('still have the email','听还留着什么')}</p>
 <h2>摊子旁的换货说明</h2><blockquote lang="en">EXCHANGES — within 14 days.<br>Bring the receipt OR the order email.<br>Sale items: exchange only, no refund.<br>Shoes: exchange only if not worn outside.</blockquote>
 ${pick('shoes','你十天前网购了一双打折鞋，只在屋里试过，想退现金。店员会怎么说？',['只能换，不能退款；鞋没穿出门，还可以换','可以全额退款','既不能退，也不能换'],'within 14 days 还在时限内；sale items 那句是 exchange only, no refund；鞋没有穿出门，满换货条件，但退不了现金。')}
 <p><i>That will do.</i> 店员在柜台说这句，通常是“这样就行了”，认可你递上的替代凭证。换大一号说 a larger size 或 the next size up；换颜色说 a different colour。</p>
 ${fold('instead 和 still','<p>instead 是“代替、改用”：Can I use the email instead? 用邮件代替小票。still 是“仍然”：I still have the email. 两个词都放在动作附近，但一个在换，一个在留。</p>')}
 ${fold('receipt 里的 p 不发音','<p>receipt /rɪˈsiːt/ 写出来有 p，读出来没有。同类还有 doubt, climb, knife。拼写时越想按读音删字母，越容易把 p 漏掉。</p>')}`,
 intro:'服装摊的柜台前，顾客来换鞋。听清：她要不要退钱，想换成什么样，凭什么凭证。',
 voice:'顾客 · 三句。先排除退款，再说想要什么，最后亮出凭证。',
 zh:'我不需要退款。我只想把同一双鞋换成小一码。收据在我手机里。',
 sound:'I don’t need a refund. / I just want the same shoes in a smaller size. / I’ve got the receipt on my phone. refund 重音在后半。same shoes 限定款式不变，smaller size 才是要变的地方。receipt 结尾是 /t/，没有 p 的音。',
 dictate:({fill})=>`<p>她要怎么处理？</p>${fill('want','a refund','先排除的是什么？两个词','I don’t need …')}${fill('change','smaller','想换成什么样？只写比较级','in a … size')}${fold('核对','<p>a refund / smaller。don’t need a refund 先排除了退钱；the same shoes 保留款式，只有 size 变小。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>没带小票也能查</h2><p>另一位顾客连邮件都找不到了。听柜台给出的办法。</p>${hear("If you don't have the receipt, we can look up your order with your phone number. Please bring the card you paid with.", '听柜台的办法')}${pick('how','没有小票时，店员要你怎么做？',['报手机号查订单，并带上付款用的卡','回家找小票再来','写一封投诉邮件'],'look up your order with your phone number 是查单方式；Please bring the card you paid with 是要带的东西。')}
 <p>把这个办法转告给刚丢了小票的朋友：第一步做什么，要带什么，多久之内来。</p>${mic()}${note('tell','三句。')}${fold('核对','<p>They can look up your order with your phone number. Bring the card you paid with, and come back within 14 days. 把条件放前面，“带卡”和“时限”各一句。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">换货单上有几个词总被写错。三花猫请你按拼写念给它听。</p>
 <p>“收据”，p 不发音但一定要写。</p>${fill('receipt','receipt','写出完整的词：rec___t（收据）','p 不发音，也不能省')}
 <p>“换货”，ex + change。</p>${fill('exchange','exchange','写出单词：____（换货）','e-x-c-h-a-n-g-e')}
 <p>“退款”，re + fund。</p>${fill('refund','refund','写出单词：____（退款）','r-e-f-u-n-d')}
 <p>“代替”，in + stead。</p>${fill('instead','instead','写出单词：____（代替）','i-n-s-t-e-a-d')}
 ${pick('instead','哪一句是“我能用邮件代替吗”？',['Can I use the email instead?','Can I still use the email?','Can I use the email yet?'],'instead 表示拿邮件代替小票；still 是“还”，yet 多用于否定和疑问的“已经”。')}
 ${pick('lost','哪一句写出了“小票丢了，现在还找不回来”？',['I’ve lost the receipt.','I lose the receipt.','I’m losing the receipt yesterday.'],'用现在完成时 I’ve lost，说的是过去丢了、现在没有。')}`,
 talk:({model,mic})=>`<h2>说清“买了什么、哪里不对、想怎么办”</h2>${model("I'd like to exchange this shirt. It's too small.",'我想换这件衬衫，太小了。')}${model("I've lost it, but I still have the email.",'我弄丢了，但邮件还在。')}
 <p>把两行藏起来。挑一件你买过的东西，说三句：买的是什么、哪里不合适、想换还是想退。最后补一句你带的凭证。</p>${mic()}
 <p>店员问 Same colour or a different one? 时，回答要给出明确的选择：Same colour, please. / A different one, please.</p>`,
 follow:({hear,note,mic})=>fold('店员摇头：打折品不能退钱',`${hear('I’m sorry, we can’t give a refund for sale items.','听店员回答')}<p>退不了钱。那就问能不能换大一号，并确认还有没有货。</p>${mic()}${note('ask','换大一号，问有没有。')}${fold('核对','<p>Could I exchange it for a larger size instead? Do you have it in stock? 用 instead 把“不能退”转到“换”；想换颜色就说 in a different colour。</p>')}`),
 write:()=>`<h2>写一条售后消息</h2><p>你在集市摊上买的外套拉链坏了。给摊主写一条售后消息：买了什么、哪里有问题、希望换还是修、你手上有哪种凭证。别抄现成模板，商品名和凭证名自己拼。</p>`,placeholder:'Hi, I bought …\nThe … is …\nI’d like to …\nI still have …',
 edit:({card})=>`<blockquote lang="en">Hi, I bought a blue jacket at your stall on Sunday.<br>The zip keeps getting stuck.<br>I’d like to exchange it for a larger size.<br>I still have the order email.</blockquote>`+card('Hi, I bought a blue jacket at your stall on Sunday. The zip keeps getting stuck. I’d like to exchange it for a larger size, and I still have the order email.','你好，我周日在你摊上买了件蓝夹克，拉链老是卡住。我想换成大一号的，订单邮件还在。','先说东西和时间，再说问题，最后提要求；exchange A for B 分别放旧的和新的。'),
 translate:()=>`<p>“我丢了小票，能用这封邮件代替吗”：<b>I’ve lost the receipt. Can I use this email instead?</b> 先补一个现状，再问办法。</p><p><s>I lose the receipt, can I use this email instead?</s> lose 是一般现在时，像“我老丢小票”，要说“已经丢了”用 have lost。另外两句话之间用句号或 and，不用逗号硬连。</p>`,
 extra:({extension})=>extension('按照摊主贴在墙上的说明，七天内凭小票可以换货，但已经穿出门的鞋子和特价商品都不在退换范围内。','<p>According to the notice on the stall wall, goods can be exchanged within seven days with a receipt, but shoes that have been worn outside and sale items are excluded from returns.</p><p>“根据说明”用 according to；“在……范围内”用 be included in 的否定 are excluded from；“已经穿出门的”用现在分词 worn 放在 shoes 后面作定语。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一家规矩不同的店</h2><p>街角的店只换不退，规矩又不一样。</p>${hear("Sorry, we don’t give cash back. But I can give you store credit, or you can exchange it for something else.", '听店员说')}
 ${pick('options','店员给出了哪两种办法？',['店内余额，或换别的东西','退现金，或换别的东西','只能修好再拿走'],'don’t give cash back 先否掉现金；store credit 和 exchange it for something else 是两条路。')}
 ${fill('no','cash back','这家店不退还什么？两个词','don’t give …')}
 <p>你就想换大一号。问店员还有没有你的码，再确认换货要不要补差价。</p>${mic()}${note('stock','两句。')}${fold('核对','<p>Could I exchange it for a larger size instead? Is there a larger size in stock, and do I need to pay the difference? 换大一号用 a larger size；补差价是 pay the difference；store credit 是只能在本店花掉的余额。</p>')}`,
 tomorrow:({fill})=>`<p>写出“换货”这个动词。</p>${fill('next','exchange','只写一个词','e-x-c-h-a-n-g-e')}${fold('核对','<p>exchange。名词和动词同形；说“换货”用 exchange this for that。小票 receipt 别忘了不发音的 p。</p>')}`
};

readerChapters['A2-10']={
 open:()=>`<p class="leadline">早餐店闲下来，水豚擦着桌子，手机在围裙口袋里震个不停。群聊里在约周五晚饭，每个人回得都不一样。</p><p>有的说一定来，有的说可能晚，有的说来不了，还有一个只回了个“看情况”。</p><p>读完后，把肯定来、可能来、来不了的人分开。</p>`,
 read:({hear,pick})=>`<p><i>I’d love to, but I might be a little late.</i> 先接受，再用 might 留余地：可能晚一点，不敢保证。接着 <i>Could we make it seven?</i> 把时间改成七点。</p>
 <p>${hear('might be a little late','听“可能晚一点”')}　${hear('make it seven','听“改到七点”')}</p>
 <h2>周五晚饭群聊</h2><blockquote lang="en">Mia: I’m coming! 6:30 works for me.<br>Ben: I might be a bit late. Don’t wait for me.<br>Ada: Can’t make Friday. Sorry!<br>Tom: I’ll be there at 6.</blockquote>
 ${pick('who','谁已经确定会来？',['Mia 和 Tom','Ben 和 Ada','只有 Mia'],'I’m coming 和 I’ll be there 是确定；Ben 用 might，还没定；Ada 说 can’t make Friday，来不了。')}
 <p><i>Seven works.</i> 时间“可行”用 works。<i>Do you want me to order first?</i> 是主动提出先点菜，<i>Please do.</i> 里的 do 代替 order first。</p>
 ${fold('might、be going to 和正在进行的安排','<p>might + 原形：可能，但还没定，I might be late。be going to + 原形：打算，I’m going to bring a cake。现在进行时也能说已约好的安排：I’m meeting Mia at six. 确定的计划用后两种，别把可能写成一定。</p>')}
 ${fold('婉拒的三段式','<p>先谢邀请，再说明原因，最后留一个余地或替代方案：I’d love to, but I have a class until seven. Could we meet a little later? 只回一个 No 或 Sorry, I can’t 会显得生硬。</p>')}`,
 intro:'电话里朋友来约晚饭，从六点改到七点，又说到先点菜的事。听清楚最后定在几点，谁先到。',
 voice:'朋友 · 三句。先接住邀请，再提晚一点，再改时间。',
 zh:'我很想去，不过可能会晚一点。我们能改到七点吗？七点行。',
 sound:'I’d love to, but I might be a little late. / Could we make it seven? / Seven works. I’d love to 是客气的接受。might 常弱读，/maɪt/ 轻轻带过。make it seven 里的 it 不指东西，和 seven 连在一起就是“定在七点”。',
 dictate:({fill})=>`<p>对方怎么了？改到几点？</p>${fill('problem','might be late','担心的是什么？写三个词','I … a little late')}${fill('time','seven','改到几点？只写英文数字','make it …')}${fold('核对','<p>might be late / seven。might 说明还不敢保证；make it seven 是定在七点，不是七样东西。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>答应、婉拒，还是没想好</h2><p>又一条回信到了。听她到底什么意思。</p>${hear("Thanks for the invite! I'm not sure yet. I'll let you know tomorrow.", '听这条回信')}${pick('reply','这条回信是什么意思？',['还没决定，明天再答复','答应了，一定到','来不了，也不会再联系'],'I’m not sure yet 是还没定；I’ll let you know tomorrow 给了答复的时间，不是拒绝。')}
 <p>替她给群里回一句：她还没定，明天会答复；同时提醒大家先别等她。</p>${mic()}${note('tell','两句。')}${fold('核对','<p>She’s not sure yet. She’ll let us know tomorrow, so don’t wait for her. 转述别人的不确定，保留 might / not sure，不要写成 She isn’t coming。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">水豚在写晚饭的小纸条，几个词请你核对拼写。</p>
 <p>“可能”，gh 不发音。</p>${fill('might','might','写出单词：____（可能）','m-i-g-h-t')}
 <p>“晚餐”，双写 n。</p>${fill('dinner','dinner','写出完整的词：din___（晚餐）','d-i-n-n-e-r')}
 <p>“座位”，中间是 ea。</p>${fill('seat','seat','写出完整的词：s__t（座位）','s-e-a-t')}
 ${pick('might','哪一句是“可能会晚一点”？',['I might be a little late.','I’m a little late.','I will be late.'],'might 留有余地；am 是已经在晚了；will be 是笃定会晚。')}
 ${pick('make','哪一句是“改到七点行吗”？',['Could we make it seven?','Could we make seven it?','Could we do it to seven?'],'make it + 时间，it 不能挪到数字后面。')}`,
 talk:({model,mic})=>`<h2>先接住邀请，再换一个时间</h2>${model("I'd love to, but I might be a little late.",'很想去，不过我可能会晚一点。')}${model('Could we make it seven?','能改到七点吗？')}
 <p>把两行藏起来。朋友约你六点吃饭：你想去，但六点还在上课。先接住，再说困难，最后提一个新时间。录三句。</p>${mic()}
 <p>对方答应了，补一句我会先点菜／帮我留个靠窗的位子：I’ll order first. / Save me a seat by the window.</p>`,
 follow:({hear,note,mic})=>fold('朋友在群里点名问你',`${hear('Is Ben coming?','听朋友问')}<p>Ben 原话是 I might be a bit late. Don’t wait for me. 别替他答“一定来”。</p>${mic()}${note('ben','保留他的不确定。')}${fold('核对','<p>He might be a bit late. He said not to wait for him. 用 might 保留不确定；转述否定祈使 Don’t wait for me 时说 said not to wait。</p>')}`),
 write:()=>`<h2>一条婉拒，一条改约</h2><p>写两条短消息。第一条：周五来不了，说明原因并道谢。第二条：很想去，但可能晚，提一个新的时间。注意别把“可能”写成一定。</p>`,placeholder:'1　Thanks, but I can’t make Friday. …\n2　I’d love to, but I might … Could we …?',
 edit:({card})=>`<blockquote lang="en">1　Thanks for the invite! I can’t make Friday because I have a class. Could we do Saturday?<br>2　I’d love to come, but I might be a little late. Could we make it seven?</blockquote>`+card('Thank you for the invitation. I’m afraid I can’t make Friday. Could we do Saturday instead? I’d love to come on another day, but I might be a little late in the evening.','谢谢邀请。我周五恐怕来不了，改成周六好吗？改天我很想去，不过晚上可能会晚一点。','婉拒给替代日期；改约用 might 保留余地。I’m afraid 让拒绝更软。'),
 translate:()=>`<p>“我可能晚点到，能改到七点吗”：<b>I might be a little late. Could we make it seven?</b> 情态动词 might 后接原形；改时间用 make it + 钟点。</p><p><s>I maybe late, could we change seven?</s> maybe 是副词，不能直接作谓语，要说 I might be late 或 Maybe I’ll be late。change seven 意思不清，改约用 make it seven。</p>`,
 extra:({extension})=>extension('因为周五晚上有一个必须参加的会议，我恐怕不能赴约了；如果改成周六中午，我一定会到。','<p>Because I have a meeting I can’t miss on Friday evening, I’m afraid I won’t be able to make it. If we move it to Saturday at noon, I’ll definitely be there.</p><p>“恐怕不能”用 I’m afraid I won’t be able to…；“改成”用 move it to + 时间；“一定到”用 definitely，比 will 更有把握。</p>'),
 apply:({hear,pick,note,mic})=>`<h2>临时多了一个人</h2><p>周五晚饭前，Mia 发来一条消息，说表亲来了。</p>${hear("My cousin is visiting this weekend. Can she join us too? She doesn't eat meat.", '听 Mia 的消息')}
 ${pick('change','这条消息要求你调整什么？',['多一个人，而且她不吃肉','把时间改到周日','换一家店才有位子'],'Can she join us too 是多一个人；She doesn’t eat meat 是一条饮食限制，点菜时要跟着改。')}
 <p>在群里回一句：欢迎她来，说明会换一两道不带肉的菜，并确认原来的时间还作不作数。录下来。</p>${mic()}${note('reply','三句。')}${fold('核对','<p>Of course she can join us! We’ll order a few dishes without meat. Are we still meeting at seven? 先答应，再给一个具体调整，最后确认时间没变。</p>')}`,
 tomorrow:({fill})=>`<p>“可能迟到”：I ____ be late.</p>${fill('next','might','只写一个词','表示“可能”的情态动词')}${fold('核对','<p>might。might be late 是“可能晚”；别用 maybe be，也别用 will 把话说死。</p>')}`
};
