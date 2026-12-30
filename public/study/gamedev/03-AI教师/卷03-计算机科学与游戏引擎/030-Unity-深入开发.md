# 030　Unity 深入开发

卷 03　计算机科学与游戏引擎　/　AI 教师用书

## 本次带教约定

你在辅导一位以交互设计为专业、想做渲染技术美术的学习者。按他的当前问题调整深度。一次只讲能立即观察或操作的一步。先问下面这个问题，等他预测或给出作品，再决定补哪一层。不要直接发整份答案。

> 玩家走近两盏灯，只按下左侧按钮。怎样让左边拉杆、灯光和界面一起变化，右边安静地保持原样？

先修可回查 024 面向对象编程　·　029 游戏引擎架构。如果学生卡住，先用本页的实例解释卡住的词，再返回同一输入。第一轮可用 10 分钟看图、20 分钟推理、30 分钟动手；有第二小时再安排变式和闭卷重做。工程题允许跨天，依证据推进。

**本章交件**　Unity 中可复制的双灯交互预制件，带运动、接触检测、按钮、灯光、动画与复用测试。。

## 课堂实验的输入

从第 0 步走到第 6 步。让玩家带两只碰撞体，重点停在第 4 步。先看资格，再看点亮的结果是否应该随离开而消失。

- 事件步　0 至 6，步长 1，初值 4
- 碰撞体数量　1 至 2只，步长 1，初值 2只
- 是否在第 3 步按下　0 至 1，步长 1，初值 1

看不到本地图时，请学生给一张导出的图和控件数值，或用讲义里的具体输入在纸上推演。区分推演、本人观察、学员实测。

## 教师备课与深入讨论

### 先审交互定义，再审组件

把触发区想成集合 V。以有效碰撞体为元素的 V 能解决复合身体的先后进出。若任务改成“双人同时在场”，集合元素应进一步归属于玩家标识，不能直接用 V.Count。做反例，甲有两只脚，乙还在外面，V.Count 为 2，但只有一位玩家。可以维护从主体到接触集合的字典，删掉集合为空的主体，按符合条件的不同主体数判定。需要绑定操作者时还须校验发出动作的人就在这组人中。

Unity 的触发事件和 UI 回调处于不同时间。身体刚离开而物理尚未更新时，本例的联系人集合可能仍旧有效。实训要让学生给出容忍窗口。灯光预览可以容忍很短的过渡，稀有物品交易应在提交点再做空间、身份与资源校验。别把按钮灰态作为唯一权限依据。对必须在同帧反映的移动，明确何时同步 Transform 与物理世界，避免每次刷新都任意做昂贵同步。

### 把动画问题拆成逻辑、时间和几何

若学生说双击以后画面抖，让他把每次请求、lit 结果、Animator 参数、当前状态和归一化进度分开记录。出现两条请求且最终状态正确，问题可能只在过渡没有立即打断。一次按下就翻转两次，要先消除重复绑定。逻辑状态正确但几何转错轴，用不带动画的空物体手动转角，能排除大量状态机干扰。要求录一段不看颜色也能判断操作是否成功的证据，候选包括拉杆形态、明确的状态文字和声音反馈，并检查禁用态是否掩盖结果。可进一步让学生为手柄安排有意义的焦点迁移。按钮被禁用时若焦点丢失，必须提供返回路径。

## 按学生表现追问

### 1　人物在盒内，只有第一次能用

**下一句**　重新启用灯时身体有没有离开过？

**判断依据**　只记录 Enter 可能丢掉已经在内的对象。用 Stay 补回当前集合或启用时主动查询，确认不会重复提交。

### 2　复制 B 后两个按钮相互争夺灰态

**下一句**　两份组件的 Button 和 Image 分别指向哪里？

**判断依据**　分别点选引用高亮目标。为场景实例重接外部 UI，保持配方与内部引用合理复用。

### 3　拉杆能动，灯光不可见

**下一句**　改变 Inspector 中 Light 的开关会影响地面吗？

**判断依据**　先用独立受光平面和显著强度验证灯光通路，再回到脚本检查输出。

## 迁移题与批改依据

### 第 1 题

玩家有根胶囊和两个脚部碰撞体，第二位玩家有一个。如何避免三次进入被算成三人？

**参考解**　按有效刚体或稳定玩家编号归组，组内对碰撞体去重。一个玩家三处同时进入只增加一个主体，最后一处离开才减去该人。

**如何判定**　要覆盖交错进出、停用和重复 Stay，分别报告触点数和人数。

### 第 2 题

策划改成离开三秒自动熄灯，第二秒回来要取消。如何在不修改共用配方的情况下实现？

**参考解**　由每盏灯记可空截止时刻，在最后访客离开且 lit 为真时设置。新访客进入取消，期限到再复核无访客并显式赋 false 后刷新。多次 Stay 不重置有效期限。

**如何判定**　写出离开 2 秒返回与离开 4 秒的时间线，说明暂停、对象禁用和再次启用的约定。

## 留给下一次的记录

只填有证据的项。若仅粘贴参考实现，标为“能跟做”。换输入前可以预测、换输入后能解释误差，才标为“能迁移”。记录章号 030、输入与版本、提交物位置、原先判断、哪一步出错、学生独立修正的证据、仍需验证的内容。下次从第一个未经证实的能力开始。

---

## 随附的完整学生讲义

**本章问题**　玩家走近两盏灯，只按下左侧按钮。怎样让左边拉杆、灯光和界面一起变化，右边安静地保持原样？

**交付**　Unity 中可复制的双灯交互预制件，带运动、接触检测、按钮、灯光、动画与复用测试。。

**先修**　024 面向对象编程　·　029 游戏引擎架构

**检索词**　GameObject、Component、Prefab、ScriptableObject、物理、输入、动画、UI

## 1　把“点一下亮灯”拆成能独立失败的几件事

场景里有两盏相同的铜灯。人物在远处看得到灯，但不能操作。走近后，按钮从灰色变成可按。点一下，灯变暖，面板色块点亮，拉杆转下。离开之后灯仍然亮着。下一次再靠近，可以关灯。

从交互稿上抽出两个简单问题。**现在能按吗？灯现在亮吗？** 站在远处，前一问的答案为否，后一问仍可能为是。用一个布尔值同时控制按钮和灯，就会在离开时把刚点亮的灯关掉。到这里才需要把系统分成接触集合和点亮状态。前者产生操作资格，后者决定灯光、动画和状态色。

先在纸上写四个格子。远且灭、近且灭、近且亮、远且亮。走近改变第一项，按下只在近处改变第二项。屏幕里有两个反馈，按钮变灰表示暂时不可操作，按钮旁的色块表示当前结果。把色块放在按钮外，避免按钮的禁用色把点亮信息一起冲淡。

## 2　搭一个能精确重复的走近动作

用 Unity 2022.3 的空白 3D 场景，建 Plane 地面，主相机放在 (0,5,−9)，朝码头中央稍向下看。给地面留可被光照亮的普通受光材质，压低环境中其他主光的强度。这里坐标写成 (x,y,z)，y 为高度。建立三个根物体。

- 直立的 Capsule 叫 Visitor，位置 (−4,1,0)。保留胶囊碰撞体，加 Rigidbody，勾选 Is Kinematic，关闭 Use Gravity。在这个根物体把 Tag 设为 Player。
- 空物体 Far 放在 (−4,1,0)，Near 放在 (0,1,0)。两者独立于玩家。若把目的地设为玩家子物体，它就会跟着玩家跑。
- 在 Canvas 下建一个 uGUI Button，文字写“走近 / 离开”。创建 UI 时检查 EventSystem 存在，输入模块与工程选用的输入后端一致。先用鼠标点击按钮完成通路，键盘或手柄可通过导航选中再提交。

将 [PierWalker.cs](../../05-资源/Unity/030/PierWalker.cs) 挂在 Visitor 上，拖入 Near 与 Far。给移动按钮的 On Click 列表添加 Visitor，选 PierWalker.ChangeDestination。运行后点两次，先看人在两端间移动。没有这一步，很容易把输入失效误判成灯具问题。

~~~csharp
using UnityEngine;

[RequireComponent(typeof(Rigidbody))]
public sealed class PierWalker : MonoBehaviour
{
    [SerializeField] Transform near = null;
    [SerializeField] Transform far = null;
    [SerializeField, Min(0.1f)] float speed = 3;
    Rigidbody body;
    bool approaching;

    void Awake()
    {
        body = GetComponent<Rigidbody>();
        if (near && far && body.isKinematic) return;
        Debug.LogError("Assign both markers and enable Is Kinematic", this);
        enabled = false;
    }
    public void ChangeDestination() => approaching = !approaching;

    void FixedUpdate()
    {
        Vector3 target = (approaching ? near : far).position;
        body.MovePosition(Vector3.MoveTowards(body.position, target,
                                               speed * Time.fixedDeltaTime));
    }
}
~~~

按一次只改变目的地，物理步负责向目标移动。每秒 3 个世界单位，步长 0.02 秒时走 0.06。四个单位约需 67 步，最后一步由 MoveTowards 收短。这样我们获得了一个可反复进出的物理对象。真实角色还要处理贴地和阻挡，这条直线只用于检查触发区。

## 3　先做一盏能亮的灯，暂时不加动画

建空根物体 Lamp_A，位置 (0,1,0)。添加 Box Collider，勾 Is Trigger，Size 填 (3,3,3)。子物体下放一个小圆柱当灯桩，移除它自带的碰撞体以隔离本次测试。再放一个实时 Point Light，局部位置 (0,0.8,−0.5)，Range 设 5。URP 下检查当前管线允许附加点光源照到地面。

右键创建资源的菜单由下面的 CreateAssetMenu 提供。将 [LampSpec.cs](../../05-资源/Unity/030/LampSpec.cs) 加入项目，编译完在 Project 里 Create → Harbor → Lamp Spec，叫 WarmLamp。颜色选橙黄，强度从 2 起试，Initial Lit 关闭。这个 ScriptableObject 存美术配方。两个预制件实例可以指向同一份配方。

~~~csharp
using UnityEngine;

[CreateAssetMenu(menuName = "Harbor/Lamp Spec")]
public sealed class LampSpec : ScriptableObject
{
    public Color tint = new Color(1, 0.62f, 0.25f);
    [Min(0)] public float intensity = 2;
    public bool initialLit;
}
~~~

在 Canvas 下再建一个 Button，命名 A_Toggle，旁边建一块 Image 叫 A_State，避免挡住点击区。把 [LampStation.cs](../../05-资源/Unity/030/LampStation.cs) 挂在 Lamp_A，依次拖入 WarmLamp、子物体的灯、A_Toggle、A_State。Lever 暂留空。此按钮的 On Click 面板保持空白，代码会在启用时注册。移动按钮和开灯按钮故意用了两种接线法，以便你区分是谁发出调用。

~~~csharp
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

[RequireComponent(typeof(BoxCollider))]
public sealed class LampStation : MonoBehaviour
{
    [SerializeField] LampSpec spec = null;
    [SerializeField] Light beacon = null;
    [SerializeField] Animator lever = null;
    [SerializeField] Button button = null;
    [SerializeField] Image stateChip = null;
    readonly HashSet<Collider> visitors = new HashSet<Collider>();
    bool lit;

    void Awake()
    {
        if (!spec || !beacon || !button || !stateChip || !GetComponent<BoxCollider>().isTrigger)
        {
            Debug.LogError("Assign lamp fields and enable Is Trigger", this);
            enabled = false;
            return;
        }
        lit = spec.initialLit;
        beacon.color = spec.tint;
        beacon.intensity = spec.intensity;
    }

    void OnEnable()
    {
        button.onClick.AddListener(Toggle);
        Refresh();
    }

    void OnDisable()
    {
        if (button == null) return;
        button.onClick.RemoveListener(Toggle);
        visitors.Clear();
        button.interactable = false;
    }

    void OnTriggerStay(Collider other)
    {
        if (isActiveAndEnabled && other.attachedRigidbody != null &&
            other.attachedRigidbody.CompareTag("Player") && visitors.Add(other))
            Refresh();
    }

    void OnTriggerExit(Collider other)
    {
        if (visitors.Remove(other)) Refresh();
    }

    static bool Gone(Collider c) =>
        c == null || !c.enabled || !c.gameObject.activeInHierarchy ||
        c.attachedRigidbody == null || !c.attachedRigidbody.CompareTag("Player");

    void Update()
    {
        if (visitors.Count > 0 && visitors.RemoveWhere(Gone) > 0) Refresh();
    }

    public void Toggle()
    {
        visitors.RemoveWhere(Gone);
        if (!isActiveAndEnabled || visitors.Count == 0) return;
        lit = !lit;
        Refresh();
        Debug.Log($"{name} lit={lit}, contacts={visitors.Count}", this);
    }

    void Refresh()
    {
        button.interactable = visitors.Count > 0;
        beacon.enabled = lit;
        stateChip.color = lit ? spec.tint : Color.gray;
        if (lever != null) lever.SetBool("Lit", lit);
    }
}
~~~

## 4　为什么需要记录接触集合

物理系统知道，胶囊体在若干次物理更新中都和灯的触发盒相交。如果在每次 OnTriggerStay 中翻转灯，站着不动也会不断开关。这里把持续回调当作“这只碰撞体仍然在场”的证据。集合重复添加同一个元素，数量不变。只有来自有效访客的一次按钮操作才能改变 lit。

再给 Visitor 下加一个小子物体，局部位置偏前，带第二个碰撞体，不另外加刚体。父刚体的两个碰撞体会先后离开。如果只用一个 canUse，收到第一个 Exit 就置假，另一只还在盒内也不能按。集合中先有两项，去掉一项后依旧大于零，正好保留资格。

![第 030 章实验初始状态](../../04-实验/帧/030.png)

[打开可调实验](../../04-实验/030.html)　从第 0 步走到第 6 步。让玩家带两只碰撞体，重点停在第 4 步。先看资格，再看点亮的结果是否应该随离开而消失。

这里用 attachedRigidbody 找物理主体，再查主体的 Player 标签。被停用、移除的访客不一定按预期送来离开通知，因此更新和提交前清掉明显无效的引用。触发关系取决于上一次物理结果，若游戏支持瞬移后立刻购买、联网竞争、多个角色分别按自己的键，还需要在权威执行点按角色身份和当前距离重新验证。这个单机装置只要求“至少一位有效访客”。

## 5　加动画，让三种反馈读同一份决定

在 Lamp_A 下建一个空物体 Hinge 当轴心，给它加 Animator。做一根细长方块作为子物体，让方块底端贴在 Hinge 原点。先手动绕 Z 旋转 Hinge，确认拉杆绕底端转。若绕中间转，先修子物体偏移，再录动画。

给 Hinge 创建 Animator Controller。用 Animation 窗口为它录两个短剪辑，分别让局部 Z 角度保持在 25° 和 −35°。各在开头与结尾记录同值，在 Animator 窗口建 Off、On 两个状态，Off 为默认。加大小写完全一致的 Bool 参数 Lit。Off 到 On 的条件为真，反向为假。关掉两条过渡的 Has Exit Time，选固定时长试 0.12 秒。把 Hinge 的 Animator 填到组件 Lever。

点击时逻辑上的亮灭立刻确定，拉杆花短时间追到目标。试着在 0.12 秒内快速按两次，观察当前过渡是否延迟反向。若动效需要跟手，检查过渡中断规则或者由单个脚本根据目标角连续移动。动画只管视觉，避免再放一条“动画结束时翻转灯”的事件。否则跳播、打断或重复回调都可能改变结果。

## 6　做成预制件，故意让两盏灯共享一份东西

把 Lamp_A 拖入 Project 得到预制件。跟着根物体一起保存的是子物体、内部的灯和拉杆引用，以及到配方资产的引用。外面的 Canvas 属于场景。选回场景实例，确认按钮和色块指向 A 的控件，需要时重新赋值。再从 Project 拖出第二盏 Lamp_B 到 (4,1,0)，另建 B_Toggle 和 B_State，给 B 单独接好。不要让两个脚本监听同一个开灯按钮。

先让 Near 保持 x = 0。走近，A 允许操作，B 保持禁用。点亮 A。离开，A 色块仍亮。把 Near 改在 x = 4，走到 B，沿途可能经过 A 区域。等人物停稳再点 B。两盏能分别关开。若把 lit 写回共享的配方，下一盏读取它时就可能受上一盏影响。这里将初值复制到各自组件，之后任何点击都不修改资产。

## 7　从结果反推故障在哪一段

移动都不发生，检查按钮接线和 EventSystem。人能走到但按钮一直灰，看触发框、碰撞层是否允许交互、刚体标签和物理步。按一下日志两行，先查是否面板和代码同时注册。日志正确、色块改变、地面没变，确认 Light.enabled、强度、受光材质和 URP 灯光设置。只有拉杆不动，就查 Lit 参数、引用、过渡和轴心。

交付录屏从远处开始，用两个角色碰撞体展示临界位置，再做两盏灯分开控制。把手动引用列成清单供同事复建。三个脚本已用相应 Unity 程序集编译。组件接线、真实物理接触时刻、输入后端和最终光效需要在练习场景验收。

## 练到能交付

### 1　先走起来

只放两处标记和 Visitor，速度 3、固定步长 0.02，测四个单位的行走。

**检查**　约 67 个完整移动步骤能到目标。可中途改目的地，目标与人物没有父子关系。

### 2　连接一盏灯

先留空 Animator，逐项验证远、近、按下、离开四种组合，再接入 Lit。

**检查**　没有动画也能正确使用。离开时只禁用按钮，状态色仍可见。

### 3　破坏接线

加第二个子碰撞体，在运动方向前后错开。再故意同时用面板和代码接 A 的按钮。

**检查**　最后一个有效碰撞体离开才禁用。一次点击产生两次日志时能找到多余注册并修复。

### 4　独立交付

复制 B，共用 WarmLamp，分接 UI，录下 A 开、B 关、A 关、B 开。

**检查**　另一盏不会被连带修改。附位置、引用和一段判断问题来自物理还是显示的证据。

## 合上书，再做一次

1. 玩家有根胶囊和两个脚部碰撞体，第二位玩家有一个。如何避免三次进入被算成三人？
2. 策划改成离开三秒自动熄灯，第二秒回来要取消。如何在不修改共用配方的情况下实现？

## 继续核对

- [Unity 2022.3 · 预制件](https://docs.unity3d.com/cn/2022.3/Manual/Prefabs.html)
- [Unity 2022.3 · ScriptableObject](https://docs.unity3d.com/cn/2022.3/Manual/class-ScriptableObject.html)
- [Unity 2022.3 · 碰撞体概览](https://docs.unity3d.com/cn/2022.3/Manual/CollidersOverview.html)
- [Unity 2022.3 · 动画状态机](https://docs.unity3d.com/cn/2022.3/Manual/AnimationStateMachines.html)
- [Unity 2022.3 · OnTriggerStay](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/Collider.OnTriggerStay.html)
- [Unity 2022.3 · Rigidbody.MovePosition](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/Rigidbody.MovePosition.html)
- [Unity UI · Button](https://docs.unity3d.com/Packages/com.unity.ugui@1.0/manual/script-Button.html)

---

[教学正文](../../01-教学正文/卷03-计算机科学与游戏引擎/030-Unity-深入开发.md)　·　[个人速查](../../02-个人速查/卷03-计算机科学与游戏引擎/030-Unity-深入开发.md)　·　[全书目录](../../全书目录.md)
