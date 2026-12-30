"use strict";
readerChapters['A1-09']={
 open:()=>`<p class="leadline">展厅想印一张周末的导览图。浅色长毛三花猫把一张空白地图摊在长椅上，问围过来的几个人：谁会画？</p><p>有人画得好街，却画不好人脸，说得有点不好意思。三花猫指了指那张纸：“我们要的是街道图，又不是全家福。”</p><p>读完后，把这位应征者能做和不能做的事分别写出来。</p>`,
 read:({hear,pick})=>`<p><i>Can you draw a map?</i> can 后面的动词直接用原形，不跟 to，也不加 ing。<i>I can’t draw faces, though.</i> 句尾的 though 把前半句的高兴轻轻收一下。</p>
 <p>${hear('like drawing','听 like 后面')}　${hear('though','听句尾的转折')}</p>
 <h2>社团招募海报</h2><blockquote lang="en">PHOTO CLUB　—　NEW MEMBERS<br>1　Can take photos at night? We can teach you.<br>2　Like writing? We need captions for 20 photos.<br>3　Can draw maps? Bring one map you made.</blockquote>
 ${pick('poster','小林拍照一般，爱写字，不会画地图。她最该问哪一条？',['第 2 条：给照片写说明','第 1 条：学夜间拍照','第 3 条：带一张自己画的地图'],'第 2 条只要“喜欢写”。第 3 条要的是会画地图，她不会；第 1 条教夜拍，海报没说她感兴趣。')}
 <p><i>I like drawing streets.</i> like 后面接动作时用 -ing，说的是长期爱好。<i>I can draw maps.</i> 说的是能力。能做和爱做是两回事，别用一句混过去。</p>
 ${fold('can 后面的动词光着来','<p>can / can’t 后面永远跟动词原形：can draw, can’t sing。不加 to，也不加 ing。否定是 can’t (= cannot)，不是 don’t can。问对方会不会，把 can 提到句首：Can you swim?</p>')}
 ${fold('like 后面跟什么','<p>like 后面接名词：like maps；接动作就用 -ing：like drawing。would like 说的是这一次想要，后面跟 to do：I’d like to draw a map. 两种 like 别串：I like to draw 也可以，但 I’d like drawing 就不对了。</p>')}`,
 intro:'展厅的录音里，有人在说自己的拿手活，也有做不好的地方。注意 can 和 can’t 的声音：一个常被吞掉，一个常被重读。',
 voice:'来应征画图的人 · 三句。先说会什么，再说不会什么。',
 zh:'我喜欢唱歌，可唱得不太好。不过我会弹钢琴。',
 sound:'I like singing, but I can’t sing very well. / I can play the piano, though. can’t 的 t 常只留一个短促的停顿，但前面的元音会加重。though 放在句尾，语气一轻，就把话转了个弯。',
 dictate:({fill})=>`<p>这人明确说自己会的是什么？</p>${fill('can','play the piano','只写会做的那件事，三个词','though 前面那一句')}${fold('核对','<p>play the piano。but 前面说喜欢唱、却唱不好；最后一句 can 后面才是明确会做的事。乐器前要加 the。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>谁适合哪个组</h2><p>一位新成员在门口留了一段自我介绍。对照刚才那张海报，看她该被领到哪儿。</p>${hear("Hi, I'm Ada. I like drawing streets, and I can make maps. I can't sing and I can't take good photos.",'听应征者的话')}${pick('ada','Ada 最该申请海报上的哪一条？',['第 3 条：会画地图','第 1 条：夜间拍照','第 2 条：爱写字'],'她说 can make maps，正好对上第 3 条“带一张自己画的地图”。她说 can’t take good photos，第 1 条也不合适。')}
 <p>把 Ada 的情况转述给三花猫：她会什么、不会什么、喜欢什么。再补一句你自己想学的事。</p>${mic()}${note('intro','三句。')}${fold('核对','<p>Ada can make maps, and she likes drawing streets. She can’t sing, and she can’t take good photos. I can’t draw maps, but I’d like to learn. 转述别人的能力用 can / can’t，说想学用 I’d like to learn。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">招募表上几个词被水洇开了。三花猫请你照着声音补全。</p>
 <p>“画”，四个字母，以 aw 收尾。</p>${fill('draw','draw','写出完整的词：dr__（画）','两个元音挨着')}
 <p>“钢琴”，五个字母。</p>${fill('piano','piano','写出完整的词：pi___（钢琴）','p-i-a-n-o')}
 <p>“画画”这件事，加上 ing。</p>${fill('drawing','drawing','写出 -ing 形式：draw → ____','直接加 ing，不用双写')}
 ${pick('cant','哪一句写对了？',["I can't sing very well.","I can not singing very well.","I don't can sing very well."],'can 的否定是 can’t（cannot），后面跟原形 sing。don’t can 是两种否定叠在一起，英文里不这么说。')}
 ${pick('do','哪一句说“我会画画”？',['I can draw.','I can drawing.','I can to draw.'],'can 后面接原形 draw，不加 ing，也不加 to。')}`,
 talk:({model,hear,mic})=>`<h2>会做什么，喜欢做什么</h2>${model('Can you draw a map?','你能画地图吗？')}${model("Yes. I like drawing streets. I can't draw faces, though.",'能。我喜欢画街道，不过不会画脸。')}
 <p>把这两行藏起来。对着同伴说三句：两件你会做的事，一件你喜欢却还不熟练的事。中间用 but 或 though 接一下。</p>${mic()}
 <p>${hear('Can you sing?','对方接着问')} 会就答 Yes, I can. 不会就答 No, I can’t. 再补一句 you 会唱的细节，别只回一个词。</p>`,
 follow:({hear,note,mic})=>fold('组长把你们俩拉到一边',`${hear('What do you both like doing?','听组长问')}<p>你和搭档都喜欢拍照，只是他拍得比你稳。说一句共同的爱好，再老实补一句谁更拿手。</p>${mic()}${note('both','一句共同爱好，一句差别。')}${fold('核对','<p>We both like taking photos. He’s better at it than me. 共同点用 both；比较用 better than。若要说得更轻：I like taking photos too, but he’s really good at it.</p>')}`),
 write:()=>`<h2>写一条报名消息</h2><p>摄影社在收新成员。给他们写一条三句的报名消息：你会做什么，你喜欢做什么，再用 but 补一个还不能做好的地方。想学什么也可以写上。</p>`,placeholder:'Hi, I’m …\nI can … I like …\nI can’t … very well, but …',
 edit:({card})=>`<blockquote lang="en">Hi, I’m Sam. I can draw maps and posters.<br>I like drawing streets. I can’t draw faces very well, though.<br>I’d like to learn how to draw people.</blockquote>`+card('Hi, I’m Sam. I can draw maps, and I like drawing streets. I can’t draw faces very well, but I’d like to learn.','大家好，我是 Sam。我会画地图，也喜欢画街道。人脸画得不太好，不过我想学。','can 后面用原形，like 后面用 ing；“想学”用 I’d like to learn。三个结构各归各位。'),
 translate:()=>`<p>“会……但不会……”用一对 can / can’t 对着写：<b>I can draw, but I can’t play the piano.</b> 乐器前加 the，play 后面不要漏掉。</p><p><s>I can drawing, but I can’t to play piano.</s> can 后面接原形 draw、play；乐器 piano 前要 the；can’t 后面也不加 to。</p>`,
 extra:({extension})=>extension('招募海报特意写明：会拍照的人很多，肯替每张照片写一句说明的人却很少。','<p>The poster makes one thing clear: many people can take photos, but few are willing to write a caption for each one.</p><p>“写明”用 makes one thing clear，冒号后面把这件事说出来。两个分句用 but 对照；few 是“很少人”，接可数复数。each one 指每张照片，one 代替 photo。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>把喜欢和擅长分开说</h2><p>又有人来问合唱队的事。听她说自己爱什么、能做什么。</p>${hear("I love singing, but I'm not good at singing in front of people. I can play the guitar a little.",'听她怎么说')}
 ${pick('like','她喜欢做什么？',['唱歌','弹吉他','两样都喜欢'],'love singing 是喜欢；弹吉他放在 can 后面，是“会一点”，没说她喜欢。')}
 ${pick('can','她明确说自己会做什么？',['弹一点吉他','在大家面前唱歌','画地图'],'can play the guitar a little 是会的；唱歌她爱，但站在人前还做不好。')}
 ${fill('but','not good at singing','她哪方面还做不好？写四个词','be 后面，singing 放最后')}
 <p>用两句话介绍自己：一句说喜欢但还不擅长的，一句说会的。录下来，听听别人会不会把你“喜欢”的听成“擅长”。</p>${mic()}${note('like-can','两句。')}${fold('核对','<p>I like singing, but I’m not good at singing in front of people. I can play the guitar a little. 喜欢用 like，做不好用 be good at，会一点用 can … a little。一个词换掉，能力就变了。</p>')}`,
 tomorrow:({fill})=>`<p>把“我不会弹钢琴”写出来。</p>${fill('next',"I can't play the piano.",'写完整句子','can 的否定 + 原形')}${fold('核对','<p>I can’t play the piano. / I cannot play the piano. 不能写 I can’t to play 或 I don’t can play。</p>')}`
};

readerChapters['A1-10']={
 open:()=>`<p class="leadline">社区服务处连着一条长长的走廊，墙上挂满旧照片。你们逛了一上午，小海豹忽然停下来，扶住窗台。</p><p>它没喊疼，也没说要回去，只慢慢说了一句 Just tired.，然后问能不能坐一会儿。</p><p>读完后，找出它一共提了几个请求，每个请求要的是什么。</p>`,
 read:({hear,pick})=>`<p><i>Are you OK?</i> 问的是状态。<i>I’m fine. Just tired.</i> 说感受用 be + 形容词。接着两件事都放在 Can we…? 里：先坐一下，再走慢一点。</p>
 <p>${hear('Can we sit down?','听第一个请求')}　${hear('a little more slowly','听“慢一点”')}</p>
 <h2>服务处墙上的标牌</h2><blockquote lang="en">REST AREA　2F, behind the lifts<br>Water fountain　next to the stairs<br>First aid　at the information desk (1F)<br>Quiet room　for headaches or tired eyes</blockquote>
 ${pick('sign','小海豹头疼，想找个安静的地方靠一会儿，该去哪儿？',['安静室：给头疼或眼睛疲劳的人','饮水处：楼梯旁边','急救处：一楼服务台'],'Quiet room 那一行专门写了 for headaches。急救处在一楼服务台，饮水处只供水。')}
 <p><i>Can we walk a little more slowly after this?</i> after this 指的是歇完以后。more slowly 改的是 walk：走，而不是路。提要求时把想要的具体做法说出来，对方才知道怎么帮你。</p>
 ${fold('tired 和 tiring','<p>I’m tired. 人累了，用 tired。The walk is tiring. 这趟路让人累，用 tiring。同样还有 interested / interesting，bored / boring。说感受，主语通常是人。</p>')}
 ${fold('be 还是 have','<p>饿、累、冷、好都用 be：I’m hungry. I’m cold. 说身体某个地方不舒服用 have：I have a headache. I have a sore throat. 别写 I have tired 或 I’m a headache。</p>')}`,
 intro:'录音机里是两个人商量着下一步怎么办。先听出她哪里不舒服，再听清她提了什么要求。',
 voice:'同行的人 · 两句。第一句说感受，第二句提要求。',
 zh:'我有点冷。我们能进去待一会儿吗？',
 sound:'I’m a little cold. / Can we go inside for a minute? a little 连读得快，意思是“有一点”。for a minute 是“一会儿”，不是“一分钟”。Can we 句尾上扬，是在请求。',
 dictate:({fill})=>`<p>记下她的感受和请求。</p>${fill('feel','cold','她哪里不舒服？只写形容词','I’m a little …')}${fill('want','go inside','她想做什么？两个词','Can we …')}`,
 listen:({hear,pick,note,mic})=>`<h2>两段语音，两种需要</h2><p>服务处前台留了两条语音留言。分别听，别把两个人的事混在一起。</p><p>${hear("I'm hungry. Is there a shop near here?",'第一段')}　${hear("I'm OK. Just tired. Can we sit for a minute?",'第二段')}</p>${pick('second','第二段的人需要什么？',['坐下歇一会儿','去店里买吃的','找人帮忙搬东西'],'第二段说 Just tired，问 Can we sit。第一段才是 hungry，在找店。')}
 <p>你就是第二段里被问的人。回她一句，给她指个能坐的地方，再说一句可以慢慢走。</p>${mic()}${note('reply','两句。')}${fold('核对','<p>Of course. There’s a bench over there. And we can walk a little more slowly after this. 用 Of course 答应，再给地点和下一步。别只说 OK，让她不知道坐哪儿。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">服务处的指示牌要重印，小海豹请你核对几个词。</p>
 <p>“累”，五个字母。</p>${hear('tired','听第一个词')}${fill('tired','tired','写出完整的词：ti___（累的）','t-i-r-e-d')}
 <p>“饿”，六个字母。</p>${fill('hungry','hungry','写出完整的词：hun___（饿的）','h-u-n-g-r-y')}
 <p>“水”，五个字母。</p>${fill('water','water','写出完整的词：wa___（水）','w-a-t-e-r')}
 ${pick('be','哪一句说“我累了”？',['I’m tired.','I’m tiring.','I have tired.'],'人累用 be + tired。tiring 是说事情让人累；have 后面不能直接接 tired。')}
 ${pick('ask','想请对方把窗关上，哪一句最合适？',['Can you close the window, please?','Can I close the window, please?','Can we close the window, please?'],'请对方做用 Can you…?；Can I / Can we 是在问“我（们）能不能……”。')}`,
 talk:({model,hear,mic})=>`<h2>说感受，再说要什么</h2>${model('Can we sit down?','能坐下歇会儿吗？')}${model('Can we walk a little more slowly after this?','等会儿能走慢一点吗？')}
 <p>把两行藏起来。先说你现在的状态（累、饿、冷、热都可以），再提一个具体请求，比如坐一下、喝口水、关窗、走慢一点。录两句。</p>${mic()}
 <p>${hear('Can you walk a little faster?','对方反过来问')} 回答时给出你的实际情况，再说 Can we …? 别硬追。</p>`,
 follow:({hear,note,mic})=>fold('你回头，发现同伴扶着楼梯扶手',`${hear('Do you want to sit down for a minute?','听你这样问')}<p>你问了这一句，同伴摇了摇头，却往饮水处看了一眼。替他说明需要，再陪着过去。</p>${mic()}${note('need','一句回答，一句建议。')}${fold('核对','<p>No, thanks. I’m just thirsty. Can I have some water? / Let’s go to the water fountain next to the stairs. 用 be + thirsty 说感受，用 Can I have…? 提要求。</p>')}`),
 write:()=>`<h2>发一条消息，告诉同伴你在哪儿等</h2><p>你走不动了，在二楼休息区坐下。给同行的人发一条简短消息：你在哪一层、在哪儿、让他慢慢来。三句以内，带一句别着急。</p>`,placeholder:'I’m at …\nIt’s next to …\nTake your time.',
 edit:({card})=>`<blockquote lang="en">I’m at the rest area on the second floor.<br>It’s behind the lifts. Take your time.</blockquote>`+card('I’m at the rest area on the second floor, next to the stairs. I’m a little tired, so take your time.','我在二楼休息区，楼梯旁边。我有点累，你慢慢来。','在几楼用 on the second floor；说位置用 next to / behind。Take your time. 是让对方别赶。'),
 translate:()=>`<p>先写感受：<b>I’m a little tired.</b> 再提请求：<b>Can we sit here for a minute?</b> can 后面跟原形 sit；for a minute 说明坐多久。</p><p><s>I have a little tired. Can we sitting here for a minute?</s> 感受用 be 不用 have；can we 后面用原形 sit，不能用 ing。若写 Can we sit here for a minute? 也别漏掉 here，否则不知道坐哪儿。</p>`,
 extra:({extension})=>extension('如果参观时感到头晕或不舒服，请立刻坐下来，并告诉身边的工作人员，不要勉强继续往前走。','<p>If you feel dizzy or unwell during the visit, please sit down at once, tell a member of staff nearby and do not force yourself to walk on.</p><p>“头晕”用 feel dizzy，“不舒服”用 feel unwell / feel ill。“立刻”是 at once 或 right away。“勉强继续”用 force yourself to walk on，force 后面接 sb to do。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换成口渴的时候</h2><p>下一个场景：你们刚爬完三楼，同伴靠着墙说了一句话。</p>${hear("I'm thirsty. Can I have some water?",'听同伴说')}
 ${pick('where','按标牌，最该带他去哪儿？',['饮水处：楼梯旁边','安静室：电梯后面','急救处：一楼服务台'],'thirsty 是口渴，要找水。标牌上 Water fountain 在 next to the stairs。')}
 ${fill('want','some water','他想要什么？两个词','Can I have …')}
 <p>你也渴了，但更想先坐一会儿。说出你的两层需要：先要什么，再要什么。录下来，听听请求有没有说清。</p>${mic()}${note('two','两句请求。')}${fold('核对','<p>I’m thirsty too. Can I have some water, please? And can we sit down for a minute? 两个请求各用一句。some water 不说 a water；a minute 表示一会儿。</p>')}`,
 tomorrow:({fill})=>`<p>把“我有点累”写出来。</p>${fill('next',"I'm a little tired.",'完整句子','be + 形容词')}${fold('核对','<p>I’m a little tired. 也可以说 I’m a bit tired. 别写 I have a little tired。</p>')}`
};
