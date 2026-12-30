# 048　工程化 Shader

卷 04　计算机图形学与 Shader 编程　/　AI 教师用书

## 本次带教约定

你在辅导一位以交互设计为专业、想做渲染技术美术的学习者。按他的当前问题调整深度。一次只讲能立即观察或操作的一步。先问下面这个问题，等他预测或给出作品，再决定补哪一层。不要直接发整份答案。

> 美术勾上金边后，画面多了一圈边，深度图却还留着老轮廓。怎样把一份 Shader 做成多人能改、打包后也能检查的材质？

先修可回查 040 Shader 编程语言　·　042 UV 与程序化图形　·　044 深度与模板　·　045 透明与混合。如果学生卡住，先用本页的实例解释卡住的词，再返回同一输入。第一轮可用 10 分钟看图、20 分钟推理、30 分钟动手；有第二小时再安排变式和闭卷重做。工程题允许跨天，依证据推进。

**本章交件**　共享函数库、颜色与深度两个 Pass、带参数约束的材质面板、Shader Graph 对照图和一份变体保留表。。

## 课堂实验的输入

先选两个开关、三个互斥档和两条 Pass。逐项改变其中一个因素，观察计划验证的组合数。这里假定每条 Pass 都依赖同一组选项。

- 独立布尔项　0 至 5项，步长 1，初值 2项
- 互斥档位　1 至 4种，步长 1，初值 3种
- 相关 Pass　1 至 4条，步长 1，初值 2条

看不到本地图时，请学生给一张导出的图和控件数值，或用讲义里的具体输入在纸上推演。区分推演、本人观察、学员实测。

## 教师备课与深入讨论

### 先问“哪一次消费了这个参数”

让学生给出图中某点 d=0.025、Rim=0.05 的全部路径。关金边时两条 Pass 都丢弃。开时颜色写金，深度留下。若把裁切只放在颜色入口，镂空区域的深度也可能被整块 Quad 填满。若深度文件漏掉关键字声明，共用同一份 include 仍然走了错误路径。要求他在审阅中同时检查共享函数内容与预处理条件，记录哪些阶段真正执行。

追问同一半径字段在两个 Pass 的常量缓冲声明顺序不同会怎样。强调用相同的 UnityPerMaterial 布局，不随变体条件改字段边界，借助当前管线的检查工具观察批处理兼容性。SRP Batcher 减少部分 CPU 侧设置负担，不代表把所有对象合成一个 Draw。还要区分材质共享、实例化、合批条件与纹理访问成本。

### 让学生从理论组合走到可验收的构建

假设颜色阶段有本地布尔金边和三个品质档，深度阶段只需要金边，阴影只需一个无选项版本。按实际依赖，颜色 6、深度 2、阴影 1，合计 9 个 Pass 组合。若把所有选项不加区分地声明到三条 Pass，会得到 18 个。这个估计没有算后端、引擎选项、阶段去重与剔除。让学生分别查导入日志、构建报告和运行时选择，避免把一个数字套给所有阶段。

最后给他一版缺失某个材质依赖的独立包。先看材质是否实际进入构建，再核对关键字作用域、运行时切换、图形接口和剔除。变体已在包里仍可能有首次使用编译或设备创建管线状态的开销，保留与预热分开验。若修复手段显著扩大包体，要求提交只补必要组合的替代方案与实测差异。

## 按学生表现追问

### 1　编辑器里拖 _UseRim 能改数字，却不见金边

**下一句**　当前运行材质真的开启了哪个关键字？

**判断依据**　查看材质实例、Toggle 绑定、EnableKeyword 和两条 Pass 的同名声明，再用独立包检查保留。

### 2　自定义函数节点提示函数不存在

**下一句**　Name 有没有重复写精度后缀，引用文件和端口次序如何？

**判断依据**　核对 File 模式、基础函数名、_float 与 _half 签名。先用固定输入和单输出验证。

### 3　深度里整个方板都挡住背景

**下一句**　深度入口是否真的调用裁切函数，当前 Renderer 又选择了哪条路径？

**判断依据**　先检查事件与实际 Shader Pass，再将深度结果与颜色覆盖逐像素比较，排除只看最终截图。

## 迁移题与批改依据

### 第 1 题

颜色阶段有两个布尔项和三个档，深度只依赖其中一个布尔项，阴影也只依赖该布尔项。合计几组？怎样少做无用的验证？

**参考解**　12+2+2=16。按每条路径真实需要声明，连续调色作为数据，互斥档位共用一组。平台与剔除另核。

**如何判定**　不能盲目把三个 Pass 都乘 12，说明仍需保留影响覆盖的关键字。

### 第 2 题

两张验证遮罩各有 1000 个亮点，交集 940。仅颜色有多少，仅深度有多少，一共多少位置不同？

**参考解**　颜色独有 60，深度独有 60，对称差共 120。可分别着红和蓝，定位偏移、错裁与漏写。

**如何判定**　必须比较位置，并说明方向不同的误差对应什么现象。

## 留给下一次的记录

只填有证据的项。若仅粘贴参考实现，标为“能跟做”。换输入前可以预测、换输入后能解释误差，才标为“能迁移”。记录章号 048、输入与版本、提交物位置、原先判断、哪一步出错、学生独立修正的证据、仍需验证的内容。下次从第一个未经证实的能力开始。

---

## 随附的完整学生讲义

**本章问题**　美术勾上金边后，画面多了一圈边，深度图却还留着老轮廓。怎样把一份 Shader 做成多人能改、打包后也能检查的材质？

**交付**　共享函数库、颜色与深度两个 Pass、带参数约束的材质面板、Shader Graph 对照图和一份变体保留表。。

**先修**　040 Shader 编程语言　·　042 UV 与程序化图形　·　044 深度与模板　·　045 透明与混合

**检索词**　Shader Graph、HLSL、Pass、关键字、变体、材质面板、公共函数库

## 1　开关改变了多少东西

航标徽章做完了。为了让关键任务更醒目，美术希望选中时在所有边缘镶金。程序先改了颜色输出，截图很好看。接着打开依赖深度的雾效，金边没能挡住背景，像有一圈很薄的裂缝。有人建议把金色调亮。这时应该先看同一个像素，颜色阶段认为它属于徽章，深度阶段是否也这样认为？

![关闭金边，保留蓝色八边印与十字窗棂](../../05-资源/Shader/图/048-0.png)

![开启金边，内外轮廓与窗棂同时外扩](../../05-资源/Shader/图/048-1.png)

这个需求有两种实现。可以在原来的轮廓里面重新着色，也可以让轮廓向外多占一圈。第一种改变颜色，第二种还会改变哪些位置属于物体。本章选择第二种。所以需要所有判断“这里有没有表面”的路径遵守同一份边界定义。

把交接对象列出来。美术在材质面板改参数，技术美术维护轮廓函数，管线在不同阶段挑选可用的 Pass，构建时决定哪些程序组合能进入包。每个人只看到其中一段。接下来用一枚小徽章把四段连起来。

## 2　先把易变的造型从引擎状态里拆出来

徽章由两个形状合成。一圈切去四角的八边框，里面放一个横竖相交的窗棂。用第 042 章的有符号判定，负数在图案内，正数在外。金边关闭时保留 d≤0。开启时保留 d≤Rim，介于 0 与 Rim 的位置用金色。这样只要一个 d 就能回答“保留吗”和“用哪种色”两个问题。

把计算单独放进 [048-Badge.hlsl](../../05-资源/Shader/048-Badge.hlsl)。函数只收 UV 和半径，输出判定量。它不知道现在是 Unity 的颜色阶段还是深度阶段，也不直接读取某个具体材质。这使同一份计算既能从手写 Shader 调用，也能通过 Shader Graph 的自定义函数节点使用。

~~~hlsl
#ifndef HARBOR_BADGE_INCLUDED
#define HARBOR_BADGE_INCLUDED
// For Shader Graph Custom Function. UV in [0,1], radius in centered coordinates.
void HarborBadge_float(float2 UV, float Radius, out float Distance)
{
    float2 p=2.0*UV-1.0;
    float2 q=abs(p);
    float octagon=max(max(q.x,q.y),0.70710678*(q.x+q.y))-Radius;
    float hole=length(p)-Radius*.70;
    float crossbar=max(min(q.x,q.y)-Radius*.058,max(q.x,q.y)-Radius*.74);
    Distance=min(max(octagon,-hole),crossbar);
}

void HarborBadge_half(half2 UV, half Radius, out half Distance)
{
    float d;
    HarborBadge_float(UV,Radius,d);
    Distance=(half)d;
}
#endif
~~~

看其中的八边形。max(q.x,q.y) 限制水平和竖直边，(q.x+q.y)×0.70710678 限制对角方向。这个数来自长度为 √2 的方向 (1,1) 归一化。两类约束取较大值，就要同时满足。再用圆形挖空，最后和十字交集条带的并集组合。这里的 Distance 适合作图形边界判定。尖角处扩边的实际形状仍要按成图接受，不能凭变量名假定到处都是精确欧氏距离。

开头和结尾的预处理条件保证同一编译单元重复包含文件时，不会把函数再次定义。两个入口带 _float、_half 后缀，主要公式只维护一份。半精度接口内部仍调用浮点计算，最终结果转回 half，这是一项明确的精度选择。

## 3　用 Shader Graph 验证同一轮廓

使用 URP 14 和对应 Shader Graph，在一个新 Unlit Graph 中开启 Alpha Clipping，表面选不透明。把 UV0 送到 Custom Function 节点的 Vector2 输入 UV，再建 Float 输入 Radius，输出 Float 的 Distance。选择 File 模式，Source 指向刚才的 hlsl 文件，Name 填 HarborBadge，不要把 _float 拼进名字。端口顺序与函数定义对齐。

先不接颜色。给 Distance 接一个判断，数值小于等于 0 时输出 1，否则输出 0。这个结果接 Alpha，Alpha Clip Threshold 设 0.5。把 Base Color 设蓝。看镂空、对角切边和十字有没有出现。若版本中比较节点输出 Boolean，可用 Branch 的 True 与 False 分别送 1 和 0。检查自定义函数节点的 Precision 与引用报错。

再接开关。让 UseRim 为真时，允许范围由零变成 Rim。保留逻辑改为 Distance≤允许范围。另一条路径用 Distance>0 在金和蓝之间选择颜色。第一遍可以用浮点或布尔属性做选择，先确认画面一致。再将它换成合适的本地布尔关键字，检查生成代码和实际变体。Shader Graph 里的普通 Branch 节点并不保证两个输入中只有一个被计算。要判断代价，还需看生成代码、编译结果和目标设备。

记录三张图，基础形状、打开金边、只显示裁切遮罩。只要手写版与图版轮廓不同，就先对齐 UV 来自哪里、半径单位、坐标精度与比较方向，不要用颜色修几何。这条路线提供节点级复建步骤，书中没有冒充已经导入编辑器的 .shadergraph 资产。

## 4　把该共享的东西放进每个 Pass 都能看见的位置

将 [048-Badge.shader](../../05-资源/Shader/048-Badge.shader) 与 048-Badge.hlsl 放在同一目录。材质的 Radius 设 0.66、Rim 设 0.05。这个文件声明了两个具有不同 LightMode 的 Pass。颜色使用 UniversalForwardOnly，另一个用于 DepthOnly。URP 按当前渲染阶段和可用标签选择。仅仅在文件里多写一个 Pass，不能保证每帧一定执行它。

~~~hlsl
Shader "HarborBook/048-Badge"
{
    Properties
    {
        _Radius("Radius",Range(.1,.92))=.66
        _Rim("Rim",Range(.002,.18))=.05
        [Toggle(_BADGE_RIM)]_UseRim("Use Rim",Float)=0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="TransparentCutout"
               "Queue"="AlphaTest" }
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "048-Badge.hlsl"
        CBUFFER_START(UnityPerMaterial)
            float _Radius,_Rim,_UseRim;
        CBUFFER_END
        struct V {float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};
        V Vert(float3 p:POSITION,float2 uv:TEXCOORD0)
        {
            V o; o.pos=TransformObjectToHClip(p);o.uv=uv;return o;
        }
        float CutBadge(float2 uv)
        {
            float d;
            HarborBadge_float(uv,_Radius,d);
            #if defined(_BADGE_RIM)
                clip(_Rim-d);
            #else
                clip(-d);
            #endif
            return d;
        }
        ENDHLSL

        Pass
        {
            Name "BadgeForward"
            Tags { "LightMode"="UniversalForwardOnly" }
            Cull Off
            ZTest LEqual
            ZWrite On
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma shader_feature_local_fragment _ _BADGE_RIM
            // TEST_VARIANT _BADGE_RIM
            half4 Frag(V i):SV_Target
            {
                float d=CutBadge(i.uv);
                float3 ink=float3(.01,.135,.195);
                float3 gold=float3(1,.55,.09);
                return half4(d>0?gold:ink,1);
            }
            ENDHLSL
        }
        Pass
        {
            Name "BadgeDepth"
            Tags { "LightMode"="DepthOnly" }
            Cull Off
            ZTest LEqual
            ZWrite On
            ColorMask 0
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma shader_feature_local_fragment _ _BADGE_RIM
            // TEST_VARIANT _BADGE_RIM
            half4 Frag(V i):SV_Target
            {
                CutBadge(i.uv);
                return 0;
            }
            ENDHLSL
        }
    }
    CustomEditor "HarborBadgeGUI"
}
~~~

HLSLINCLUDE 中有统一的材质常量缓冲、顶点结构与入口、CutBadge 函数。颜色和深度都会调用它。深度阶段可以完全省掉颜色计算，但不能跳过决定是否保留片元的 clip。颜色 Pass 开启金边而 DepthOnly 忽略关键字，也会导致相同的函数走到不同的分支。因此两处声明了相同的本地片元关键字。

两处 ZWrite 都为 On，DepthOnly 另设 ColorMask 0。模板里的注释 TEST_VARIANT 是本书独立检查工具识别的测试说明，Unity 将它作为普通注释。如果项目还需要实时阴影、深度法线、运动矢量或烘焙输出，要按实际管线所需增加对应功能，继续共享必要的几何和裁切逻辑。本章只交付所列的颜色和深度两条路径。

## 5　美术开关与编译出来的程序是什么关系

一个材质半径从 0.5 滑到 0.6，只是为相同的公式提供不同数据。若每个数值都编成一套程序，连续参数会让组合难以控制。用普通浮点字段就够了。金边开关也能做成运行时数据。本章故意用关键字，是为了演示当分支明显不同、希望产生不同编译结果时，该如何核对它们。

设两个独立开关，都有开和关两种取值，一共有 2×2=4 种组合。再加一个互斥的品质档，低中高三种，得到 12 种。如果用三个独立布尔值编码档位，会出现 8 种位组合，许多没有业务意义。把互斥条件放进同一组选项，可以从源头减少组合。

![第 048 章实验初始状态](../../04-实验/帧/048.png)

[打开可调实验](../../04-实验/048.html)　先选两个开关、三个互斥档和两条 Pass。逐项改变其中一个因素，观察计划验证的组合数。这里假定每条 Pass 都依赖同一组选项。

#pragma shader_feature_local_fragment _ _BADGE_RIM 中，空选项与 _BADGE_RIM 是两种选择，local 表示作用范围局限于该 Shader 的关键字空间，fragment 表示这个选择针对片元阶段。不同后端对分阶段编译的支持会有差异。实际打包数量还受平台、引擎附加选项、剔除和去重影响。

这次独立验证按两个 Pass、开关两种状态、每次编译顶点和片元各一次，共做 8 次入口编译。它是完整检查了一套指定矩阵的次数。不能据此断言最终包一定有 8 份不同二进制，尤其顶点程序可能完全相同。图上算的是计划检查多少个 Pass 与选项组合，还没有按着色阶段再乘一次。

## 6　给面板加规则，别让美术靠试错猜范围

把 [HarborBadgeGUI.cs](../../05-资源/Unity/048/Editor/HarborBadgeGUI.cs) 放进 Assets 下的 Editor 文件夹。Shader 里的 CustomEditor 用类名绑定它。这里使用 MaterialEditor 画属性，仍让属性自己的 Toggle 负责关键字。多选材质时，混合值不应被自动覆盖。半径与边宽合起来接近 1 时，给出可解释的警告。

~~~csharp
using UnityEditor;
using UnityEngine;

public sealed class HarborBadgeGUI : ShaderGUI
{
    public override void OnGUI(MaterialEditor editor, MaterialProperty[] props)
    {
        var radius = FindProperty("_Radius", props);
        var rim = FindProperty("_Rim", props);
        var toggle = FindProperty("_UseRim", props);
        EditorGUILayout.LabelField("航标 / 形状与边界", EditorStyles.boldLabel);
        editor.ShaderProperty(radius, "圆心到边界的距离");
        editor.ShaderProperty(toggle, "显示金边");
        if (toggle.hasMixedValue || toggle.floatValue > 0.5f)
            editor.ShaderProperty(rim, "外扩厚度");
        if (!radius.hasMixedValue && !rim.hasMixedValue &&
            (toggle.hasMixedValue || toggle.floatValue > 0.5f) &&
            radius.floatValue + rim.floatValue > 0.98f)
            EditorGUILayout.HelpBox("外沿接近 UV 边缘，建议缩小半径或厚度。", MessageType.Warning);
        editor.RenderQueueField();
        editor.DoubleSidedGIField();
    }
}
~~~

面板默认关闭金边。开启后再出现厚度，减少无意义的控件。半径 0.92，边宽 0.12 时总范围 1.04，会接近或超过 UV 正方形上下边。解决方式可能是缩小主体，也可能是扩大画布并重新安排 UV。编辑器提示不应在美术不知情的情况下擅自改原有资产。

运行时代码如果只写 _UseRim 的浮点值，未必改变控制编译路径的关键字。要让参数和关键字同步，且让所需组合真正留在构建中。可以将以下方法放在管理已经分配好材质实例的类中。先明确是否有其他徽章共享该材质，避免一次操作改到整批。

~~~csharp
static void SetRim(UnityEngine.Material m, bool enabled)
{
    m.SetFloat("_UseRim", enabled ? 1f : 0f);
    if (enabled) m.EnableKeyword("_BADGE_RIM");
    else m.DisableKeyword("_BADGE_RIM");
}
~~~

shader_feature 的未使用组合可能在构建时被移除。开发中用脚本临时打开一个编辑器里从未使用的选项，存在独立包找不到对应组合的风险。应记录是否有可进入构建的材质引用了开和关，实际有哪些剔除设置，是否需要明确保留策略。multi_compile 适合考虑运行时可能需要的组合，仍受其他剔除流程影响。不要为一个漏项就把整个项目的开关都变成无限制的组合。

## 7　把颜色和深度做一次逐像素对照

如何证明颜色与深度真的使用相同的轮廓？先让颜色 Pass 画到透明清除的目标里。存下每个 Alpha 非零的位置。另开一轮，清颜色和深度，只执行深度 Pass，保留颜色写入关闭。随后在更远处画一块铺满画面的 UV 渐变板，开启深度测试。凡是被徽章深度挡住的位置，仍会保留清除色。把两组位置逐一比较。

[关金边的遮挡结果](../../05-资源/Shader/图/048-z0.png)　[开金边的遮挡结果](../../05-资源/Shader/图/048-z1.png)。图片中深蓝色是背景板未能写入的地方。这种方案用后画的物体验证可见性，不必把深度本身显示成灰色。

本书使用 360×360 单样本目标、默认半径和边宽，在 D3D11 软件绘制环境按上述方式运行。关闭金边时颜色覆盖与深度遮挡各 29712 个像素，打开后各 45256 个。逐位置比较两次都没有不匹配。只比总数还不够，两张图大小相同，整体错开一个像素，面积也可能一样。

在 Unity 编辑器里通过帧调试器确认当前配置到底使用了独立深度绘制还是复制既有深度。若没有走 DepthOnly，当前画面一致也不能说明那一条 Pass 已经测过。独立验证覆盖 HLSL、明确状态和两种关键字，C# 面板已编译。节点导入、实际渲染路径和独立包保留结果要在工程里验。

## 8　交给团队的是一个改动方法

请让另一人把十字窗棂改为斜十字。你只交付函数库、两个调用路径、参数单位、变体表和测试步骤。看他是否能只改共享函数，在两种金边状态下得到一致的颜色和深度。再让他增加三种纸色，先用一个连续颜色属性试做，说明是否真的要多出三份程序。

最终记录包括功能、入口、适用管线、必需文件、材质属性、参数默认值与范围、关键字来源、参与的 Pass、构建保留依据、实测条件、未支持项。将一份 Shader 做到别人能维护，关键是下一次更改发生时，大家知道该改哪里，哪几张图必须重新核对。

## 练到能交付

### 1　从函数到节点

在 Shader Graph 中按顺序连接 UV、Radius、Distance，先做裁切，再加颜色分支。

**检查**　中心有窗棂、四角被切、镂空区域保持透明。能指出输入端口对应的 HLSL 参数。

### 2　核对两个 Pass

使用开与关两种材质，核实当前 Unity 路径是否真的走了独立 DepthOnly。

**检查**　有事件或配置证据。用远处彩板复验，明确区分深度拷贝和独立绘制。

### 3　模拟回归

只在深度阶段临时禁用金边分支，观察颜色和遮挡差异，再恢复。

**检查**　在相同 360 方形参考条件下，新增覆盖为 15544 个位置。工程尺寸不同时提供自己的差异图和读数。

### 4　独立改造

将窗棂改成斜十字，加一个纸色输入，整理所需变体和运行时切换示例。

**检查**　造型只维护一处，两个状态都能切，提交面板范围、独立包验证与未支持的路径。

## 合上书，再做一次

1. 颜色阶段有两个布尔项和三个档，深度只依赖其中一个布尔项，阴影也只依赖该布尔项。合计几组？怎样少做无用的验证？
2. 两张验证遮罩各有 1000 个亮点，交集 940。仅颜色有多少，仅深度有多少，一共多少位置不同？

## 继续核对

- [URP 14 · ShaderLab Pass 标签](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/urp-shaders/urp-shaderlab-pass-tags.html)
- [Unity 2022.3 · Shader 变体](https://docs.unity3d.com/2022.3/Documentation/Manual/shader-variants.html)
- [Unity 2022.3 · 声明 Shader 关键字](https://docs.unity3d.com/2022.3/Documentation/Manual/SL-MultipleProgramVariants.html)
- [Unity · 着色器变体剔除](https://docs.unity3d.com/2022.3/Documentation/Manual/shader-variant-stripping.html)
- [Unity 2022.3 · ShaderGUI](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/ShaderGUI.html)
- [Shader Graph 14 · 自定义函数](https://docs.unity3d.com/Packages/com.unity.shadergraph@14.0/manual/Custom-Function-Node.html)
- [Shader Graph 14 · Branch 节点](https://docs.unity3d.com/Packages/com.unity.shadergraph@14.0/manual/Branch-Node.html)
- [Unity · SRP Batcher](https://docs.unity3d.com/2022.3/Documentation/Manual/SRPBatcher.html)

---

[教学正文](../../01-教学正文/卷04-计算机图形学与-Shader-编程/048-工程化-Shader.md)　·　[个人速查](../../02-个人速查/卷04-计算机图形学与-Shader-编程/048-工程化-Shader.md)　·　[全书目录](../../全书目录.md)
