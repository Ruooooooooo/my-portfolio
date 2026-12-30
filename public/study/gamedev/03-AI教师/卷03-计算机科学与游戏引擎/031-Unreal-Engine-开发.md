# 031　Unreal Engine 开发

卷 03　计算机科学与游戏引擎　/　AI 教师用书

## 本次带教约定

你在辅导一位以交互设计为专业、想做渲染技术美术的学习者。按他的当前问题调整深度。一次只讲能立即观察或操作的一步。先问下面这个问题，等他预测或给出作品，再决定补哪一层。不要直接发整份答案。

> 把同一盏交互灯搬到 Unreal，为什么改一个材质参数，整条街的灯都跟着亮？蓝图和 C++ 各该负责什么？

先修可回查 024 面向对象编程　·　029 游戏引擎架构　·　030 Unity 深入开发。如果学生卡住，先用本页的实例解释卡住的词，再返回同一输入。第一轮可用 10 分钟看图、20 分钟推理、30 分钟动手；有第二小时再安排变式和闭卷重做。工程题允许跨天，依证据推进。

**本章交件**　一个可放入关卡的 C++ Actor 和蓝图子类、独立的运行材质实例、两盏灯的交错操作证据。。

## 课堂实验的输入

先把左灯从 4 改到 0，右灯保持 2。再模拟把同一个动态实例给两盏灯并在左边最后写一次，观察参数传到哪里。

- 左灯写入　0 至 8，步长 0.5，初值 4
- 右灯先写入　0 至 8，步长 0.5，初值 2
- 共用动态实例　0 至 1，步长 1，初值 0

看不到本地图时，请学生给一张导出的图和控件数值，或用讲义里的具体输入在纸上推演。区分推演、本人观察、学员实测。

## 教师备课与深入讨论

### 让学生自己发现共享写入

在白板画两个 Body，各连到同一个 MI，再让学生画 BeginPlay 之后的图。理想答案有两个不同的动态实例共用父级。若把同一 MID 同时交给两个 Body，再依次写 2 和 4，两个槽读取的 Glow 都会是 4。若各持有一份，第二次写入另一盏不会抹掉第一次。再问独立 MID 是否意味着把整套纹理和着色器复制一次。需区分实例参数、父资源和实际渲染路径。写入共享参数集合适合全局潮位，个体开关还要自己的数据来源。

构造默认子对象时，类的默认配置与关卡里已经完成实例化、拥有蓝图覆盖值的对象处于不同阶段。让学生追踪 BeginPlay 前的网格和槽位从哪里来。若给蓝图也写 BeginPlay 初始化事件，要留意父类调用顺序。样例在 Super::BeginPlay 之后才建立 RuntimeMat，不要在蓝图开局事件里假定它已经存在。需要立即可用可增加显式就绪事件，放在动态实例创建并成功验证之后。

### 让交互有可观察的边界

问学生用相机朝向给候选排序时，从镜头还是从角色量距离。如果从镜头算方向可以贴合准星，能否伸手够到仍应结合角色。两个判断并存。考查一个低矮障碍，角色胶囊已经接触灯的盒，灯罩却被挡住。引导学生画出从角色到交互点的检测线、忽略自身并确定允许的首个命中对象。一个完整实现还需处理目标销毁、提示中途失效和多人归属。当前代码明确是单机的最小例，不把客户端视觉事件当作联网权威。评分时要求展示一次失败分支和一次恢复，以及关卡重新打开后所有父类和材质依赖仍可解析。

## 按学生表现追问

### 1　两个灯罩每次一起亮

**下一句**　两个 Body 当前指向同一个动态对象吗，还是蓝图循环提交了两次？

**判断依据**　先看两个返回值及对象名，再查材质实例和是否使用了全局参数。

### 2　返回真但看不出变化

**下一句**　材质槽 0 现在用的是什么，Glow 在那一层是标量参数吗？

**判断依据**　关掉点光，固定曝光，用显著的 0 与 6 比对，核对大小写、参数类型和槽位。

### 3　蓝图看不到函数

**下一句**　调用目标的父类是什么，新声明进入反射构建了吗？

**判断依据**　核对 BlueprintCallable、生成头文件、模块构建结果和子类父级。处理最先出现的生成错误。

## 迁移题与批改依据

### 第 1 题

根组件等比缩放 1.5，盒子的未缩放半宽为 180 厘米，世界全宽多大？想得到 300 厘米全宽该填多少？

**参考解**　原全宽 2×180×1.5=540 厘米。目标半宽参数为 300÷3=100 厘米。

**如何判定**　能在编辑器显示实际范围，并说明缩放若在网格兄弟节点上结果会不同。

### 第 2 题

甲乙都正对镜头，距离角色分别 130 和 90 厘米。乙隔一层不可穿过的墙。写出可靠的选择顺序和执行前检查。

**参考解**　先筛选仍有效、距离合规且可见的候选，乙被墙挡住。甲满足范围时才可选。提示保存甲的身份，执行时重新验证。甲若已销毁，给出失效反馈，不能悄悄切给乙。

**如何判定**　答案需覆盖障碍、有效性和显示到提交之间的变化，不能只比较距离。

## 留给下一次的记录

只填有证据的项。若仅粘贴参考实现，标为“能跟做”。换输入前可以预测、换输入后能解释误差，才标为“能迁移”。记录章号 031、输入与版本、提交物位置、原先判断、哪一步出错、学生独立修正的证据、仍需验证的内容。下次从第一个未经证实的能力开始。

---

## 随附的完整学生讲义

**本章问题**　把同一盏交互灯搬到 Unreal，为什么改一个材质参数，整条街的灯都跟着亮？蓝图和 C++ 各该负责什么？

**交付**　一个可放入关卡的 C++ Actor 和蓝图子类、独立的运行材质实例、两盏灯的交错操作证据。。

**先修**　024 面向对象编程　·　029 游戏引擎架构　·　030 Unity 深入开发

**检索词**　C++、蓝图、Actor、Component、反射系统、材质、关卡、资源

## 1　先让整条街一起变色

本次练习用 Unreal Engine 5 的 C++ 第三人称项目。先在一个小关卡放两只静态网格球，让它们使用同一个材质实例资产。在内容浏览器打开这份实例，调整颜色，两个球跟着变。现在你已经做出美术想要的功能，一处换色，整批更新。

再读第二条需求，玩家在左灯前按 E，只有左灯的灯罩发亮。原来批量调色的优点，此时成了问题。我们希望颜色由共有的美术资源决定，点亮状态则各自独立。这里恰好要分清三层。母材质定义能怎么算，内容浏览器里的材质实例定义这一族灯通常长什么样，每盏灯在运行中创建的动态材质实例记录这一次自己的参数。

沿用上一章的交互规则。为了分辨灯罩自身的发亮和光源照在地面上的结果，这次先只做灯罩，不要求照亮其他物体。最后再用蓝图给它接一只明确的灯光。

## 2　搭一张看得懂的材质图

在项目内容目录建 Harbor/Materials、Harbor/Actors、Harbor/Maps。新建 M_Lantern，使用表面材质，保持正常受光。先给 Base Color 接一个较暗的常量三维颜色。给 Emissive Color 接一项乘法，左端是 Vector Parameter，取名 Tint，默认暖黄，右端是 Scalar Parameter，取名 Glow，默认 0。应用并保存。

创建它的 Material Instance，取名 MI_Amber。覆盖 Tint 和 Glow，先试 Glow 取 4。把 MI_Amber 指给关卡里两只球的第 0 个材质槽。调一次颜色，确认整个家族跟随。再把 Glow 还原到 0 后保存。若材质没有参数节点，只用了固定常量，运行代码按名字设置 Glow 时便找不到对应入口。

忽略受光和显示变换，先只算自发光输出。Tint 取 (1,0.4,0.1)，Glow 为 4，则线性输出为 (4,1.6,0.4)。大于 1 在此处有意义。屏幕上最终能否辨出暖黄和白色，还取决于曝光与色调映射。随手截一张发白的图，不能凭它推断参数从未起作用。

![第 031 章实验初始状态](../../04-实验/帧/031.png)

[打开可调实验](../../04-实验/031.html)　先把左灯从 4 改到 0，右灯保持 2。再模拟把同一个动态实例给两盏灯并在左边最后写一次，观察参数传到哪里。

## 3　一个 Actor 需要哪些零件

Actor 可以作为关卡里有身份、能被放置和参与运行的一件事物。这里给每盏灯一个 Actor。Body 是负责网格与材质槽的静态网格组件，Reach 是只做重叠查询的盒组件。Body 做根，Reach 附着在它下面。移动根时范围跟着走。把整个 Actor 缩放两倍，也会影响子组件的世界范围。要独立调模型大小与交互范围，可另设场景根组件，让网格和检测盒做兄弟。

本例盒子的 SetBoxExtent 填 180、180、150，表示未缩放的三个半尺寸。默认长度单位按厘米理解，盒子全宽 360 厘米。上一章 Unity 的 Box Collider Size 写的是全尺寸。把同一个数直接搬来，触发距离会变。调试时显示碰撞并拿角色实际走一遍。

先创建一个继承自 Actor 的 C++ 类 HarborLantern。在练习项目的同一个游戏模块中放置 [HarborLantern.h](../../05-资源/Unreal/031/HarborLantern.h) 和 [HarborLantern.cpp](../../05-资源/Unreal/031/HarborLantern.cpp)。可以保留向导生成的本模块导出宏，下面示例按模块内部使用写。若向导生成的目录有 Public 和 Private，保持它的头文件包含路径。类名含 A 前缀，文件名和 generated.h 的拼写相匹配。

~~~h
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "HarborLantern.generated.h"

class UStaticMeshComponent;
class UBoxComponent;
class UMaterialInstanceDynamic;
class APawn;

UCLASS(Blueprintable)
class AHarborLantern : public AActor
{
    GENERATED_BODY()
public:
    AHarborLantern();

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category="Lantern")
    TObjectPtr<UStaticMeshComponent> Body;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category="Lantern")
    TObjectPtr<UBoxComponent> Reach;

    UPROPERTY(EditAnywhere, BlueprintReadOnly, Category="Lantern",
              meta=(ClampMin="0.0", ClampMax="12.0"))
    float GlowWhenOn = 4.f;

    UPROPERTY(VisibleInstanceOnly, BlueprintReadOnly, Transient, Category="Lantern")
    bool bLit = false;

    UFUNCTION(BlueprintCallable, Category="Lantern")
    bool TryToggle(APawn* Visitor);

    UFUNCTION(BlueprintImplementableEvent, Category="Lantern")
    void OnLampVisualChanged(bool bIsOn);

protected:
    virtual void BeginPlay() override;

private:
    UPROPERTY(Transient)
    TObjectPtr<UMaterialInstanceDynamic> RuntimeMat;

    void ApplyGlow();
};
~~~

## 4　为什么变量旁边要写这么多宏

让策划调亮度、让蓝图读结果、让程序独自维护运行材质，这三件事要求不同。普通 C++ 字段记录数值。只有把相关类型、字段和函数交给 Unreal 的反射体系，引擎工具才知道怎样以规定方式查看、引用或调用它们。Unreal Header Tool 根据这些声明生成辅助代码，故 generated.h 放在该头文件最后一条 include。

GlowWhenOn 可以在细节面板编辑，蓝图读它。bLit 只让蓝图读取，成功操作时由 TryToggle 修改。Transient 表达不把这份运行状态作为普通持久属性保存。RuntimeMat 使用受到 UPROPERTY 跟踪的 TObjectPtr，供这个 Actor 持有其动态材质。普通临时局部指针的存在需要分开看待。

TryToggle 标成 BlueprintCallable，允许蓝图请求切换，返回是否成功。OnLampVisualChanged 交给蓝图实现，方便美术加声音、灯芯动画或点光源。后者收到的参数已经是决定好的结果。把它设计成“设为这个状态”，即使视觉刷新一次也不会把灯反向翻回去。

~~~cpp
#include "HarborLantern.h"
#include "Components/BoxComponent.h"
#include "Components/StaticMeshComponent.h"
#include "GameFramework/Pawn.h"
#include "Materials/MaterialInstanceDynamic.h"

AHarborLantern::AHarborLantern()
{
    PrimaryActorTick.bCanEverTick = false;
    Body = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Body"));
    SetRootComponent(Body);
    Body->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    Reach = CreateDefaultSubobject<UBoxComponent>(TEXT("Reach"));
    Reach->SetupAttachment(Body);
    Reach->SetBoxExtent(FVector(180.f, 180.f, 150.f));
    Reach->SetCollisionEnabled(ECollisionEnabled::QueryOnly);
    Reach->SetCollisionResponseToAllChannels(ECR_Ignore);
    Reach->SetCollisionResponseToChannel(ECC_Pawn, ECR_Overlap);
    Reach->SetGenerateOverlapEvents(true);
}

void AHarborLantern::BeginPlay()
{
    Super::BeginPlay();
    RuntimeMat = Body->CreateDynamicMaterialInstance(0);
    if (!RuntimeMat)
        UE_LOG(LogTemp, Warning, TEXT("%s: check Body material slot 0"), *GetName());
    ApplyGlow();
}

void AHarborLantern::ApplyGlow()
{
    if (RuntimeMat)
        RuntimeMat->SetScalarParameterValue(TEXT("Glow"),
            bLit ? FMath::Clamp(GlowWhenOn, 0.f, 12.f) : 0.f);
}

bool AHarborLantern::TryToggle(APawn* Visitor)
{
    if (!IsValid(Visitor) || !RuntimeMat ||
        !Reach->IsOverlappingActor(Visitor))
        return false;
    bLit = !bLit;
    ApplyGlow();
    OnLampVisualChanged(bLit);
    return true;
}
~~~

构造函数建立默认组件和附着关系。开始游戏时，BeginPlay 利用当前网格和第 0 号材质槽创建动态实例。这样设计师能先在蓝图子类确定用哪盏灯罩。把创建挪到每帧，会不断创建实例并丢失之前的运行参数。本例只在有交互时变化，因此关闭 Tick。

## 5　用蓝图接出一条可试玩的链

先关闭练习工程编辑器，再用工程的 Editor 目标编译，解决第一条报错后重新打开。改动反射字段或默认组件布局时，用完整编译和重新打开确认。下面按已有可控制的第三人称角色与增强输入映射教学。模板名称可能随版本不同，沿用当前角色已经能移动的那份映射。

1. 从 HarborLantern 创建蓝图子类 BP_Lantern。选 Body，填可见球体网格和 MI_Amber，确认材质确实在槽 0。让 Reach 盒与角色的 Pawn 碰撞通道产生重叠。角色的胶囊也要允许产生重叠事件并能响应盒子所属的对象通道。
2. 将两个 BP_Lantern 放进角色能到达的关卡。先让中心相距 600 厘米，根的缩放保持 1。两盏 GlowWhenOn 分别填 2、6。Play 时看输出日志有没有缺材质槽的提示。
3. 新建布尔型输入动作 IA_Use。在角色目前已经使用的 Input Mapping Context 里给它绑 E。打开角色蓝图，放 IA_Use 的 Started 事件，接 Get Overlapping Actors，Class Filter 选 BP_Lantern。先读数组长度。恰有一个才取索引 0，转换到 BP_Lantern，调用 Try Toggle，Visitor 接角色 Self，打印返回值。0 个提示靠近，多于 1 个提示先选目标。这条规则刻意拒绝含糊选择。
4. 打开 BP_Lantern，给它加一个 Point Light 子组件，初始设不可见。实现 On Lamp Visual Changed 事件，将传入的布尔值接到这盏 Point Light 的 Set Visibility。再次进关卡，先看灯罩，再看脚下地面的明暗是否同步。为排查使用非静态的可移动灯光，固定观察曝光。

如果长按 E 每帧切换，检查是否误接了持续触发的执行引脚。若取到两个对象都能亮，检查是否直接遍历了数组。若刚靠近成功，离开后仍能隔空使用，检查是否使用了缓存目标且绕过了 TryToggle 的复核。

## 6　反过来让两盏灯靠得太近

把第二盏移到第一盏旁边 200 厘米。站到中间，两个检测盒都盖住角色。此刻你已经触发了一个设计问题。画面中的灯在左和右，镜头可能正瞄着右边。程序按数组顺序取第一项会让玩家猜不透。

给新的选择规则一个可重复的定义。先保留实际在范围内的灯，再将角色视线与指向候选灯的单位方向做点积。两者越对准，结果越接近 1。假设左灯偏离 20°，右灯偏离 60°，得分约为 0.94、0.50，优先左灯。接近平分时，优先上次选中的有效目标或较近的一盏，避免提示左右闪动。要限制隔墙操作还须做可见性查询。先用指向提示显示目标，再把操作发给同一个对象。

材质层也有边界。每盏一份动态实例便于少量独立控制。扩到上千盏，要量出对象数、更新频率、绘制提交和内存，再考察每实例自定义数据等路径。只凭两盏灯能工作，无法推算整城的承载量。

## 7　交出去时把资产和运行证据放在一起

保存关卡、蓝图、材质与输入配置。迁移时核对依赖，连同 C++ 源文件和对应模块构建条件一起交代。只拖一个蓝图文件到另一项目，父类或引用的母材质可能缺失。录下先改家族颜色、再分别操作两盏灯、最后制造重叠拒绝的三个片段。写明测试的 UE 版本、输入映射和曝光条件。

此处提供的是 UE5 代码与蓝图接线练习，未在 Unreal 工程中进行本机构建和运行。验收先看反射类能否出现在编辑器，再看输入、重叠、返回值、材质槽和蓝图视觉事件。不要把其中任何一步的成功当成全部通路通过。

## 练到能交付

### 1　先画共享关系

创建 M_Lantern 和 MI_Amber，两只球共享它。修改 Tint 后把 Glow 恢复为零。

**检查**　两个球跟着家族换色。能逐项写出 Glow=6 的线性自发光向量。

### 2　跑通一盏

编译本模块，建蓝图子类，完成角色 Started 到 TryToggle，记录范围内外返回和日志。

**检查**　范围内单次点击切换一次。无目标分支没有越界访问。能区分材质槽缺失与输入未绑定。

### 3　相互隔离

摆两盏相距 600 厘米的灯，亮度各为 2 与 6。分别打开后只关闭一盏。

**检查**　另一盏保持自己的数值。把点光组件暂时关闭，仍能看到灯罩的自发光。

### 4　独立改目标

把间距缩到 200，加入对准程度与平分处理，先显示候选再提交。

**检查**　录下正中、偏向左边、转身和离开四种情况，提示和实际响应一致。说明隔墙规则。

## 合上书，再做一次

1. 根组件等比缩放 1.5，盒子的未缩放半宽为 180 厘米，世界全宽多大？想得到 300 厘米全宽该填多少？
2. 甲乙都正对镜头，距离角色分别 130 和 90 厘米。乙隔一层不可穿过的墙。写出可靠的选择顺序和执行前检查。

## 继续核对

- [Epic · 在 Unreal Engine 中用 C++ 编程](https://dev.epicgames.com/documentation/en-us/unreal-engine/programming-with-cplusplus-in-unreal-engine)
- [Epic · Blueprint 可视化脚本](https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprints-visual-scripting-in-unreal-engine)
- [Epic · 组件](https://dev.epicgames.com/documentation/en-us/unreal-engine/components-in-unreal-engine)
- [Epic · Actor 生命周期](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-actor-lifecycle)
- [Epic · 材质实例](https://dev.epicgames.com/documentation/en-us/unreal-engine/instanced-materials-in-unreal-engine)
- [Epic · Unreal 对象指针](https://dev.epicgames.com/documentation/en-us/unreal-engine/object-pointers-in-unreal-engine)
- [Epic · UFunctions](https://dev.epicgames.com/documentation/en-us/unreal-engine/ufunctions-in-unreal-engine)
- [Epic · 属性说明符](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-uproperties)
- [Epic · 动态材质实例](https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/Rendering/Material/CreateDynamicMaterialInstance)
- [Epic · 增强输入](https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine)

---

[教学正文](../../01-教学正文/卷03-计算机科学与游戏引擎/031-Unreal-Engine-开发.md)　·　[个人速查](../../02-个人速查/卷03-计算机科学与游戏引擎/031-Unreal-Engine-开发.md)　·　[全书目录](../../全书目录.md)
