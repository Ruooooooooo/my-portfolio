# P18　Houdini程序化城市生成

## 委托　航道不动，给赶集的人换一条路

城建组要一座能反复重排的两岸小镇。关卡希望开市时从西口直达东口，修桥时绕行。场景美术希望能替换沿街的一排房子，还要保住一间剧情店的专属招牌。制片要知道临时改一次铺面宽度，影响哪些人，多久能交下一版。

最终交一份能在 Houdini 中重新计算的数字资产、一份独立可看的模型、一道由你新增的程序规则和一次真实返修记录。用六到八个晚上，每晚 60 至 120 分钟。先做数据与几何，最后把实际软件里完成的步骤逐一记下。只有浏览器、Python 或 Blender 的时候可以先完成独立建模、测试和外观部分，HDA 构建和引擎接入保留为独立验收。

![临河街区交付样例](../../05-资源/生成/148/Preview/Bridge.png)

[项目源码与独立 OBJ](../../05-资源/生成/P18-Wharf.zip)包括完整纯 Python 规则、原生 Houdini 节点构建脚本、VEX 检查片段、另一份 JavaScript 实现和逐户报告。另有[可读入 Blender 的 112 户场景](../../05-资源/生成/148-Delta.zip)与[返修台](../../05-资源/生成/返修.html)。所有数字是自拟的游戏关卡规格。

## 第一晚　从镜头倒推规则

在[三座桥](../../05-资源/生成/三座桥.html)选西口、北桥、B1_2N1 三个视点，分别画一张只有建筑外形、河道和店招的草图。规定西口能看见什么，过桥时哪一类建筑先出现，站到门前由什么物件确认任务地点。再把地图切到修中桥，指出为何红线绕北不代表一定会走北。

保留一组固定机位。主街宽 6 米，桥头中心相距 28 米。标出地块边界、沿街朝向、前排门位、两块广场和禁止放建筑的水面。列举初版已经出现的两个问题。样例桥头的背墙连续重复，远处的任务店也容易被相同门灯混淆。至少改好其中一个，用同机位、同等曝光的图展示。

## 第二晚　用两个出口检查一次规则

解压到一个新文件夹，先看 Example/Report.json 中的 B1_2N1。再执行下面的命令，输出目录各取一个新名字。

~~~sh
python -B Export.py FirstTown
python -B Export.py WestBlock --block B1_2
python -B Export.py Wide --desired 15 --seed 10
python -B Compare.py
~~~

Export.py 需要 Python 3.9 或更新版本。Compare.py 还调用 Node，逐户核对两套规则。第一组有 112 户与一个 Site，总计 98,832 个位置、74,180 个多边形，三角化后 148,136 个三角形。选 B1_2 得到 8 户，5,716 个多边形，没有场地对象。Wide 为 56 户加场地。不要拿多边形数直接当作三角形数。

在有 Blender 的环境运行 blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P ReadBack.py -- FirstTown。核对对象名、三角形数、面面积和材质槽。把模型的前后方向、原点、米制尺度用截图标出来。书稿的 Python 和 JavaScript 实际对比了八组共 652 户。独立 OBJ 也在 Blender 5.0.1 读回。切换软件以后，软件自己的导入设置还要再查。

## 第三晚　真正封装 Houdini 节点

先在独立安装对应的命令环境中运行 hython MakeHDA.py NewOutput hda。授权对应其他扩展名时按软件许可选择 hdalc 或 hdanc，并确认目标宿主能用该类型。用没装过同名定义的新会话，输出目录不能已存在。脚本针对独立进程，别粘贴进有工作内容的场景。目标输出包括 LowerWharf 定义、Preview 场景和 Town.bgeo.sc。打开新的空场景，安装实际生成的定义，创建 Harbor Book Lower Wharf 实例，验证它离开构建工程仍能计算。

手搭一次有助于排查节点名、授权和版本差别。

1. 在空 Geometry 里放 Subnetwork SOP。在子网的参数界面建立 MakeHDA.py 中以 dw_ 开头的字段。种子 18，目标面宽 10，开放桥位 7，样式种子 31，坡度 0.46，细节 0，选区留空，覆盖色组 0。类型、字符串默认值和范围从脚本逐项核对。
2. 内部放 Python SOP。Python Code 依次粘贴 City.py、换行、HoudiniBody.py。前者只负责规则与几何，后者从父节点读参数，将每个构件写成点和多边形。接 Null 命名 OUT_DISTRICT，再接 Output 的第 0 口。看节点报错和几何表。
3. 把子网建成零输入、带版本号的数字资产。另存可写定义，检查已提升的参数能否在新实例里出现。干净重开再改宽度，不能依赖脚本所在文件夹或其他场景节点。记录宿主与插件精确版本。
4. 在输出后接 Primitive Wrangle 运行 Groups.vfl，检查 facade、site 和 review 组。再接 Point Wrangle 运行 Color.vfl。红色应该只落在目标店的屋面。临时检查颜色不参与烘焙。组件各自独立成点，若提前焊接，单看第一个相邻面就可能误染。

故障时先检查 Python SOP 是否确实在参数所属子网的下一层，再看输出端口和图元 name。脚本用一个测试三角形读本机法线方向，决定写面时是否倒序。本书编写环境只有相关服务，缺少 hython 可执行环境。脚本做了 Python 语法检查，hou、VEX、插件加载与烘焙尚需实际执行，包中没有预先生成的 HDA 二进制。

## 第四晚　加一条你自己的规则

给货栈增加临河山墙上的高窗。只允许最靠水且朝向河的那一面。先在第 147 章的地图里找出符合条件的地块。东岸货栈在 i=3 的街坊中，每排靠西的第 0 户符合，另有一整块广场要排除。默认共三街坊、每坊两排，共六面。别直接把所有货栈的局部左墙都开窗，北排与南排的横轴相反。

在 City.py 的 building 里选择 yard 且 t['k'] 等于 0。西墙对应世界 X 减少，代入 x₀+s×u，局部 u 应取 −s×S/2。先用一条颜色不同的高窗板验证朝向，再按侧柱位置拆成几扇，留出梁与墙角。资料里的 box 是实心体，若只加表面高窗，请在说明里写清。要让镜头从屋里看出去，得拆墙重做洞口。增加一个独立参数，关掉时应与原基线一致。

把规则同步到自己的 JavaScript 对照版或另写独立断言。改动只允许影响六户，给出六个地址、窗的世界朝向、变更前后三角形数、低细节选择和一张反方向检查图。改动后的版本号、检查程序里的预期数值也要随之记录，保留旧基线。

## 第五晚　模拟一次需要人决定的返修

把 Paint 设成 2，保留默认的 Paint lot ID 与 Reviewed address。再把目标面宽改成 14。旧地址不匹配，应停止套用旧覆盖。记录原来的门、现在的门和近四米的差距。在独立副本上关掉覆盖，重算一份新报告，从新的地址记录里核对街道与朝向。确认后再填写新 Reviewed address，重新指定色组。后续剧情站位是否也要移动，写给关卡同事确认。

Open bridges 是三个开关相加，北 1、中 2、南 4。设 5 后中桥多一条可见路障，多六个四边形。关卡还应把该边的通行权撤掉，给引擎设置实际碰撞和导航。视觉路障自身不会让寻路图停止使用桥。对照[街区寻路页](../../05-资源/生成/三座桥.html)复算 196 和 260 米。

## 第六晚　交接与评分

用第 150 章任选一个真实宿主，载入生成资产、改参数、重新计算、烘焙到新位置，移开原生成物再打开关卡。若只走独立模型路径，也要附上格式、材质、面朝向、近远景和门址的验证。把真正执行过的流程写进作品集，保留未经验证的部分。

- [ ] 20 分。固定镜头能指认街区方向和目标店，重复或误导的问题有前后对照。
- [ ] 25 分。数字资产可以在干净会话从定义重建，能按街坊筛选，有参数类型和异常反馈。
- [ ] 20 分。新增规则精确命中六面，其他房屋不变。覆盖失效有明确记录，能恢复旧版。
- [ ] 20 分。目标引擎能计算并烘焙，独立结果在重开场景后尺寸、材质、通行与碰撞符合预期。
- [ ] 15 分。提交旧新输入、源码差异、运行版本、性能测试和两分钟复现说明。测试至少三次，区分首次启动和后续计算。

答辩时让同伴临时换一户、关一座桥。把“变化了哪些数据”“出现了什么几何”“玩家是否还能走”分别拿证据回答。

## 继续核对

- [SideFX · 数字资产封装](https://www.sidefx.com/docs/houdini/assets/create.html)
- [SideFX · Output SOP](https://www.sidefx.com/docs/houdini/nodes/sop/output.html)
- [SideFX · Python SOP](https://www.sidefx.com/docs/houdini/nodes/sop/python.html)
- [SideFX · 可操作节点与 createDigitalAsset](https://www.sidefx.com/docs/houdini/hom/hou/OpNode.html)
- [SideFX · HDA 类型定义](https://www.sidefx.com/docs/houdini/hom/hou/HDADefinition.html)
- [SideFX · Python 几何接口](https://www.sidefx.com/docs/houdini/hom/hou/Geometry.html)
- [SideFX · 有序面和反转方法](https://www.sidefx.com/docs/houdini/hom/hou/Face.html)
- [SideFX · Python 的图元属性和法线](https://www.sidefx.com/docs/houdini/hom/hou/Prim.html)
- [SideFX · pointprims](https://www.sidefx.com/docs/houdini/vex/functions/pointprims.html)
- [SideFX · prim 读取属性](https://www.sidefx.com/docs/houdini/vex/functions/prim.html)
- [SideFX · 管理数字资产定义](https://www.sidefx.com/docs/houdini/assets/install.html)
- [SideFX · 独立脚本与 hython](https://www.sidefx.com/docs/houdini/hom/commandline.html)
- [SideFX · Unity 资产、重建与烘焙](https://www.sidefx.com/docs/houdini/unity/assets.html)
- [SideFX · Unreal 插件的操作面板](https://www.sidefx.com/docs/houdini/unreal/detailspanel.html)
