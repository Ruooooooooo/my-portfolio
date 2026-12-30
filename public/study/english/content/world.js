LOCATIONS.push(
{
 "id": "camera",
 "title": "摄影社",
 "speaker": "小熊猫",
 "voice": "bf_emma",
 "intro": "相袋、铅笔和一叠刚洗好的照片。",
 "desc": "一叠照片晾在窗口，小熊猫压住牛皮纸相袋。",
 "tasks": [
  {
   "level": "Pre-A1",
   "title": "取照片",
   "goal": "你来取一张有自行车和猫的照片。可以用昵称 Lin。",
   "end": "All yours. Keep the little name tag for next time.",
   "object": "照片和名牌",
   "turns": [
    {
     "prompt": "Can you spell your name?",
     "cn": "你能拼一下自己的名字吗？",
     "answer": "L, I, N.",
     "rule": "@name",
     "retry": "One letter at a time, please.",
     "hint": "把昵称拆成字母。比如 Lin 读成三个字母名，打字也可以写 L-I-N。",
     "quick": [
      "L, I, N."
     ]
    },
    {
     "prompt": "The one with the bike or the one with the boat?",
     "cn": "要有自行车的那张，还是有船的？",
     "answer": "The one with the bike, please.",
     "rule": "bike/bicycle/cycle/cat",
     "retry": "There are two photos. What's in yours?",
     "hint": "车筐里有只猫。找 bike 或 cat。",
     "quick": [
      "The bike."
     ]
    },
    {
     "prompt": "One print or two?",
     "cn": "要洗一张还是两张？",
     "answer": "Just one, thanks.",
     "rule": "one/1/single/a copy/two/2/both",
     "retry": "How many copies would you like?",
     "hint": "要一张就说 one。两张也可以。",
     "quick": [
      "Just one."
     ]
    }
   ],
   "clue": "The name on the slip is Lin. One print, the one with the cat on the bike."
  },
  {
   "level": "A1",
   "title": "约一次外拍",
   "goal": "你只在周六上午有空。约好在市场门口见。",
   "end": "Saturday it is. I'll bring the film.",
   "object": "周六的外拍约定",
   "turns": [
    {
     "prompt": "Shall we try the river on Friday or the market on Saturday?",
     "cn": "周五去河边，还是周六去集市？",
     "answer": "Let's go to the market on Saturday.",
     "rule": "saturday/sat/market",
     "retry": "I'm free both days. Which suits you?",
     "hint": "说你有空的那天，或者直接说地点。",
     "quick": [
      "Saturday."
     ]
    },
    {
     "prompt": "Ten in the morning or three in the afternoon?",
     "cn": "上午十点，还是下午三点？",
     "answer": "Ten in the morning works for me.",
     "rule": "ten/10/morning",
     "retry": "Would you like an early start?",
     "hint": "上午那一场是 ten。",
     "quick": [
      "At ten."
     ]
    },
    {
     "prompt": "Where will I find you?",
     "cn": "到时候我去哪儿找你？",
     "answer": "I'll wait at the market gate.",
     "rule": "gate/entrance/way in/front door",
     "retry": "Shall I look inside the market or at the gate?",
     "hint": "门口既可以说 gate，也可以说 entrance。",
     "quick": [
      "At the entrance."
     ]
    }
   ],
   "clue": "Saturday at ten, by the market gate. I won't be free on Friday."
  },
  {
   "level": "A2",
   "title": "换教室的消息",
   "goal": "朋友漏听了通知。确认新教室、原时间，还要提前还相机。",
   "end": "Thanks. I'll put the new room number on the door.",
   "object": "更正过的通知",
   "turns": [
    {
     "prompt": "We were in room thirteen. It's room thirty now. Did you catch that?",
     "cn": "原来在十三号教室，换成三十号了。听清了吗？",
     "answer": "Room thirty, right?",
     "rule": "thirty/30",
     "retry": "That's three zero. Which room is it now?",
     "hint": "thirteen 和 thirty 的重音不同。把新号码重复一遍。"
    },
    {
     "prompt": "Are we still meeting at four?",
     "cn": "还是四点见吗？",
     "answer": "Yes, four o'clock as usual.",
     "rule": "yes/yeah/still/same/four/4",
     "retry": "The time hasn't changed. Can you confirm it?",
     "hint": "只换了教室，时间照旧。"
    },
    {
     "prompt": "I need the camera by three. What will you tell your friend?",
     "cn": "我三点前需要用相机。你怎么转告朋友？",
     "answer": "Please bring the camera back by three.",
     "rule": "bring/return/back/drop+three/3",
     "retry": "What needs to be back here, and by when?",
     "hint": "bring it back 加上最晚归还时间，用 by。"
    }
   ],
   "clue": "The four o'clock session has moved to room thirty. The camera is due back an hour earlier."
  },
  {
   "level": "B1",
   "title": "导出之后颜色变了",
   "goal": "同一张照片在两台屏幕上看起来不同。先排查，再给同伴一条操作建议。",
   "end": "I'll put that in the instructions for new members.",
   "object": "导出说明",
   "turns": [
    {
     "prompt": "It looked fine here. Where did it start to look odd?",
     "cn": "在这儿看着还好。什么时候开始不对的？",
     "answer": "It looked washed out after I exported it.",
     "rule": "export/exported/saved/save/other screen/second screen",
     "retry": "Was it before or after you saved the picture?",
     "hint": "交代在导出之后，用 after。颜色发白可说 washed out。"
    },
    {
     "prompt": "Could the screen be the problem?",
     "cn": "会不会是屏幕的问题？",
     "answer": "Let's compare both files on the same screen.",
     "rule": "compare/open/check/view/show+screen/monitor/device",
     "retry": "How can we test the screen without changing two things at once?",
     "hint": "在同一台显示器上比较两份文件，same screen。"
    },
    {
     "prompt": "And what should I write down if the files still differ?",
     "cn": "如果文件看着还是不一样，我该记下什么？",
     "answer": "Note the colour profile used for each export.",
     "rule": "profile/settings/colour space/color space",
     "retry": "Which export setting would you record first?",
     "hint": "提醒对方记下色彩配置或导出设置。"
    }
   ],
   "clue": "The exported file looks different. Compare it with the original on one screen and note the profile."
  },
  {
   "level": "B2",
   "title": "只够印一批",
   "goal": "经费有限，选一组底片送印，同时给没入选的照片留一个去处。",
   "end": "That gives us a print order and a way to show the rest.",
   "object": "印刷决定",
   "turns": [
    {
     "prompt": "We can afford portraits or street scenes. Which would you print, and why?",
     "cn": "钱只够印肖像或街景。你选哪一种，为什么？",
     "answer": "I'd print the portraits because faces get lost on a small screen.",
     "rule": "portrait/portraits/street/streets+because/since/as/so/for",
     "retry": "Give me the set and a reason to choose it.",
     "hint": "选一组，再说明它为什么更值得印。"
    },
    {
     "prompt": "What about the photographs we leave out?",
     "cn": "落下的那些照片怎么办？",
     "answer": "We could project the rest on the back wall.",
     "rule": "project/projector/online/screen/show/display/digital/website",
     "retry": "Is there a way to share them without paying for prints?",
     "hint": "从投影、线上展览和现有屏幕里选一个办法。"
    },
    {
     "prompt": "What would make us reconsider the order?",
     "cn": "什么情况下我们会重新考虑这份订单？",
     "answer": "If the grant comes through, we could print both sets.",
     "rule": "if/unless/when/should+budget/grant/funding/money/cost/price",
     "retry": "Under what financial condition could we change course?",
     "hint": "把经费变化说成一个条件，If the budget…"
    }
   ],
   "clue": "We can pay for one set now. The other could go online, unless the grant comes through."
  },
  {
   "level": "C1",
   "title": "给老照片写展签",
   "goal": "有人反对“空无一人的街道”这个说法。指出画面范围，给回忆标明来源。",
   "end": "Let's keep both versions in the file and revise the public label.",
   "object": "双语展签草案",
   "turns": [
    {
     "prompt": "The owner objects to “a deserted street”. What's the problem with it?",
     "cn": "照片主人反对“空无一人的街道”，这个说法有什么问题？",
     "answer": "An empty frame tells us very little about the street beyond it.",
     "rule": "frame/photo/picture/image+outside/beyond/only/limited/little/cannot/cant",
     "retry": "What exactly is missing from the frame?",
     "hint": "区分画面以内和拍摄范围以外。"
    },
    {
     "prompt": "She remembers a queue outside the bakery. How can we include that?",
     "cn": "她记得面包店外有一队人。怎么写进展签？",
     "answer": "According to the owner, a queue had formed beyond the frame.",
     "rule": "according/recalls/remembers/recalled/said/memory+owner/she/her/resident",
     "retry": "How will readers know whose memory this is?",
     "hint": "以 According to 开头，或把回忆者放在句首。"
    },
    {
     "prompt": "Can we promise the same degree of certainty in both languages?",
     "cn": "能保证两种语言表述的确定程度一致吗？",
     "answer": "Yes, if both versions attribute the claim to her.",
     "rule": "both/each/two+attribute/attribution/source/credit/qualify/cite",
     "retry": "Which feature needs to survive the translation?",
     "hint": "说明两版都要保留信息来源。"
    }
   ],
   "clue": "A neighbour remembers a queue beyond the frame. Her account should be credited in both languages."
  },
  {
   "level": "C2",
   "title": "照片的第三种说法",
   "goal": "两份回忆互相冲突，又有底片入库。交代分歧，留下可追溯的修改记录。",
   "end": "I'll date the amendment and link it to the original accounts.",
   "object": "口述史修订记录",
   "turns": [
    {
     "prompt": "One witness says spring, the other autumn. Do we pick the more detailed account?",
     "cn": "一人说春天，一人说秋天。选细节更多的证词吗？",
     "answer": "Detail alone doesn't settle the date. I'd retain both accounts.",
     "rule": "both/disagree/dispute/uncertain/conflict/unresolved+account/accounts/witnesses/date/season/evidence",
     "retry": "How should a reader see the disagreement?",
     "hint": "让读者看见两种证词对时间的分歧。"
    },
    {
     "prompt": "The negative is dated May. What does that actually establish?",
     "cn": "底片上有五月的日期。这实际上能证明什么？",
     "answer": "It dates the negative, assuming the inscription is contemporaneous.",
     "rule": "negative/label/inscription/mark+if/assuming/provided/unless/may/might/only",
     "retry": "What assumption links the inscription to the photograph?",
     "hint": "先限定能证明的对象，再点出日期和拍摄时间之间的假设。"
    },
    {
     "prompt": "If we revise the display, what happens to the old account?",
     "cn": "展签修订后，原来的说法怎么办？",
     "answer": "Archive the previous wording and record why we changed it.",
     "rule": "archive/preserve/keep/retain+record/reason/why/explain/note/document",
     "retry": "How can a future editor reconstruct the change?",
     "hint": "保留旧文，并交代修改理由。"
    }
   ],
   "clue": "The season is disputed. A handwritten date has turned up on the negative. Keep a record of any changes."
  }
 ]
},
{
 "id": "home",
 "title": "住处",
 "speaker": "浅色三花猫",
 "voice": "af_heart",
 "intro": "门边有两串钥匙。房东在楼下留了张纸条。",
 "desc": "一只灰杏白三色长毛猫站在木楼梯边，旁边有绿丝带系着的钥匙。",
 "tasks": [
  {
   "level": "A1",
   "title": "楼梯上的钥匙",
   "goal": "钥匙上有绿色丝带。告诉室友你住二楼，请把钥匙放在门垫下面。",
   "end": "I'll tuck it under your mat upstairs.",
   "object": "失而复得的钥匙",
   "turns": [
    {
     "prompt": "Is this green key yours?",
     "cn": "这把绿色的钥匙是你的吗？",
     "answer": "Yes, it's mine.",
     "rule": "yes/yep/mine/my key/it is",
     "retry": "Who does the key belong to?",
     "hint": "mine 指“我的”。",
     "quick": [
      "It's mine."
     ]
    },
    {
     "prompt": "Which floor are you on?",
     "cn": "你住几楼？",
     "answer": "I'm on the second floor.",
     "rule": "second/two/2/2nd",
     "retry": "First floor or second?",
     "hint": "二楼用 second floor。",
     "quick": [
      "The second floor."
     ]
    },
    {
     "prompt": "Where should I leave it?",
     "cn": "我把它放在哪儿呢？",
     "answer": "Under the mat, please.",
     "rule": "under/beneath+mat/doormat",
     "retry": "On the mat or under it?",
     "hint": "钥匙要藏在门垫下面。",
     "quick": [
      "Under the mat."
     ]
    }
   ],
   "clue": "It's my green key. I live on the second floor. Please put it under the mat."
  },
  {
   "level": "A2",
   "title": "报修那盏灯",
   "goal": "楼梯口的灯从昨晚开始闪。约对方周四早上来看。",
   "end": "Thursday morning. I'll put a note on the switch.",
   "object": "上门时间",
   "turns": [
    {
     "prompt": "Which light is it this time?",
     "cn": "这次是哪盏灯？",
     "answer": "The one by the stairs.",
     "rule": "stairs/staircase/stairway/landing/steps",
     "retry": "Is it in the hall or by the stairs?",
     "hint": "说楼梯旁边的那盏。"
    },
    {
     "prompt": "When did it start flickering?",
     "cn": "它从什么时候开始闪的？",
     "answer": "It started last night.",
     "rule": "last night/yesterday evening/yesterday",
     "retry": "Did it start this morning or earlier?",
     "hint": "昨晚，不要在 last night 前加 on。"
    },
    {
     "prompt": "I have Thursday morning or Friday afternoon.",
     "cn": "周四上午或者周五下午都可以。",
     "answer": "Thursday morning would be great.",
     "rule": "thursday/thu+morning/am",
     "retry": "Which day and what time of day should I put down?",
     "hint": "上门要确认日期和上午、下午。"
    }
   ],
   "clue": "The light by the stairs started flickering last night. Thursday morning suits me."
  },
  {
   "level": "B2",
   "title": "两个时间都不行",
   "goal": "你和室友只有周五傍晚在家。协商一个例外，并约定对方到达前先联系。",
   "end": "I'll ask for the last slot and ring you before I leave.",
   "object": "维修变更留言",
   "turns": [
    {
     "prompt": "I can come Wednesday at nine or Friday at noon.",
     "cn": "我可以周三九点来，或者周五中午来。",
     "answer": "I'm afraid neither time works for us.",
     "rule": "neither/unfortunately/afraid/cant/cannot+time/works/make/home/slot/available",
     "retry": "Does either visit fit your schedule?",
     "hint": "礼貌拒绝两个时间，neither time。"
    },
    {
     "prompt": "Is there a time when one of you will be in?",
     "cn": "什么时候你们至少有一个人在家？",
     "answer": "Could you make it on Friday evening?",
     "rule": "friday+evening/after five/after six/late/after 5/after 6",
     "retry": "Would a later call on Friday work?",
     "hint": "给出周五晚上的替代时间。"
    },
    {
     "prompt": "I'll try to fit you in. Anything else?",
     "cn": "我会试着给你排上。还有别的吗？",
     "answer": "Could you call before you set off?",
     "rule": "call/ring/text/message+before/advance/ahead/first",
     "retry": "How would you like me to let you know I'm coming?",
     "hint": "请对方出发前打电话或发消息。"
    }
   ],
   "clue": "Neither slot works. Try Friday evening and ask for a call before the visit."
  }
 ]
},
{
 "id": "station",
 "title": "车站",
 "speaker": "长毛德牧",
 "voice": "bm_george",
 "intro": "列车进站了，站台上方的时钟慢了五分钟。",
 "desc": "戴红项圈的长毛德牧守在车站长椅旁，火车正驶来。",
 "tasks": [
  {
   "level": "Pre-A1",
   "title": "到哪儿换车",
   "goal": "去图书馆，坐六路，在桥旁换车。",
   "end": "That's it. Listen for the stop after the bridge.",
   "object": "画在票背面的路线",
   "turns": [
    {
     "prompt": "Where are you going?",
     "cn": "你要去哪儿？",
     "answer": "To the library, please.",
     "rule": "library",
     "retry": "Are you looking for the library or the park?",
     "hint": "图书馆是 library。",
     "quick": [
      "The library."
     ]
    },
    {
     "prompt": "Take bus six. Which bus is that?",
     "cn": "坐六路。听到是几路了吗？",
     "answer": "Number six.",
     "rule": "six/6",
     "retry": "Six, not sixteen. What number did you hear?",
     "hint": "six 的尾音要收住。",
     "quick": [
      "Bus six."
     ]
    },
    {
     "prompt": "Change by the bridge. Got it?",
     "cn": "在桥边换车。记住了吗？",
     "answer": "Change by the bridge. Thanks.",
     "rule": "bridge",
     "retry": "Where will you change buses?",
     "hint": "说出换车的地点。",
     "quick": [
      "By the bridge."
     ]
    }
   ],
   "clue": "I'm going to the library. The number six stops by the bridge. I'll change there."
  },
  {
   "level": "A2",
   "title": "广播改了站台",
   "goal": "票面写着五站台，广播说改到八站台。核对目的地和发车时间。",
   "end": "Platform eight for the coast, at a quarter past two.",
   "object": "更新后的车票",
   "turns": [
    {
     "prompt": "The train for the coast has moved from five to eight.",
     "cn": "去海边的列车从五站台改到八站台。",
     "answer": "Platform eight now, right?",
     "rule": "eight/8",
     "retry": "Which platform will you go to now?",
     "hint": "from 后面是原站台，to 后面是新站台。"
    },
    {
     "prompt": "This is the coastal service. Is that yours?",
     "cn": "这是去海边的车。你坐这趟吗？",
     "answer": "Yes, I'm going to the coast.",
     "rule": "yes/mine/coast/sea/seaside/beach",
     "retry": "Are you travelling to the coast?",
     "hint": "确认方向，去海边。"
    },
    {
     "prompt": "It still leaves at a quarter past two. Can you repeat the time?",
     "cn": "还是两点一刻开。可以重复一遍吗？",
     "answer": "Two fifteen.",
     "rule": "two fifteen/quarter past two/2 15/2 fifteen/14 15/quarter after two",
     "retry": "That's fifteen minutes after two. What time is that?",
     "hint": "a quarter 是十五分钟，past 是过。"
    }
   ],
   "clue": "The coastal service leaves at two fifteen from platform eight, not five."
  },
  {
   "level": "B2",
   "title": "错过末班车",
   "goal": "前一趟车晚点，导致你误了末班接驳。询问改签、住宿和书面凭证。",
   "end": "Here's the written confirmation and a voucher for tonight.",
   "object": "误车处理凭证",
   "turns": [
    {
     "prompt": "You missed the connection. What happened on the first leg?",
     "cn": "你没赶上接驳车。头一段行程怎么了？",
     "answer": "My first train was delayed, so I missed the last bus.",
     "rule": "train/service+delay/delayed/late/held up",
     "retry": "Was there a delay on your way here?",
     "hint": "说明前一班列车误点。"
    },
    {
     "prompt": "I can put you on the first train tomorrow.",
     "cn": "我能把你改签到明天的首班车。",
     "answer": "Would that include accommodation tonight?",
     "rule": "hotel/accommodation/room/stay/overnight",
     "retry": "Are you asking about somewhere to stay?",
     "hint": "追问当晚住宿是否包括在内。"
    },
    {
     "prompt": "I can issue a hotel voucher. Will that do?",
     "cn": "我可以开住宿券。这样够吗？",
     "answer": "Could I have confirmation of the delay in writing as well?",
     "rule": "writing/written/email/document/proof+delay/delayed/late",
     "retry": "What would you like me to confirm in writing?",
     "hint": "索取晚点的书面说明，in writing。"
    }
   ],
   "clue": "My first train was late. Ask about a room for tonight and written proof of the delay."
  }
 ]
},
{
 "id": "diner",
 "title": "早餐店",
 "speaker": "水豚",
 "voice": "am_michael",
 "intro": "一碗热面，辣椒油已经舀了两勺。",
 "desc": "冒着热气的蒸笼旁，头顶橘子的水豚看守着面碗和辣椒油。",
 "tasks": [
  {
   "level": "Pre-A1",
   "title": "辣椒油再来点？",
   "goal": "已经放了两勺。想停下、再添一点，或者觉得太辣了，都可以直说。最后点杯喝的。",
   "end": "Here you go. Watch out, the bowl is hot.",
   "object": "一碗面",
   "turns": [
    {
     "prompt": "A little more?",
     "cn": "再加一点吗？",
     "answer": "That's enough, thanks.",
     "rule": "@chilli",
     "retry": "More chilli, or shall I stop?",
     "hint": "停下用 enough，想再加用 more，已经多了说 too much。",
     "quick": [
      "That's enough.",
      "A little more.",
      "Too much!"
     ]
    },
    {
     "prompt": "Anything to drink?",
     "cn": "要喝点什么吗？",
     "answer": "Some water, please.",
     "rule": "water/tea/milk/juice/coffee/nothing/no",
     "retry": "Water, tea, or nothing to drink?",
     "hint": "water 是水，tea 是茶，不用了可以说 no thanks。",
     "quick": [
      "Water, please.",
      "Tea, please.",
      "No thanks."
     ]
    },
    {
     "prompt": "For here or to go?",
     "cn": "在这儿吃还是带走？",
     "answer": "For here, please.",
     "rule": "here/stay/to go/take away/takeaway/out/eat in/dine in",
     "retry": "Are you eating here or taking it away?",
     "hint": "堂食 for here，带走 to go。",
     "quick": [
      "For here.",
      "To go."
     ]
    }
   ],
   "clue": "There are already two spoonfuls of chilli oil. You can always ask for less."
  },
  {
   "level": "A1",
   "title": "替朋友点一碗",
   "goal": "今天帮朋友带早饭。朋友不吃辣，不要葱，赶着去上课。",
   "end": "One plain bowl, no spring onions, packed to go.",
   "object": "给朋友带的早餐",
   "turns": [
    {
     "prompt": "The usual amount of chilli?",
     "cn": "辣椒跟上次一样吗？",
     "answer": "No chilli this time. It's for a friend.",
     "rule": "no/without/skip/none/hold/dont+chilli/chili/spice/spicy/hot/pepper",
     "retry": "Does your friend want chilli in the bowl?",
     "hint": "短短两个词就行，no 加上要去掉的东西。",
     "quick": [
      "No chilli."
     ]
    },
    {
     "prompt": "Spring onions on top?",
     "cn": "上面撒点葱吗？",
     "answer": "No spring onions, please.",
     "rule": "no/without/none/skip/hold/dont",
     "retry": "Would you like them or should I leave them out?",
     "hint": "再拒绝一次。",
     "quick": [
      "No, thanks."
     ]
    },
    {
     "prompt": "Do you need a bag?",
     "cn": "要袋子吗？",
     "answer": "Yes, it's to go.",
     "rule": "yes/please/go/bag/takeaway/take away/sure",
     "retry": "Are you taking the food with you?",
     "hint": "要带走。",
     "quick": [
      "Yes, please."
     ]
    }
   ],
   "clue": "It's for a friend. No chilli or spring onions. Pack it to go."
  },
  {
   "level": "A2",
   "title": "周日一起吃早饭",
   "goal": "周六没空，提议周日早点来。如果下雨，就在店里碰头。",
   "end": "Sunday at eight, inside if it rains. See you then.",
   "object": "早餐约定",
   "turns": [
    {
     "prompt": "Fancy coming by on Saturday?",
     "cn": "周六有兴趣过来吗？",
     "answer": "I can't do Saturday. How about Sunday?",
     "rule": "sunday/sun",
     "retry": "If Saturday is difficult, what day is better?",
     "hint": "别只拒绝，给个替代日期。"
    },
    {
     "prompt": "We open at eight. Is that too early?",
     "cn": "我们八点开门。会太早吗？",
     "answer": "Eight is fine with me.",
     "rule": "eight/8+fine/good/works/great/perfect/ok/okay",
     "retry": "Can you make it at eight?",
     "hint": "重复时间再说可以。"
    },
    {
     "prompt": "Where shall we meet if it's raining?",
     "cn": "万一下雨了，我们哪儿见？",
     "answer": "Let's meet inside the shop.",
     "rule": "inside/indoors/in the shop/in the restaurant",
     "retry": "Shall we wait outside in the rain?",
     "hint": "不要在雨里等，用 inside。"
    }
   ],
   "clue": "Saturday is out. See if Sunday at eight works. Meet indoors if it rains."
  },
  {
   "level": "B2",
   "title": "少算了一份",
   "goal": "两碗面、两杯茶，账单上只算了一杯。把差额说清，问能否各付各的。",
   "end": "I've added the tea. You can pay separately at the till.",
   "object": "改过的账单",
   "turns": [
    {
     "prompt": "Everything look right on the bill?",
     "cn": "账单看起来没问题吗？",
     "answer": "I think one of the teas is missing.",
     "rule": "tea/teas+missing/one/left off/forgot/charged",
     "retry": "Which item do you think I missed?",
     "hint": "委婉地说漏记了一杯茶。"
    },
    {
     "prompt": "So there were two bowls and one drink?",
     "cn": "所以是两碗面，一杯饮料？",
     "answer": "Two bowls and two drinks, actually.",
     "rule": "two/2+drinks/teas/cups/two teas/two drinks",
     "retry": "How many drinks did you have between you?",
     "hint": "把饮料的数量纠正过来。"
    },
    {
     "prompt": "I'll bring you the new total.",
     "cn": "我重新给你算总额。",
     "answer": "Could we pay separately, please?",
     "rule": "separately/split/separate/each",
     "retry": "Do you need one bill or two?",
     "hint": "分开付可以说 pay separately。"
    }
   ],
   "clue": "We had two bowls and two teas. One tea is missing from the bill. Ask to pay separately."
  }
 ]
},
{
 "id": "market",
 "title": "周末集市",
 "speaker": "长毛三花猫",
 "voice": "af_bella",
 "intro": "遮阳棚下面有两只旧包。红色那只少了条肩带。",
 "desc": "一只黑白橘长毛三花猫守着小红包和大蓝包，尾巴垂在摊边。",
 "tasks": [
  {
   "level": "Pre-A1",
   "title": "指给我看",
   "goal": "桌上有两个包。你想买小的红色那只，先问价格。",
   "end": "Three pounds. Have a look inside first.",
   "object": "红色旧包的报价",
   "turns": [
    {
     "prompt": "The red one or the blue one?",
     "cn": "红色的，还是蓝色的？",
     "answer": "The red one.",
     "rule": "red",
     "retry": "Which colour would you like?",
     "hint": "找红色 red。",
     "quick": [
      "Red."
     ]
    },
    {
     "prompt": "The big one?",
     "cn": "要大的吗？",
     "answer": "No, the small one.",
     "rule": "small/little/smaller/tiny/not big",
     "retry": "What size do you need?",
     "hint": "small，小的。",
     "quick": [
      "Small."
     ]
    },
    {
     "prompt": "Here you are. Anything else?",
     "cn": "给你。还需要什么？",
     "answer": "How much is it?",
     "rule": "how much/price/cost",
     "retry": "Would you like to know the price?",
     "hint": "买之前先问 how much。",
     "quick": [
      "How much?"
     ]
    }
   ],
   "clue": "The little red bag caught my eye. Find out how much it costs."
  },
  {
   "level": "A2",
   "title": "便宜的少一根带子",
   "goal": "先弄清价格差，再问能不能换上一条合适的肩带。",
   "end": "I found a spare. Try it over your shoulder.",
   "object": "合身的旧包",
   "turns": [
    {
     "prompt": "This one's three pounds. The blue one's seven.",
     "cn": "这只三镑。蓝色那只七镑。",
     "answer": "Why is the red one cheaper?",
     "rule": "why/how come+cheaper/less/red/three",
     "retry": "Is it the price difference you're wondering about?",
     "hint": "cheaper 表示更便宜。"
    },
    {
     "prompt": "The strap is missing on the red one.",
     "cn": "红色那只少了肩带。",
     "answer": "Do you have a spare strap?",
     "rule": "spare/extra/another/replacement/replace/other+strap/one",
     "retry": "What part would you like me to look for?",
     "hint": "问有没有多余的带子，a spare strap。"
    },
    {
     "prompt": "I have one here, but it looks rather short.",
     "cn": "这儿有一条，不过看着有点短。",
     "answer": "Could I try it on first?",
     "rule": "try/test/see if it fits",
     "retry": "Would you like to check the length yourself?",
     "hint": "背上试试，try it on。"
    }
   ],
   "clue": "Why is the red bag cheaper? Check if there's another strap you can try."
  },
  {
   "level": "B2",
   "title": "退货时没有小票",
   "goal": "拉链第一次用就坏了。你没有小票，只有付款记录。希望换同款。",
   "end": "That payment matches. You can take the other one.",
   "object": "换货凭条",
   "turns": [
    {
     "prompt": "What seems to be wrong with it?",
     "cn": "它怎么了？",
     "answer": "The zip broke the first time I used it.",
     "rule": "zip/zipper+broke/broken/stuck/failed/doesnt work/wont",
     "retry": "Which part isn't working?",
     "hint": "先把部件和问题说清。"
    },
    {
     "prompt": "Have you got the receipt?",
     "cn": "还留着收据吗？",
     "answer": "No, but I can show you the bank transaction.",
     "rule": "bank/payment/card/transaction/statement/screenshot",
     "retry": "Do you have another way to show when you bought it?",
     "hint": "用银行交易或付款记录作替代。"
    },
    {
     "prompt": "Would you prefer your money back?",
     "cn": "想要退款吗？",
     "answer": "I'd prefer an exchange for the same model.",
     "rule": "exchange/replace/replacement/same/swap/another one",
     "retry": "Do you want a refund or a replacement?",
     "hint": "想换货，exchange。"
    }
   ],
   "clue": "The zip broke on day one. I have the payment record. I'd like the same model."
  }
 ]
},
{
 "id": "parcel",
 "title": "快递点",
 "speaker": "伯恩山犬",
 "voice": "bm_lewis",
 "intro": "前台有两个同姓的包裹。取件条折在口袋里。",
 "desc": "系着蓝方巾的伯恩山犬在邮局柜台守着一个系细绳的纸包。",
 "tasks": [
  {
   "level": "Pre-A1",
   "title": "两位林同学",
   "goal": "取件条上写着 LIN，取件码 0068，是小包裹。",
   "end": "The little parcel with the string is yours.",
   "object": "一个小包裹",
   "turns": [
    {
     "prompt": "Could you spell the last name for me?",
     "cn": "可以拼一下姓吗？",
     "answer": "L, I, N.",
     "rule": "@lin",
     "retry": "I need the letters on the slip, one by one.",
     "hint": "取件条上是三个字母 L、I、N。",
     "quick": [
      "L, I, N."
     ]
    },
    {
     "prompt": "There are two here. What's the code?",
     "cn": "这儿有两个。取件码是多少？",
     "answer": "Zero zero six eight.",
     "rule": "@code",
     "retry": "Four digits, starting with two zeros.",
     "hint": "前面两个 0 可以说 double zero。",
     "quick": [
      "Double zero, six, eight."
     ]
    },
    {
     "prompt": "Is it the big box or the small one?",
     "cn": "大箱子还是小件？",
     "answer": "The small one, please.",
     "rule": "small/little/smaller/tiny",
     "retry": "Which size are you expecting?",
     "hint": "你来拿的是小包。",
     "quick": [
      "The small one."
     ]
    }
   ],
   "clue": "The slip says Lin. The code is double zero, six, eight. Look for the small parcel."
  },
  {
   "level": "A2",
   "title": "少写了房间号",
   "goal": "把快递改送到西楼 305 室。周二下午两点以后有人。",
   "end": "West Building, room three oh five. Tuesday after two.",
   "object": "补全的地址",
   "turns": [
    {
     "prompt": "I only have East Building on the label.",
     "cn": "标签上只写了东楼。",
     "answer": "It's the West Building, actually.",
     "rule": "west/western",
     "retry": "Is it east or west?",
     "hint": "把 east 改成 west。"
    },
    {
     "prompt": "Which room should I put down?",
     "cn": "我填哪个房间？",
     "answer": "Room three oh five.",
     "rule": "305/3 0 5/three oh five/three zero five/three hundred and five",
     "retry": "I still need the room number.",
     "hint": "房号中间的零也可以念 oh。"
    },
    {
     "prompt": "When is someone likely to be in?",
     "cn": "大概什么时候有人？",
     "answer": "On Tuesday after two.",
     "rule": "tuesday/tue+after/later than+two/2",
     "retry": "Which day, and after what time?",
     "hint": "三项都说出来，周二、在几点之后、两点。"
    }
   ],
   "clue": "West Building, room three oh five. Someone will be there on Tuesday after two."
  },
  {
   "level": "B1",
   "title": "签收了却没收到",
   "goal": "系统显示前台已签收。需要查签收人的名字和具体时间，再约一个回复期限。",
   "end": "I'll check the desk log and call you by six.",
   "object": "查询回执",
   "turns": [
    {
     "prompt": "It says it was delivered this morning.",
     "cn": "上面说今天早上就送到了。",
     "answer": "I haven't received it, though.",
     "rule": "havent/have not/didnt/did not/never/not+received/get/got/arrived/receive/here",
     "retry": "Do you actually have the parcel?",
     "hint": "说明本人还没收到，用 haven't received。"
    },
    {
     "prompt": "The front desk signed for it.",
     "cn": "前台签的。",
     "answer": "Who signed for it, and at what time?",
     "rule": "who/name+when/time",
     "retry": "Which details would you like me to check?",
     "hint": "问人名和时间两项。"
    },
    {
     "prompt": "I'll have to look that up.",
     "cn": "我得去查一查。",
     "answer": "Could you let me know by six today?",
     "rule": "by/before+six/6",
     "retry": "When do you need an answer?",
     "hint": "给对方一个具体回复期限。"
    }
   ],
   "clue": "I don't have my parcel. Find out who signed for it and when. Ask for a reply by six."
  }
 ]
},
{
 "id": "campus",
 "title": "校园",
 "speaker": "金毛寻回犬",
 "voice": "af_nicole",
 "intro": "风把社团通知吹到了地上。今天的教室换过一次。",
 "desc": "金毛寻回犬叼着一朵小白花，从校园树荫里走来。",
 "tasks": [
  {
   "level": "Pre-A1",
   "title": "第一次见面",
   "goal": "跟新同学打招呼，约周五四点见。",
   "end": "Good. I'll wait by the gate on Friday.",
   "object": "校门口的约定",
   "turns": [
    {
     "prompt": "Hi! Are you new here?",
     "cn": "嗨，你刚来吗？",
     "answer": "Hi! Yes, I am.",
     "rule": "hi/hello/yes/new/hey",
     "retry": "Is this your first day?",
     "hint": "先说 Hi 就可以。",
     "quick": [
      "Hi!"
     ]
    },
    {
     "prompt": "Thursday or Friday?",
     "cn": "周四还是周五？",
     "answer": "Friday, please.",
     "rule": "friday/fri",
     "retry": "Which day is better for you?",
     "hint": "周五是 Friday。",
     "quick": [
      "Friday."
     ]
    },
    {
     "prompt": "Three or four?",
     "cn": "三点还是四点？",
     "answer": "Four o'clock.",
     "rule": "four/4",
     "retry": "What time shall we meet?",
     "hint": "听清 four。",
     "quick": [
      "At four."
     ]
    }
   ],
   "clue": "It's my first day here. I'm free on Friday at four."
  },
  {
   "level": "B1",
   "title": "帮没来的人带话",
   "goal": "新邮件通知周二研讨课换到 302 室。开始时间照旧，带草图就行。",
   "end": "Good. I'll send it to the rest of the group.",
   "object": "小组通知",
   "turns": [
    {
     "prompt": "Half the group missed the email. Where are we meeting on Tuesday?",
     "cn": "小组一半人错过了邮件。周二在哪儿见？",
     "answer": "We're in room three oh two now.",
     "rule": "302/3 0 2/three oh two/three zero two",
     "retry": "What's the new room number?",
     "hint": "先报新教室，room 302。"
    },
    {
     "prompt": "Did the tutor move the time as well?",
     "cn": "老师也改时间了吗？",
     "answer": "No, the time is the same.",
     "rule": "same/no/unchanged/usual/hasnt changed",
     "retry": "Are we starting at the usual time?",
     "hint": "没改，the same 或 as usual。"
    },
    {
     "prompt": "Do I need a finished piece?",
     "cn": "我需要带成品吗？",
     "answer": "No, just bring a sketch.",
     "rule": "sketch/sketches/draft/drawing",
     "retry": "What should I bring instead?",
     "hint": "一张草图足够，a sketch。"
    }
   ],
   "clue": "The room is now three oh two. Same time. A sketch is enough."
  },
  {
   "level": "C1",
   "title": "报告之后的追问",
   "goal": "样本全是志愿报名的学生。回答一个关于推广到全校的质疑，并给下一轮设计提建议。",
   "end": "That distinction belongs on the first slide.",
   "object": "答辩后的补充说明",
   "turns": [
    {
     "prompt": "Would you expect every student to respond this way?",
     "cn": "你预计所有学生都会这样反应吗？",
     "answer": "Not necessarily. Our volunteers may be unusually motivated.",
     "rule": "volunteer/volunteers/self selected/self-selected/sample+may/might/likely/bias/unusual/necessarily",
     "retry": "How did the students enter the study?",
     "hint": "从报名方式和可能的偏差回答。"
    },
    {
     "prompt": "Then what can you claim with confidence?",
     "cn": "那你有把握说的是哪一部分？",
     "answer": "We can describe the pattern within this group.",
     "rule": "group/sample/participants/volunteers+within/in/among/these/only/limited",
     "retry": "Which group is your statement actually about?",
     "hint": "把结论范围限定在这批参与者。"
    },
    {
     "prompt": "How would you test the broader claim?",
     "cn": "怎么检验更广泛的结论？",
     "answer": "I'd draw a random sample across departments.",
     "rule": "random/representative/stratified/broader+sample/sampling/students/departments",
     "retry": "What sort of sample would you need next?",
     "hint": "交代样本如何覆盖更多人。"
    }
   ],
   "clue": "The students volunteered. Limit the claim and propose a better sample."
  }
 ]
},
{
 "id": "library",
 "title": "图书馆",
 "speaker": "企鹅",
 "voice": "bm_george",
 "intro": "窗边的小木梯挪了位置。一册书还摊在长桌上。",
 "desc": "系酒红色领结的企鹅站在木梯上，鳍下夹着一本书。",
 "tasks": [
  {
   "level": "A1",
   "title": "找那本绿皮书",
   "goal": "你找一本绿色封面的诗集，想借回去两周。",
   "end": "Two weeks. The due date is on the slip.",
   "object": "一张借阅单",
   "turns": [
    {
     "prompt": "A book of poems or a book about plants?",
     "cn": "诗集还是植物书？",
     "answer": "Poems, please.",
     "rule": "poem/poetry/poems",
     "retry": "What kind of book are you looking for?",
     "hint": "诗，可以说 poems 或 poetry。",
     "quick": [
      "Poems."
     ]
    },
    {
     "prompt": "Do you remember the colour of the cover?",
     "cn": "还记得封面是什么颜色吗？",
     "answer": "It's green.",
     "rule": "green",
     "retry": "Was it green or grey?",
     "hint": "绿色 green，灰色 grey。",
     "quick": [
      "Green."
     ]
    },
    {
     "prompt": "A week or a fortnight?",
     "cn": "借一周还是两周？",
     "answer": "Two weeks, please.",
     "rule": "two/2/fortnight/fourteen/14",
     "retry": "A fortnight means two weeks. How long would you like it for?",
     "hint": "fortnight 就是两周。",
     "quick": [
      "Two weeks."
     ]
    }
   ],
   "clue": "I'm looking for a green book of poems. I'd like to borrow it for two weeks."
  },
  {
   "level": "B1",
   "title": "能续借吗",
   "goal": "周五到期的书还没读完，已被预约。问有没有电子版，再把书放进还书箱。",
   "end": "I'll send you the link. Use the box beside the gate.",
   "object": "电子书链接",
   "turns": [
    {
     "prompt": "Your book is due on Friday.",
     "cn": "这本书周五到期。",
     "answer": "Could I renew it for a week?",
     "rule": "renew/extend/longer/another week",
     "retry": "Do you want to keep it a bit longer?",
     "hint": "续借可以说 renew。"
    },
    {
     "prompt": "There's a hold on it, I'm afraid.",
     "cn": "抱歉，已经有人预约了。",
     "answer": "Is there an electronic copy?",
     "rule": "electronic/digital/ebook/e book/online",
     "retry": "Would a different format help?",
     "hint": "问电子版。hold 在这里是预约。"
    },
    {
     "prompt": "You can read it online, but the print copy is still due.",
     "cn": "可以在线读，纸质书还是得按时还。",
     "answer": "Can I use the return box after closing?",
     "rule": "box/drop/slot+return/after/book/closing/closed",
     "retry": "Where would you like to leave the book?",
     "hint": "问闭馆后能否用还书箱。"
    }
   ],
   "clue": "Ask about renewal, a digital copy and the return box."
  },
  {
   "level": "C1",
   "title": "读书会的最后一页",
   "goal": "叙述者说没回过家，末页却说得出新门牌号。提出解释，并给另一种读法留余地。",
   "end": "Let's put both readings to the group.",
   "object": "末页旁的一行批注",
   "turns": [
    {
     "prompt": "Why don't you take the narrator at her word?",
     "cn": "为什么你不完全相信叙述者的话？",
     "answer": "She knows the new house number despite claiming she never went back.",
     "rule": "number/address+knows/knew/mentions/names/remembers",
     "retry": "Which detail in the final paragraph troubles you?",
     "hint": "指出她知道新门牌号这个细节。"
    },
    {
     "prompt": "Could somebody have written to her?",
     "cn": "有没有可能别人给她写过信？",
     "answer": "Possibly. A letter would account for the number.",
     "rule": "letter/mail/written/message+could/might/would/possibly/perhaps/possible",
     "retry": "Is there another route by which she might have learnt it?",
     "hint": "接受一种可能性，但别当成事实。"
    },
    {
     "prompt": "So how would you phrase that in your notes?",
     "cn": "那你在笔记里会怎么说？",
     "answer": "The ending invites doubt without proving that she lied.",
     "rule": "doubt/question/questions/uncertain/ambiguous/suspicion+prove/proving/proof/establish/certain/conclusive",
     "retry": "Can you distinguish suspicion from proof?",
     "hint": "把“引起怀疑”和“证明她撒谎”分开说。"
    }
   ],
   "clue": "She knows the new house number. Consider the possibility of a letter. Doubt is not proof."
  }
 ]
},
{
 "id": "studio",
 "title": "工作室",
 "speaker": "长毛德牧",
 "voice": "am_michael",
 "intro": "桌上有模型，屏幕上也有一份。对方刚说想让它轻一点。",
 "desc": "长毛德牧回头看你，工作台上有一只陶壶，旁边是屏幕里的模型。",
 "tasks": [
  {
   "level": "A1",
   "title": "看着我做",
   "goal": "同伴刚打开工程。请他先选中茶壶，向左转，再保存。",
   "end": "Saved. Now we can compare the two views.",
   "object": "另一个观察角度",
   "turns": [
    {
     "prompt": "The cube or the teapot?",
     "cn": "方块还是茶壶？",
     "answer": "Select the teapot.",
     "rule": "teapot/tea pot/pot",
     "retry": "Which object should I select?",
     "hint": "teapot 是茶壶。",
     "quick": [
      "The teapot."
     ]
    },
    {
     "prompt": "Which way should I turn it?",
     "cn": "要往哪边转？",
     "answer": "Turn it to the left.",
     "rule": "left",
     "retry": "Left or right?",
     "hint": "往左用 to the left。",
     "quick": [
      "Left."
     ]
    },
    {
     "prompt": "Should I close it now?",
     "cn": "现在可以关了吗？",
     "answer": "Save it first, please.",
     "rule": "save",
     "retry": "What should I do before closing the file?",
     "hint": "先保存。",
     "quick": [
      "Save it first."
     ]
    }
   ],
   "clue": "It's the teapot. Turn it to the left and save the file."
  },
  {
   "level": "B1",
   "title": "轻一点，指什么？",
   "goal": "你收到了“轻一点”的反馈。先问清楚，再决定是调颜色、减文件还是换材料。",
   "end": "Let's compare the revised version with the original.",
   "object": "本轮修改单",
   "turns": [
    {
     "prompt": "Can you make it lighter?",
     "cn": "能把它弄得轻一点吗？",
     "answer": "Do you mean the colour or the file size?",
     "rule": "@lighter",
     "retry": "What do you think I mean by lighter?",
     "hint": "有三种可能，colour、file size 或 weight。先问对方。",
     "quick": [
      "Do you mean the colour?",
      "Do you mean the file size?",
      "Do you mean the weight?"
     ]
    },
    {
     "prompt": "It's the file. Can we cut the download time?",
     "cn": "我说的是文件。能缩短下载时间吗？",
     "answer": "We could compress the textures.",
     "rule": "compress/reduce/resize/smaller/lower+textures/texture/images/maps/resolution",
     "retry": "What's taking up most of the space?",
     "hint": "纹理很占空间，可以先压缩。"
    },
    {
     "prompt": "How will we know if it worked?",
     "cn": "怎么知道调整有没有用？",
     "answer": "I'll compare the file sizes and check the image quality.",
     "rule": "size/sizes/download/time+quality/picture/image/detail/appearance",
     "retry": "We need a number and a visual check. Which two things will you compare?",
     "hint": "既比较文件大小，也检查画质。"
    }
   ],
   "clue": "Find out what lighter means. Pick a practical change and a way to check it."
  },
  {
   "level": "B2",
   "title": "只听一次教程",
   "goal": "听同伴口述一遍操作。保留原件，加一个单独的遮罩，最后交代检查方法。",
   "end": "I'll follow your version and leave the original alone.",
   "object": "三步操作说明",
   "turns": [
    {
     "prompt": "Duplicate the layer before you touch the contrast. What comes first?",
     "cn": "调对比度之前先复制图层。第一步是什么？",
     "answer": "Make a copy of the layer.",
     "rule": "copy/duplicate+layer/original",
     "retry": "How do you keep the original intact?",
     "hint": "先做副本，不要先改对比度。"
    },
    {
     "prompt": "Mask the background, not the subject. What are you isolating?",
     "cn": "给背景做遮罩，别动主体。你要单独处理哪部分？",
     "answer": "Only the background.",
     "rule": "background/backdrop",
     "retry": "Are you changing the subject or the area behind it?",
     "hint": "回答被选中的范围。"
    },
    {
     "prompt": "Once you've increased the contrast, how would you check the edges?",
     "cn": "加强对比后，你会怎样检查边缘？",
     "answer": "I'd zoom in and toggle the layer on and off.",
     "rule": "zoom/magnify/close+toggle/switch/compare/off/hide",
     "retry": "How could you get a closer look and compare before and after?",
     "hint": "放大，再开关图层比较。"
    }
   ],
   "clue": "Copy the layer, mask only the background, then zoom in and compare."
  },
  {
   "level": "C1",
   "title": "意见很难同时满足",
   "goal": "美术想保住反光，移动端预算吃紧。明确共同目标、提小范围测试，并约定回退。",
   "end": "I'll keep the old preset until we have the results.",
   "object": "一次受控的对比测试",
   "turns": [
    {
     "prompt": "Art wants the reflections. Engineering wants them gone. Where do we start?",
     "cn": "美术要留反光，工程想删。我们从哪儿开始？",
     "answer": "We need to preserve the look within the frame budget.",
     "rule": "look/reflection/reflections/visual/quality+budget/performance/frame/timing",
     "retry": "Can you name a goal that both sides share?",
     "hint": "用 within 把效果和开销放在一句里。"
    },
    {
     "prompt": "We can't test the whole game today.",
     "cn": "今天没法测整个游戏。",
     "answer": "Let's compare both versions in one demanding scene.",
     "rule": "one/single/representative/same+scene/shot/level+test/compare/run/try",
     "retry": "What small comparison could we actually finish?",
     "hint": "挑一个场景，其他条件保持不变。"
    },
    {
     "prompt": "Suppose that version still misses the target.",
     "cn": "要是这个版本还是不达标呢？",
     "answer": "If it misses the target, we'll revert to the previous preset.",
     "rule": "revert/restore/back/return/keep+previous/old/original/earlier/current",
     "retry": "What's our fallback if the test fails?",
     "hint": "说清回退到哪个版本。"
    }
   ],
   "clue": "Keep the reflections within budget. Try one scene. Be prepared to go back."
  }
 ]
},
{
 "id": "community",
 "title": "社区服务处",
 "speaker": "小海豹",
 "voice": "bf_emma",
 "intro": "办事窗口夹着一张预约表，桌上是红色印章。",
 "desc": "小海豹从社区窗口举起一只鳍，表格压在印章旁。",
 "tasks": [
  {
   "level": "A1",
   "title": "改预约",
   "goal": "约周二上午来办卡。先确认办卡的事，再请对方发邮件。",
   "end": "Tuesday morning is yours. Check your email later today.",
   "object": "预约邮件",
   "turns": [
    {
     "prompt": "Is this for a new card?",
     "cn": "要办新卡吗？",
     "answer": "Yes, a new card.",
     "rule": "yes/new/card",
     "retry": "Would you like a card?",
     "hint": "简单确认。",
     "quick": [
      "Yes, please."
     ]
    },
    {
     "prompt": "Tuesday morning or Thursday afternoon?",
     "cn": "周二上午还是周四下午？",
     "answer": "Tuesday morning, please.",
     "rule": "tuesday/tue/morning",
     "retry": "Which appointment suits you?",
     "hint": "Tuesday 和 Thursday 不一样。",
     "quick": [
      "Tuesday morning."
     ]
    },
    {
     "prompt": "Shall I call you or send an email?",
     "cn": "打电话给你还是发邮件？",
     "answer": "Email is fine, thanks.",
     "rule": "email/e mail/mail",
     "retry": "Would you prefer a call or an email?",
     "hint": "请对方发邮件。",
     "quick": [
      "An email."
     ]
    }
   ],
   "clue": "It's a new card. Tuesday morning works. Please send an email."
  },
  {
   "level": "B1",
   "title": "街灯又灭了",
   "goal": "桥边三盏路灯坏了两盏，从周一开始。给社区留下可定位的报告。",
   "end": "I've marked the two lights by the bridge for inspection.",
   "object": "报修编号",
   "turns": [
    {
     "prompt": "Where exactly is the problem?",
     "cn": "具体哪里出了问题？",
     "answer": "It's by the bridge.",
     "rule": "bridge",
     "retry": "Is there a landmark nearby?",
     "hint": "说一个容易认的地标。"
    },
    {
     "prompt": "All three lights are out?",
     "cn": "三盏全灭了吗？",
     "answer": "No, two of the three are out.",
     "rule": "two/2+out/broken/off/working/lights/three/3",
     "retry": "How many aren't working?",
     "hint": "总数和坏掉的数量分开。"
    },
    {
     "prompt": "How long have they been like that?",
     "cn": "这样有多久了？",
     "answer": "Since Monday.",
     "rule": "monday/mon",
     "retry": "Do you remember which day it started?",
     "hint": "起点前面用 since。"
    }
   ],
   "clue": "Two of the three lights by the bridge have been out since Monday."
  },
  {
   "level": "C1",
   "title": "电话和邮件对不上",
   "goal": "电话说免费，邮件却列出押金。澄清押金性质、退款条件并索取书面说明。",
   "end": "I'll send the refund terms before you decide.",
   "object": "场地预订条款",
   "turns": [
    {
     "prompt": "It's a free booking. Was there a problem with the email?",
     "cn": "预订免费。邮件里有什么问题吗？",
     "answer": "The email mentions a deposit. Is that refundable?",
     "rule": "deposit/charge/fee+refund/refundable/returned/back",
     "retry": "Which payment do you want me to explain?",
     "hint": "问押金能不能退，refundable。"
    },
    {
     "prompt": "We normally return it after the event.",
     "cn": "我们通常在活动后退还。",
     "answer": "Under what circumstances could it be withheld?",
     "rule": "when/what/which/if+withheld/keep/lose/deduct/refuse/forfeit/not returned",
     "retry": "What would you like to know about exceptions?",
     "hint": "追问哪些情况会扣下这笔钱。"
    },
    {
     "prompt": "Only if there is damage to the room.",
     "cn": "只有场地受损才会扣。",
     "answer": "Could you put those terms in writing before I book?",
     "rule": "writing/written/email+before/first/prior",
     "retry": "How should we confirm that before you commit?",
     "hint": "在预订前要一份书面确认。"
    }
   ],
   "clue": "The email asks for a deposit. Check the refund terms and get them in writing."
  }
 ]
},
{
 "id": "gallery",
 "title": "展厅",
 "speaker": "浅色三花猫",
 "voice": "af_heart",
 "intro": "展览还没开门。长椅旁边卷着一张旧海报。",
 "desc": "灰杏色长毛三花猫坐在木长椅边回头，墙上挂着旧照片。",
 "tasks": [
  {
   "level": "Pre-A1",
   "title": "蓝色箭头",
   "goal": "循着蓝色箭头从左边进展厅。闪光灯要关掉。",
   "end": "Enjoy the show. The photographs start on your left.",
   "object": "入场票",
   "turns": [
    {
     "prompt": "Do you see the blue arrow or the red one?",
     "cn": "看见蓝色箭头还是红色的？",
     "answer": "The blue one.",
     "rule": "blue",
     "retry": "Which colour is your arrow?",
     "hint": "蓝色 blue。",
     "quick": [
      "Blue."
     ]
    },
    {
     "prompt": "Which way does it point?",
     "cn": "箭头朝哪边？",
     "answer": "To the left.",
     "rule": "left",
     "retry": "Left or right?",
     "hint": "左边 left。",
     "quick": [
      "Left."
     ]
    },
    {
     "prompt": "Photos are fine, but no flash. Is the flash on or off?",
     "cn": "可以拍照，但别用闪光灯。闪光灯开着还是关着？",
     "answer": "It's off.",
     "rule": "off/no flash/disabled",
     "retry": "Can you turn the flash off?",
     "hint": "关掉用 off。",
     "quick": [
      "Off."
     ]
    }
   ],
   "clue": "Follow the blue arrow to the left. Switch off the flash."
  },
  {
   "level": "B2",
   "title": "想换掉最后一个镜头",
   "goal": "观众觉得结尾突兀。先问是哪一处，再解释原意，提出一个幅度小的改法。",
   "end": "Let's try that cut at tomorrow's screening.",
   "object": "试映修改意见",
   "turns": [
    {
     "prompt": "The end felt rather abrupt.",
     "cn": "结尾感觉有点突然。",
     "answer": "Do you mean the last cut or the sound?",
     "rule": "which/mean/what/where+cut/shot/sound/part/moment",
     "retry": "What would you like me to be more specific about?",
     "hint": "用具体的可能性来追问。"
    },
    {
     "prompt": "The cut to black. I thought the projector had stopped.",
     "cn": "切成黑屏那一下。我以为放映机停了。",
     "answer": "We wanted the sudden silence to feel unsettling.",
     "rule": "wanted/meant/intended/trying+silence/uneasy/unsettling/shock/surprise/disrupt",
     "retry": "What effect were you aiming for?",
     "hint": "说你原本希望观众有什么感受。"
    },
    {
     "prompt": "Could you soften it a little?",
     "cn": "可以让过渡缓一点吗？",
     "answer": "We could hold the final shot a second longer.",
     "rule": "hold/extend/longer/slow/fade+shot/frame/second/end/black",
     "retry": "What small change would you try first?",
     "hint": "多留一秒，或者渐隐。"
    }
   ],
   "clue": "Find the problem with the ending. Explain the intention, then offer a small change."
  },
  {
   "level": "C2",
   "title": "字幕里的双关",
   "goal": "片中看门人说“I used to be a banker, but I lost interest.” 你的字幕装不下两层意思。",
   "end": "Let's screen both versions and listen for the laugh.",
   "object": "字幕试映稿",
   "turns": [
    {
     "prompt": "What makes the original line work?",
     "cn": "原句的笑点在哪儿？",
     "answer": "Interest can refer to enthusiasm or to money earned on savings.",
     "rule": "interest+enthusiasm/curiosity/motivation/feeling+money/savings/bank/financial/finance",
     "retry": "Which two meanings collide in that word?",
     "hint": "interest 既能表示兴趣，也能指利息。"
    },
    {
     "prompt": "There's no room for a footnote. What takes priority?",
     "cn": "没有地方写注释。你优先保什么？",
     "answer": "I'd preserve the timing of the joke, even at the cost of literal accuracy.",
     "rule": "timing/joke/laugh/pun/humour/humor+literal/wording/accuracy/meaning/words",
     "retry": "What would you keep, and what would you sacrifice?",
     "hint": "把保留的效果和牺牲的部分明说。"
    },
    {
     "prompt": "How would you find out whether that choice lands?",
     "cn": "怎么知道这样处理有没有效果？",
     "answer": "Screen both versions for separate groups and compare their reactions.",
     "rule": "version/versions/groups/audience+compare/test/observe/measure/watch+reactions/laughter/laugh/response/responses",
     "retry": "What could an audience tell us that a dictionary cannot?",
     "hint": "交代试映对象和观察指标。"
    }
   ],
   "clue": "A banker has lost interest. Keep the joke short. Test your translation with an audience."
  }
 ]
},
{
 "id": "radio",
 "title": "本地电台",
 "speaker": "伯恩山犬",
 "voice": "bm_lewis",
 "intro": "播音间亮着一盏小灯，编辑的桌上压着更正稿。",
 "desc": "蓝方巾伯恩山犬靠近银色话筒，桌上摊着编辑的手稿。",
 "tasks": [
  {
   "level": "A2",
   "title": "约一次采访",
   "goal": "约周三十一点，到电台当面采访。录之前先征得同意。",
   "end": "Wednesday at eleven. I'll meet you in the studio.",
   "object": "采访日程",
   "turns": [
    {
     "prompt": "Would Wednesday at eleven suit you?",
     "cn": "周三十一点方便吗？",
     "answer": "Yes, Wednesday at eleven works.",
     "rule": "yes/works/fine/sure/wednesday",
     "retry": "Can you come on Wednesday morning?",
     "hint": "先确认时间。"
    },
    {
     "prompt": "On the phone or here in the studio?",
     "cn": "电话采访还是来录音室？",
     "answer": "In the studio, please.",
     "rule": "studio/here/in person/there/face to face",
     "retry": "Where would you like us to meet?",
     "hint": "in person 表示当面。"
    },
    {
     "prompt": "Do you need anything else before we start?",
     "cn": "开始之前还需要什么吗？",
     "answer": "May I record the interview?",
     "rule": "record/recording+tape/can/may/could/mind/okay/ok/permission",
     "retry": "What would you like my permission to do?",
     "hint": "征求录音许可，May I…"
    }
   ],
   "clue": "Wednesday at eleven in the studio. Ask before recording."
  },
  {
   "level": "B2",
   "title": "新闻里的两个数字",
   "goal": "热线收到的来电翻倍，来电者只增加了两成。写一条不误导的新闻。",
   "end": "We'll use that distinction in the bulletin.",
   "object": "短新闻口播",
   "turns": [
    {
     "prompt": "The number of calls doubled. Can we say twice as many people called?",
     "cn": "来电次数翻倍。能说打电话的人数也翻倍了吗？",
     "answer": "No. One person can call more than once.",
     "rule": "person/people/caller/callers+again/repeatedly/once/several/multiple/twice/repeat",
     "retry": "Could the same person call us twice?",
     "hint": "区分通话次数和人数。"
    },
    {
     "prompt": "The number of callers rose by twenty per cent.",
     "cn": "来电人数增长了百分之二十。",
     "answer": "So callers were up by twenty per cent.",
     "rule": "callers/people/individuals+twenty/20",
     "retry": "Which figure belongs to the callers?",
     "hint": "把人数和对应增幅放在一句。"
    },
    {
     "prompt": "What should the opening line say?",
     "cn": "导语该怎么写？",
     "answer": "Calls doubled, while the number of callers rose by twenty per cent.",
     "rule": "calls+doubled/twice/100+callers/people+twenty/20",
     "retry": "Can you contrast both figures in one line?",
     "hint": "用 while 并列两个数字。"
    }
   ],
   "clue": "Calls doubled, but callers increased by only twenty per cent."
  },
  {
   "level": "C2",
   "title": "改口之后怎样报道",
   "goal": "受访者把“决定关闭”改口为“评估中”，会议记录没有同步。处理时间、出处与更正。",
   "end": "I'll add a dated note and preserve the earlier bulletin.",
   "object": "一条带日期的更正",
   "turns": [
    {
     "prompt": "Our guest now says the closure is under review. The minutes say it was approved.",
     "cn": "受访者现在说关闭还在评估，会议记录却说已批准。",
     "answer": "The minutes record approval, but the guest now describes a review.",
     "rule": "minutes/record+guest/interviewee/spokesperson+review/reviewed",
     "retry": "Can you give each account a source?",
     "hint": "把会议记录和受访者分别放回各自的说法前。"
    },
    {
     "prompt": "Should we quietly replace yesterday's bulletin?",
     "cn": "悄悄替换昨天的简报好吗？",
     "answer": "We should flag the change and keep the previous bulletin accessible.",
     "rule": "flag/note/mark/correction/explain+keep/preserve/archive/retain",
     "retry": "What should listeners be able to see about the update?",
     "hint": "写明有变动，同时保留旧版。"
    },
    {
     "prompt": "What would settle the question for tomorrow's programme?",
     "cn": "什么材料能让明天的节目确认这件事？",
     "answer": "A dated decision from the committee would establish its current position.",
     "rule": "dated/current/latest/new+decision/statement/confirmation/minutes+committee/board/council",
     "retry": "Who can give us an up-to-date record of the decision?",
     "hint": "向作决定的一方要一份带日期的记录。"
    }
   ],
   "clue": "The minutes and the guest disagree. Preserve the original and ask for a dated decision."
  }
 ]
}
);
const REACTIONS={
 "stop": [
  "All right. No more chilli.",
  "好，两勺就停。"
 ],
 "more": [
  "Just a little, then.",
  "那就再来一点。"
 ],
 "mild": [
  "Already too hot? I'll add some broth.",
  "已经辣了？我给你加点汤。"
 ],
 "file": [
  "That's right, the file size. Can we cut the download time?",
  "对，文件大小。能缩短下载时间吗？"
 ],
 "shade": [
  "Yes, the colour. How could we brighten only the pot?",
  "对，颜色。怎样只提亮茶壶？"
 ],
 "weight": [
  "I mean the weight of the real pot. Can we make it easier to lift?",
  "我是说真茶壶的重量。能让它轻一点吗？"
 ],
 "look": [
  "How will you make sure the background stays the same?",
  "怎么确定背景没变？"
 ],
 "weigh": [
  "How would you check the result and make sure it still holds enough tea?",
  "怎么验证效果，同时确定还能装下足够多的茶？"
 ],
 "wrong": [
  "That boat belongs to someone else. Which one is yours?",
  "船那张是另一位同学的。你要哪张？"
 ],
 "repeat": [
  "Of course.",
  "当然。"
 ],
 "one": [
  "One copy, then.",
  "好，洗一张。"
 ],
 "two": [
  "Two copies, then.",
  "好，洗两张。"
 ],
 "again": [
  "Could you say that again?",
  "能再说一遍吗？"
 ],
 "slow": [
  "A little slower, please.",
  "请稍微说慢点。"
 ],
 "clue": [
  "What do I need to know?",
  "我需要知道什么？"
 ],
 "info": [
  "Can you check the note for me?",
  "能帮我查一下便条吗？"
 ]
}, DIFFERENT={
 "shade": [
  [
   "I'd select the pot and raise its brightness.",
   "mask/select/isolate/selection+pot/teapot/object+brightness/lighten/brighter/brighten/lightness/exposure",
   "Which part will you select, and what will you change?",
   "先选中茶壶，再调亮度。"
  ],
  [
   "I'll compare the background before and after.",
   "compare/check/toggle+background/backdrop",
   "How can you compare the background in both versions?",
   "比较前后的背景。"
  ]
 ],
 "weight": [
  [
   "We could use a lighter material.",
   "lighter/thinner/lightweight/reduce+material/wall/walls/clay/metal/plastic/thickness",
   "Could we change the material or the walls?",
   "换材料，或者让壶壁更薄。"
  ],
  [
   "I'd weigh it and measure its capacity.",
   "weight/weigh/scale+capacity/volume/water/holds/tea",
   "What two measurements should we compare?",
   "比较重量和容量。"
  ]
 ]
};
