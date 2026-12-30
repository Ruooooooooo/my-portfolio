"use strict";
readerChapters['A1-01']={
 open:()=>`<p class="leadline">招新日，金毛在教学楼前的梧桐树下支起摄影社的摊位。一叠报名表被风吹得直翻角。</p><p>走过来两个人。前面那位指了指身边的同伴，又拍了拍相机。金毛在报名表上写：拍照，Jo。写到“配文字”一栏，它抬起头问你该填谁。</p><p>读完后，替金毛把名字填对。</p>`,
 read:({hear,pick})=>`<p><i>This is my friend Jo.</i> 介绍身边的人，用 This is 把人“递”到对方面前；自己的名字放在 I’m 后面，不在这一句里。</p>
 <p>${hear('Jo takes pictures.','听 Jo 做什么')}　${hear('I write the captions.','听“我”做什么')}</p>
 <h2>三张社团名片</h2><blockquote lang="en">Mei　·　Art Club　·　draws maps<br>Jo　·　Photo Club　·　takes photos<br>Lin　·　Photo Club　·　writes captions</blockquote>
 ${pick('cards','小熊猫有一组新照片，缺每张下面的说明。稿子该交给谁？',['Lin','Jo','Mei'],'writes captions 是写图片说明。Jo 只管按快门，Mei 在美术社画地图。')}
 <p>说到自己时，<b>I’m a student.</b> 里的 a 不能丢；说到两个人时，<i>We’re in the same club.</i> 的 the 也不能丢。same 说的是“同一个”，不是“很多个”。</p>
 ${fold('a 还是 an，看读音','<p>辅音音素开头用 a：a student, a photo。元音音素开头用 an：an art student, an hour。hour 的 h 不发音，开头是元音，所以也用 an。</p>')}
 ${fold('I’m、This is、We’re 各管谁','<p>说自己：I’m Lin. 说眼前另一个人：This is Jo. 把自己和身边的人合在一起：We’re in the same club. 三个开头别叠着用，写 This is my friend is Jo 就不成句了。</p>')}`,
 intro:'招新摊前的录音笔忘了关。两个新成员轮流说话，声音有点像。先把整段听完，再判断谁负责哪一件。',
 voice:'新成员 · 先报自己，再说同伴。',
 zh:'我是 Jo，我拍照。Lin 写图片说明，最好的一批照片是我们俩一起挑的。',
 sound:'I’m Jo. / I take the photos. / Lin writes the captions, and we both choose the best pictures. I’m 只有一拍，别读成两个词。writes 收在 /s/ 上；both 前面是 we，说的是两个人一起。',
 dictate:({fill})=>`<p>报名表有两栏，各填一个名字。</p><p lang="en"><b>PHOTOS</b> ____　　<b>CAPTIONS</b> ____</p>${fill('photos','Jo','PHOTOS 一栏写谁的名字','第一句里自己报的名字')}${fill('captions','Lin','CAPTIONS 一栏写谁的名字','writes 前面的那个名字')}`,
 listen:({hear,pick,note,mic})=>`<h2>风把后半句吹散了</h2><p>又来了一个人，只听见半句 <i>...takes photos.</i>。金毛不敢乱填。</p>${hear('Jo takes the photos, and Lin writes the captions.','听完整的一句')}${pick('who','谁写说明？',['Lin','Jo','两个人'],'writes 前面的 Lin 才是写说明的人。and 连接的是两件不同的事。')}
 <p>金毛想确认分工。把这句话转述给它，再把你自己做的事也补上一句。</p>${mic()}${note('relay','先说谁拍照、谁写说明，再补一句你自己的分工。')}${fold('核对','<p>Jo takes the photos, and Lin writes the captions. 自己加入时用：I’m Mei. I take the photos. My friend Lin writes the captions. 别人的动作，动词后面多一个 s。</p>')}`,
 spell:({hear,pick,fill})=>`<p class="leadline">报名表有几处金毛看不清，得听你一个词一个词念出来。</p>
 <p>先写身份。单数的人前面留一个 a，这个词里有两个 t。</p>${hear('student','听后写全词')}${fill('student','student','写出完整的词：stu__nt（学生）','s-t-u-d-e-n-t，中间只有一个 d')}
 <p>再说朋友。两个元音挨着写，顺序别反。</p>${hear('friend','听第二个词')}${fill('friend','friend','写出完整的词：fr__nd（朋友）','i 在前，e 在后')}${fold('i 和 e 谁在前','<p>friend 是 i-e：f-r-i-e-n-d。同样顺序的还有 piece, field。只有在 c 后面才常写成 e-i，比如 receive, ceiling。friend 里的 i 不发音，但一定要写。</p>')}
 <p>“同一个”这个词，中间只有一个元音字母，末尾的 e 不出声。</p>${hear('same','听第三个词')}${fill('same','same','写出完整的词：s__me（同一个）','中间是 a，结尾别丢 e')}
 ${pick('caps','哪一句大小写和标点都对？',["Hi, I'm a student.","hi, I'm a student","Hi, Im a student."],'句首大写，I 永远大写，I’m 中间有个撇号。拼写核对会忽略部分标点和大小写，这几处得自己再查一遍。')}`,
 talk:({model,hear,mic})=>`<h2>三句话，说清“我、他、我们”</h2><p>先学最短的两句。说自己，用 <b>I’m</b>；说眼前的人，用 <b>This is</b>。</p>${model("I'm a student.",'我是学生。')}${model('This is my friend Jo.','这是我的朋友乔。')}
 <p>把上面两行藏起来。对着同桌，先报身份，再把人家介绍出去，最后补一句你们一起做的事。录音回听时，检查 a 和 the 有没有被你吞掉。</p>${mic()}
 <p>${hear("What's your name?",'对方接着问你')} 把名字补上，再反问一句。问完停住等对方回答，别只顾自己说。</p>`,
 follow:({hear,note,mic})=>fold('对方听完，指了指你','<p>他把同伴介绍完了，回过头看你，像在猜你也是社员。</p>'+hear('And are you in the club too?','听对方问')+'<p>你还没报名，只是今天来帮忙的。如实说，再把他引给金毛。</p>'+mic()+note('not-yet','说明你只是来帮忙的，再介绍金毛。')+fold('核对','<p>No, I’m not in the club yet. I’m just helping today. This is Mr. Tan. He can sign you up.</p>')),
 write:()=>`<h2>写一份三句简介</h2><p>金毛要抄一份你的简介贴在新成员墙上。写三句话：你是谁，你要介绍的搭档是谁，你们一起做什么。可以用化名。写完数一数，每句的动词有没有跟着主语变。</p>`,placeholder:'I’m …\nThis is …\nWe’re …',
 edit:({card})=>`<blockquote lang="en">I’m Lin. I’m a student.<br>This is my friend Jo.<br>We’re in the Photo Club. Jo takes pictures, and I write the captions.</blockquote>`+card('I’m Lin, a student. This is my friend Jo. We’re in the same club; Jo takes the photos and I write the captions.','我是学生 Lin。这是我的朋友 Jo。我们在同一个社团：Jo 拍照，我写说明。','分号把两层关系隔开。写成 Jo takes photos, and I write captions 也通，只是少了 the，就听不出指哪一批照片。takes 有 s，I write 没有，别写反。'),
 translate:()=>`<p>先把“我”和“我们”分成两句骨架：<b>I’m a student.</b> / <b>We’re in the same club.</b> “我的朋友”放进 This is 后面；both 放在 we 和 are 之间，放句尾也行。</p><p><s>I am student. This is my friend. We are both in same club.</s> student 前缺 a，same 前缺 the。若写 We’re both in photography club，club 指哪一个又没了。</p>`,
 extra:({extension})=>extension('为了让新成员尽快熟悉彼此，社长在第一次例会上请每个人用两句话介绍自己，再替身边的人说一句他做什么。','<p>To help new members get to know each other, the club leader asked everyone to introduce themselves in two sentences and say what the person next to them does.</p><p>“介绍自己”是 introduce themselves，动作落回自己身上，用反身代词。“替身边的人说一句他做什么”用 what 引出宾语从句，语序保持 the person ... does，不能倒成 does the person。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一张人物卡</h2><p>第二天，摊位上多了几张还没填完的人物卡。先听一位新成员怎么介绍搭档。</p>${hear('This is Mei. She draws the maps. I write the stories.','听新搭档')}
 ${pick('mei','Mei 做什么？',['画地图','写故事','拍照片'],'she draws the maps 说的是 Mei。I write the stories 是说话人自己。')}
 ${fill('who','Mei','卡片上“画地图”一栏该写谁？','听 She 前面那个名字')}
 <p>现在换你拿着新卡片：你叫 Sam，搭档是 Mei，她画地图，你写故事。把开场两句说给没听过的人，再说你们一起做什么。</p>${mic()}${note('card','写出你要说的三句。')}${fold('核对','<p>I’m Sam. This is Mei. She draws the maps, and I write the stories. We’re in the same club. 别人的动作动词带 s（draws），自己的不带（write）。</p>')}`,
 tomorrow:({hear,fill})=>`${hear("I'm a student.^We're in the same photography club.",'次日重听两句')}${fill('short','I’m a student.','把第一句原样写下来','I am 可以缩成一个词')}${fold('核对','<p>I’m a student. 撇号在 I 和 m 中间。We’re 也一样，are 缩成 ’re。写成 Im 或 Were，缩写就少了一个记号。</p>')}`
};

readerChapters['A1-02']={
 open:()=>`<p class="leadline">图书馆前台多了一只失物招领盒。企鹅从盒子里拎出两本一模一样的笔记本，只差封面颜色。</p><p>一位同学俯身看了一眼，说这本不是她的。她没再说“我的本子”，只换了一个词，企鹅就把另一本推了过去。</p><p>她换的是哪个词？一个小小的撇号又能省掉什么？</p>`,
 read:({hear,pick})=>`<p><i>Is this your notebook?</i> 把 your 放在名词前。<i>No, mine is blue.</i> 的 mine 已经把“我的本子”装进一个词里，后面不用再接 notebook。</p>
 <p>${hear('my notebook','my 加本子')}　${hear('mine','一个词就够')}</p>
 <h2>失物登记单</h2><blockquote lang="en">A　Black backpack　·　two front pockets　·　a fish keyring<br>B　Black backpack　·　one front pocket　·　a blue tag</blockquote>
 <p>企鹅手里那只包有两个前袋，拉链上挂着一枚鱼形钥匙扣。两只包颜色一样，名字也都没写。</p>
 ${pick('bag','该把哪只包递出去？',['A','B','两只都像'],'A 有两个前袋和鱼形钥匙扣；B 只有一个前袋和蓝色吊牌。颜色和“背包”两行都有，只有细节能把它们分开。')}
 <p><i>That’s Sam’s.</i> 省掉了 Sam 后面的 notebook：<b>’s</b> 前面放人，后面那个东西就归他了。书面问归属用 <b>Whose</b>：Whose notebook is this?</p>
 ${fold('my 和 mine 什么时候轮换','<p>my 后面必须跟东西：my pen。mine 后面什么都不跟：Mine is blue. 同样还有 your → yours，her → hers，our → ours。别人问 Is this your pen?，答 Yes, it’s mine. 最省事。</p>')}
 ${fold('whose 和 who’s 不是一回事','<p>whose 是“谁的”，后面接东西：Whose bag is this? who’s 是 who is 的缩写：Who’s that?（那是谁？）读音相同，写的时候看后面有没有东西。后面跟着名词，用 whose。</p>')}`,
 intro:'失物招领处的录音笔里留着两段对话。第一段在问笔是谁的，第二段在分辨颜色。听清回答里说“我的那支”时用了哪个词。',
 voice:'两名同学 · 一问一答，颜色和名字分在两句里。',
 zh:'这支蓝笔是你的吗？不，我那支是黑的。蓝的那支是 Jo 的。',
 sound:'Is this blue pen yours? / No, mine is black. / The blue one is Jo’s. yours 收在 /z/ 上，句尾稍稍扬起是问句。mine is 连起来读，别把 is 听成 his。Jo’s 和 mine 一样，已经代表 Jo 的笔了。',
 dictate:({fill})=>`<p>两支笔，记下各是什么颜色。</p><p lang="en"><b>mine</b> ____　　<b>Jo’s</b> ____</p>${fill('mine','black','说话人自己的笔，只写颜色','mine is 后面那个词')}${fill('jos','blue','Jo 的笔，只写颜色','The blue one 已经说了颜色')}`,
 listen:({hear,pick,note,mic})=>`<h2>她只记得包有两个口袋</h2><p>又有人来领包，可她只记得自己的包有两个前袋。先听她怎么问。</p>${hear('Does it have two pockets?','听失主核对')}${pick('which','按她的话，该递哪一只包？',['A：两个前袋、鱼形钥匙扣','B：一个前袋、蓝色吊牌','两只都不对'],'two pockets 只对上了 A。她没提钥匙扣，也没说颜色，别替她加条件。')}
 <p>企鹅想再确认一遍里面还有什么。替失主把问题问完整，再猜一样你会放进去的小东西。</p>${mic()}${note('ask-inside','问一句里面有什么，再补一句你自己的猜测。')}${fold('核对','<p>Is there anything inside? / What’s inside? 回答可以是：There’s a pencil and a keyring. 问句用 Does it have...? 时，回答用 Yes, it does. / No, it doesn’t.</p>')}`,
 spell:({hear,pick,fill})=>`<p class="leadline">失物登记单上几个词被咖啡洇花了。企鹅请你照着声音补。</p>
 <p>“笔记本”是 note 和 book 拼在一起的。</p>${hear('notebook','听第一个词')}${fill('notebook','notebook','写出完整的词：note____（笔记本）','book 别写成 bok')}
 <p>“我的东西”只有一个音节，中间是 i。</p>${hear('mine','听第二个词')}${fill('mine','mine','写出完整的词：m__e（我的东西）','m-i-n-e')}
 <p>“你的东西”在 your 后面多一个字母。</p>${hear('yours','听后写全词')}${fill('yours','yours','写出完整的词：your_（你的东西）','以 s 收尾')}
 ${pick('whose','哪一句在问“这是谁的包”？',['Whose bag is this?','Who’s bag is this?','Whos bag is this?'],'后面跟着东西 bag，问归属用 whose。who’s 等于 who is，后面不能直接接 bag。')}
 ${fold('inside 里的小鱼','<p>inside 是 in 加 side，读 /ˌɪnˈsaɪd/，重音在后面。Is there a name inside? 问的是本子里面。答 There’s a little fish inside. 也可以省掉 inside。</p>')}`,
 talk:({model,hear,mic})=>`<h2>把“我的”说成一个词</h2><p>别人举着东西问你，最短只要三个词：</p>${model('Is this yours?','这是你的吗？')}<p>不是你的，就把自己那件的特征说出来：</p>${model('No, mine is blue.','不，我那本是蓝的。')}
 <p>把两行都藏起来。看着桌上两件相似的东西，先问一句，再否认一句并说出你的那件是什么颜色、有什么标记。录下这一来一回。</p>${mic()}
 <p>${hear('And what’s inside?','对方追问')} 先说一样东西，句子用 There’s 起头。</p>`,
 follow:({hear,note,mic})=>fold('对方把包翻过来又看了一眼',`${hear('Whose name is on it?','听她的新问题')}<p>包上没有名字，只有一条画上去的小鱼。别硬编一个名字给她。</p>${mic()}${note('no-name','说明没有名字，再补一样能认出来的东西。')}${fold('核对','<p>There’s no name on it. But there’s a little fish inside. 名字“在包上”用 on it；小鱼“在里面”用 inside。不确定就说 I’m not sure, but the fish looks like Sam’s.</p>')}`),
 write:()=>`<h2>贴一张失物便条</h2><p>你在图书馆丢了一本黑皮笔记本。给失物招领处写一张便条：丢了什么、什么颜色、里面或外面有什么能认出来的记号，请对方放在前台。用上 my 或 mine，至少写两个完整句子。</p>`,placeholder:'Lost: …\nIt is …\nInside: …\nPlease …',
 edit:({card})=>`<blockquote lang="en">Lost: a black notebook.<br>My notebook is blue inside, with a fish on the first page.<br>It’s mine. Please leave it at the library desk.</blockquote>`+card('Lost: a black notebook with a blue cover and a fish on the first page. Please keep it at the library desk for me.','丢失：一本黑色笔记本，蓝色封面，第一页画着一条鱼。请替我放在图书馆前台。','把三句压成两句也行。with 后面跟特征，for me 说明替谁留着。别写 I lost my notebook is black，两个谓语挤进了一句。'),
 translate:()=>`<p>问归属可以换两种词序：<b>Is this your bag?</b> 或 <b>Is this bag yours?</b>。第二种把 your 换成 yours，后面不再跟 bag。答句用 mine 最利落。</p><p><s>Is this yours bag?</s> yours 后面不能再接名词。若写 This is green bag，少了 my 或 a，绿色的“哪一个”就说不清。</p>`,
 extra:({extension})=>extension('失物招领处的志愿者把每件物品的颜色、数量和明显标记都记在登记单上，方便失主认领。','<p>Volunteers at the lost and found record the colour, quantity and obvious marks of each item on a form so that owners can identify their things.</p><p>“方便失主认领”用 so that 引出目的，后面接完整句子 can identify。写成 for owners identify 语法就断了，得改成 to help owners identify their things。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一批失物</h2><p>盒子里的包领完了，又送来三只水杯。听失主怎么说，再替企鹅递对。</p><blockquote lang="en">A　Grey bottle　·　red cap　·　a name sticker on the back<br>B　Grey bottle　·　blue cap　·　nothing on it<br>C　Blue bottle　·　red cap　·　a fish sticker</blockquote>${hear('It’s a grey bottle with a red cap. My name is on the back.','听失主描述')}
 ${pick('bottle','该递哪一只？',['A','B','C'],'grey 对上了 A 和 B，red cap 又排掉 B；C 的瓶身是蓝的，只有鱼贴纸像。名字贴纸在背面，正是 A。')}
 ${fill('color','grey','失主那只瓶身是什么颜色？只写英文颜色','第一句 It’s a … bottle')}
 <p>现在你是失主，桌上有三样东西，其中一件是你的。说两句：它是什么颜色或样子，上面有什么记号，让对方挑出来。叫同伴按你的话拿。</p>${mic()}${note('mine','你的两句话。')}${fold('核对','<p>It’s a blue bottle. It has a fish sticker, and it’s mine. 第二句用 it 接着指同一件东西，别重复整个名字。若说 My bottle is blue bottle，就多了一个 bottle。</p>')}`,
 tomorrow:({hear,fill})=>`${hear("That's Sam's. He draws a fish on everything.",'听这句')}${fill('next',"Sam's",'“那是萨姆的”只写到 Sam 后面那一小截，写出来','撇号加 s')}${fold('核对','<p>Sam’s。省掉的是 Sam 的本子。别写成 Sams 或 Sam’。名字本身以 s 结尾才只加撇号，比如 Chris’。</p>')}`
};
