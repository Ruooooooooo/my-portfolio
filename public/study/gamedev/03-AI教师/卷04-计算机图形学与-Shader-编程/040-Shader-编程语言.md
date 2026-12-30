# 040　Shader 编程语言

卷 04　计算机图形学与 Shader 编程　/　AI 教师用书

## 本次带教约定

你在辅导一位以交互设计为专业、想做渲染技术美术的学习者。按他的当前问题调整深度。一次只讲能立即观察或操作的一步。先问下面这个问题，等他预测或给出作品，再决定补哪一层。不要直接发整份答案。

> 从一个空文件做一枚能旋转的航标徽章。为什么材质面板有旋钮，画面却纹丝不动？为什么编译成功了，圆还可能变成一条带？

先修可回查 009 数与函数　·　010 三角函数与向量　·　037 一帧画面的诞生　·　039 几何处理与光栅化。如果学生卡住，先用本页的实例解释卡住的词，再返回同一输入。第一轮可用 10 分钟看图、20 分钟推理、30 分钟动手；有第二小时再安排变式和闭卷重做。工程题允许跨天，依证据推进。

**本章交件**　一份完整 URP Shader、三种可切换的中间量输出、一次编译错误和一次静默画错的排障记录。。

## 课堂实验的输入

将检查位置从中心向右移动。停在约 0.73 时读环的判定，再改角度。留意哪条形状转动，哪几个刻度始终不动。

- 角度　-180 至 180度，步长 1，初值 32度
- 半径　0.25 至 0.9，步长 0.01，初值 0.73
- 探针横坐标　-1 至 1，步长 0.01，初值 0.73

看不到本地图时，请学生给一张导出的图和控件数值，或用讲义里的具体输入在纸上推演。区分推演、本人观察、学员实测。

## 教师备课与深入讨论

### 用一次旋转检查输入和输出约定

设指针原先朝上，正角按数学约定逆时针。世界点 p 要对应到旋转前的局部位置 q，用旋转矩阵的逆，即转置。取 θ=90°，世界点 p=(−0.5,0)，可得 q=(0,0.5)，确实位于红端。若学生使用屏幕 y 向下的坐标，要先说明 y 在哪一步翻转。把角度分别设成 0、90、180 比单独看 32 更容易暴露弧度转换、轴交换与符号错误。这个例子同时验证面板字段、常量布局和着色器逻辑。

再追问半径是归一化单位还是像素。画板铺满边长 S 的方形目标时，p 每像素跨 2/S，外环总宽 2×_Width，因此名义像素宽为 S×_Width。S=64、_Width=0.02 时约 1.28 像素，S=256 时约 5.12。若目标变成两倍宽的非方形画板，未经校正的圆会变椭圆。想保持屏幕圆形应约定按哪条边量半径，再按实际显示宽高修复度量。透视斜视的真实表面则未必希望抵消投影。

### 带着学生读警告和代码生成

给出 implicit truncation，要求先说清输入输出类型再讨论如何修。直接改成 p.x 能消掉警告但不能计算半径。改成 length(p) 才是这个任务需要的标量。让学生用 (0,0.8) 和 (0.8,0) 两个点做验证。再比较单个参数驱动的运行时分支和预处理宏。宏直接决定本次编译看到的源代码，材质常量通常在运行时提供，编译器可能使用分支或选择指令。一次编译的指令数不足以比较所有硬件的成本。还可追问默认色材质换成真正可编辑颜色时，线性色彩流程会对读值产生什么影响，留到第 049 章用数值复验。

## 按学生表现追问

### 1　材质面板有旋钮，拖了完全没反应

**下一句**　当前显示哪个 Debug step，最终颜色还会走到这行吗？

**判断依据**　先回到最终输出，再查属性名、缓冲字段、绑定材质和计算是否实际使用它。

### 2　画板上的圆被横向拉伸

**下一句**　用 UV 画出来的方格在屏幕上还是方形吗？

**判断依据**　先固定方形显示条件，再区分需要保持物体比例还是屏幕比例，按真实宽高调整度量。

### 3　警告消失了圆仍是竖带

**下一句**　现在 r 的定义能让横纵两个等距离点返回同一个值吗？

**判断依据**　用两点直接计算。只取 x 虽有标量类型，仍不满足几何定义。

## 迁移题与批改依据

### 第 1 题

正角 90°，半径 0.8，点 p=(−0.4,0)。它在指针里吗，哪一端，是否属于外环？

**参考解**　q=(0,0.4)，按半径归一得 (0,0.5)，小于 0.79，在红端。半径差为 0.4，显然超出默认 0.02 的环宽。

**如何判定**　写清逆旋转和归一化，能区分三个独立遮罩。

### 第 2 题

美术要求画板边长从 100 增到 300 像素，环仍约 2 像素宽。两个半宽参数分别取多少？

**参考解**　依据 p 横贯 2 个单位，环总宽为 2 倍参数，屏幕总宽约 S×_Width。分别取 0.02 和约 0.00667。

**如何判定**　说出方形正对且铺满目标的前提，细线还需在目标尺寸验边缘。

## 留给下一次的记录

只填有证据的项。若仅粘贴参考实现，标为“能跟做”。换输入前可以预测、换输入后能解释误差，才标为“能迁移”。记录章号 040、输入与版本、提交物位置、原先判断、哪一步出错、学生独立修正的证据、仍需验证的内容。下次从第一个未经证实的能力开始。

---

## 随附的完整学生讲义

**本章问题**　从一个空文件做一枚能旋转的航标徽章。为什么材质面板有旋钮，画面却纹丝不动？为什么编译成功了，圆还可能变成一条带？

**交付**　一份完整 URP Shader、三种可切换的中间量输出、一次编译错误和一次静默画错的排障记录。。

**先修**　009 数与函数　·　010 三角函数与向量　·　037 一帧画面的诞生　·　039 几何处理与光栅化

**检索词**　HLSL、ShaderLab、类型、语义、宏、函数、结构体、精度、编译

## 1　先看做完能改什么

任务是给码头的航线选择页画一枚徽章。圆环和四个刻度固定，红色针尖指向选中的方向，深蓝尾部与它相反。设计师要直接控制外环半径、指针方向和线宽。图标会被放大查看，所以想在材质里从坐标生成，先不依赖任何贴图。

![暖纸底上的蓝色圆环、朱红指针与深蓝尾部](../../05-资源/Shader/图/040-0.png)

先把三个控制要求翻译成验收方法。改变方向，圆环不能跟着转。改变半径，圆盘与指针等比例缩放。改变粗细，可以让环和刻度一起变粗，但针尖位置不应变化。这样，等你看到画面不对时，就知道优先查哪一组计算。

使用 Unity 2022.3、URP 14 的练习工程。创建一个 Quad，让相机正对它，保持横纵缩放一致。新建一个纯文本文件，后缀为 .shader。新建材质，把这个着色器选为材质的 Shader，再把材质赋给画板。若从编辑器模板开始，本章的代码会替换练习文件的全部模板内容。

[完整文件 040-HarborSeal.shader](../../05-资源/Shader/040-HarborSeal.shader) 可以随时对照。建议先自己打出能显示 UV 的短版本。第一幅输出里还没有圆，正好能检查文件、材质、模型、相机到片元的整条路径。

## 2　从最短的可见结果认识两种语言

[短版源文件](../../05-资源/Shader/040a-MyFirstSeal.shader) 只画出坐标的变化。

~~~hlsl
Shader "HarborBook/MyFirstSeal"
{
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" }
        Pass
        {
            Cull Off
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }
            half4 Frag(V i) : SV_Target
            {
                return half4(i.uv,0,1);
            }
            ENDHLSL
        }
    }
}
~~~

从最里面的 return 读。红色用 u，绿色用 v，蓝色固定 0，不透明度为 1。若板的 UV 左下为零，左下近黑，右下红，左上绿，右上黄。现在看结果。某个角落顺序不同，可能是资产 UV 朝向不同。整块始终纯色，先查模型是否有这套 UV 以及当前画的材质是否正确。

![将 UV 直接写到红绿通道，右上为黄色](../../05-资源/Shader/图/040-1.png)

文件外面的 Shader、SubShader、Pass、Tags 和 Cull 是 ShaderLab 结构和状态。它们告诉 Unity 如何组织、选择和配置这套绘制。HLSLPROGRAM 到 ENDHLSL 之间才是着色器程序。两行 pragma 指定哪一个函数做顶点工作，哪一个函数做片元工作。include 使 URP 提供的坐标变换等代码在这里可以使用。

看见大括号就先定位自己在外层还是程序内部。若错误说某个标记不符合 ShaderLab 语法，可能是外层属性没关、HLSLPROGRAM 写错，或者程序块结束标识丢了。若报某个函数找不到，先查 HLSL 入口名、参数和引用文件。这一步能让你少翻很多无关的灯光设置。

## 3　为什么一个变量既有名字又有冒号后面的名字

一个顶点至少带位置，这里还带一对纹理坐标。程序内部想叫它 p、pos 或 local，编写者都可以选择。图形流水线却需要明确知道哪个输入表示位置，哪个槽装第一组纹理坐标。POSITION 与 TEXCOORD0 这样的标注叫语义。它们负责在接口上说明数据用途或插值通道。

Vert 接受 float3 位置和 float2 UV。它用 TransformObjectToHClip 将对象位置变换到齐次裁剪空间，返回四个分量。V 是结构体，把不同字段装在一个有名字的返回类型里。SV_POSITION 声明位置这一特殊结果，普通 UV 则通过 TEXCOORD0 让光栅化阶段插值。Frag 里的 i.uv 已经是当前片元位置对应的值。

同一个语义在不同阶段可能有不同含义。Vert 输出的 SV_POSITION 是裁剪位置。像素着色器输入里的 SV_POSITION 已经带屏幕采样位置等信息，不能再当作原顶点的齐次坐标重新除一次。SV_Target 标出片元将给颜色目标的结果。普通向量内部可以用 xy、rg 或其他分量选取，是否表示位置或颜色由你传递的内容决定。

要接出 half4(i.uv,0,1)，数一遍，前面两个分量加一个 0 再加一个 1。若想显示单个灰度 r，就写 half4(r,r,r,1)，也可用 r.rrr 复制到三个分量。将三个不同值打包成不同颜色，马上就能得到一个同时检查三件事的诊断画面。

## 4　从 UV 的四个角长出圆环

UV 的中心是 (0.5,0.5)，旋转时却希望以中心为原点。先减去 0.5，再乘以 2。于是居中坐标 p=2uv−1，左右边分别为 −1、1。到中心的距离 r=length(p)。从中心向任何方向走同样远，r 都相同。把它当灰度打印出来，你应该看见同心的过渡，而不是左右两条色带。

![把半径输出为灰度，中心接近黑色](../../05-资源/Shader/图/040-2.png)

假设想保留 r=0.73 两侧各 0.02 的范围。取绝对差 abs(r−0.73)，小于等于 0.02 的点属于圆环。把 0.02 移到左边，得到一个判定量，负值在环内，正值在环外。Fill 函数把它转成 0 到 1 的覆盖程度。它用 fwidth 估计这个数在邻近屏幕采样之间大约变化多少，给边缘留一个短过渡。在极细线、剧烈缩小时仍需观察真实覆盖。

环是轴对称的，旋转它根本看不出来。指针需要另一组坐标 q。想把画在纸上的指针逆时针转 32°，可以把每个待判断的点先反向旋转 32°，再检查它是否位于那枚永远朝上的原始指针中。这样只要写一次朝上的形状。ToNeedle 对应的两行正是这个逆变换。角度面板是度，三角函数用弧度，所以中间要有 radians。

原始指针用一个瘦菱形。取 t=q/半径。让 3.8×绝对横坐标加绝对纵坐标小于 0.79，横向比纵向贵 3.8 倍，于是只剩狭窄的横向宽度。t.x=0 时针尖在 0.79，t.y=0 时半宽约为 0.208。再按 q.y 的正负分红蓝。四个刻度仍用未旋转的 p，这就是外环不跟针转的原因。

![第 040 章实验初始状态](../../04-实验/帧/040.png)

[打开可调实验](../../04-实验/040.html)　将检查位置从中心向右移动。停在约 0.73 时读环的判定，再改角度。留意哪条形状转动，哪几个刻度始终不动。

## 5　让美术面板、程序变量和最终计算真正接上

完整文件中有三道连接。Properties 声明材质界面上能存储的属性。UnityPerMaterial 常量缓冲里列出 HLSL 要读的同名数据。最后，计算式必须真的使用它。只改了界面默认值、写了另一个拼法、某个中间变量最后没有参与输出，都会出现“能拖但不动”。

下面的 _Radius 是引擎和代码使用的名字，Disc radius 是给人看的名字。Range 给常规面板提供范围。脚本直接写入和资产迁移还需对关键输入做保护，所以除半径时保留一个小的下限。材质参数集中放在同一 UnityPerMaterial 缓冲，便于遵守 URP 的常量布局要求。多 Pass 文件还应保持需要一致的声明布局。

宏 SEAL_PAPER 在预处理阶段给一段固定表达式取名。它不会自动变成一个可调的颜色。若美术要换纸色，应改成 Color 属性和对应的向量字段。像 Fill 和 ToNeedle 这样有明确输入输出、被多次调用的计算，写成函数便于独立检验。宏替换缺少普通函数的类型边界，带表达式的宏还要格外注意括号和重复求值。

~~~hlsl
Shader "HarborBook/040-HarborSeal"
{
    Properties
    {
        _Radius ("Disc radius", Range(0.25,0.92)) = 0.73
        _Turn ("Needle degrees", Range(-180,180)) = 32
        _Width ("Line half width", Range(0.002,0.07)) = 0.02
        _Debug ("Debug step", Range(0,3)) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float _Radius;
                float _Turn;
                float _Width;
                float _Debug;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            #define SEAL_PAPER float3(0.96, 0.88, 0.71)

            float2 ToNeedle(float2 p,float degrees)
            {
                float a=radians(degrees);
                float s,c;
                sincos(a,s,c);
                return float2(c*p.x+s*p.y,-s*p.x+c*p.y);
            }

            float Fill(float d)
            {
                float w=max(fwidth(d),0.0001);
                return 1-smoothstep(-0.5*w,0.5*w,d);
            }

            half4 Frag(V i) : SV_Target
            {
                float2 p=2.0*i.uv-1.0;
                float2 q=ToNeedle(p,_Turn);
                float r=length(p);
                float ring=Fill(abs(r-_Radius)-_Width);
                float inner=Fill(abs(r-0.86*_Radius)-0.35*_Width);
                float2 t=q/max(_Radius,0.001);
                float needle=Fill(abs(t.x)*3.8+abs(t.y)-0.79);
                float hub=Fill(length(t)-0.085);
                float tick=Fill(max(min(abs(p.x),abs(p.y))-_Width,
                                    abs(r-_Radius)-0.13*_Radius));
                if (_Debug>2.5) return half4(needle,ring,hub,1);
                if (_Debug>1.5) return half4(r.rrr,1);
                if (_Debug>0.5) return half4(i.uv,0,1);
                float3 blue=float3(0.008,0.058,0.099);
                float3 red=float3(0.79,0.084,0.025);
                float3 col=lerp(SEAL_PAPER,blue,saturate(ring+inner+tick));
                col=lerp(col,lerp(blue,red,step(0,q.y)),needle);
                col=lerp(col,SEAL_PAPER,hub);
                return half4(col,1);
            }
            ENDHLSL
        }
    }
}
~~~

## 6　用三张中间结果代替猜测

把 Debug step 设 1，看 UV。设 2，看半径。设 3，看三种遮罩。第三张图里红是整根指针，绿是外环，蓝是轴心。轴心落在指针上，两色相加会出现品红。它代表同一位置同时通过两项检查。最终颜色由后面的混合顺序决定。

![红色指针、绿色环和叠在针心的蓝色小圆](../../05-资源/Shader/图/040-3.png)

排查例一，圆变成了左右两条对称带。先看半径灰图，若灰度只随横向变化，直接定位到 r 是否真的由两个分量求长度。排查例二，指针反向。把角度设 0，再设正 90°，红端应从朝上转到左侧。若界面设计师用的是从北顺时针增加的航向角，需要在数据交接时约定换号。别同时改坐标旋转、屏幕翻转和面板符号。

输出精度也要有目的。位置、距离、细线阈值、导数和累计相位用 float 起步。颜色在需要的动态范围和误差允许时可尝试 half。不同后端对 half 的处理可能不同，桌面看到相同结果不能证明移动端也一样。先拍很细的线、较大坐标和缓慢转动的对照，再在目标设备测画面和执行成本。不能由类型拼写直接推断节省的时间。

## 7　我把它改坏了三次

编写时用 Direct3D 11 的编译器逐个修改 HLSL 副本，保留编译输出。结果如下。不同平台的诊断编号与措辞可能变化，先学会看错误指向哪一行和哪个表达式。

|单独修改|本次结果|为什么|
|---|---|---|
|把调用中的 _Turn 拼成 _Angle|X3004，随后出现 X3013|找不到标识符，后面的调用也无法匹配|
|给 ToNeedle 只传 p|X3013|定义需要坐标和角度两个参数|
|把 float r=length(p) 写成 float r=p|X3206 警告，仍生成片元程序|向量被截短，剩下的单个分量没有半径含义|

先修第一条有依据的错误，再编译一次。第一种故障中第二条可能跟着消失。第三种最有教学价值，编译器接受了某种转换，和画面想表达的几何意义仍相距很远。这一处丢失的是纵向信息，盲目增加线宽无法修复。

本章提供的四张图用完整文件中的 HLSL 和 URP 头文件编译绘制。Unity 编辑器还要处理 ShaderLab、材质绑定、导入、变体和目标平台后端，这些要在工程中再核对。短版 Shader 是从空白起手的练习，先以本机控制台和 UV 图确认它。

碰到函数返回值拿不准，去 [A04 的实际读数](../../开始阅读.html#A04) 搜函数名。先用纸写下负坐标和刚好踩在阈值上的答案，再对照中间那一栏。

## 8　从照着写到自己能交

关闭参考代码，新建 MyCourseMark。只记住任务，把 UV、到中心的距离、随角度旋转的一枚细菱形、固定的环和刻度一项项恢复。要求增加一个“选中”参数。未选中时纸张和外环不变，针的红色变成低对比暖灰。选中时红端恢复，并通过形态或额外记号提供不依赖颜色的识别方式。

交付文件、四张中间输出、三组角度、两种显示尺寸、一条你亲手制造又修好的错误。向下一位美术说明哪些值用度、哪些用归一化半径、哪些只用于调试。若他能只用面板完成换向和选中状态检查，你已经把语言知识做成了一件别人能用的东西。

## 练到能交付

### 1　打通第一种颜色

从空文件完成短版，四角分别观察红、绿两个分量，截图并标出原点。

**检查**　能指出属性从顶点到片元经过哪个字段，并解释 UV 翻转时先查什么。

### 2　定点看数值

在 0.73 的环上取 p=(0.72,0)，线半宽 0.02。转动角度，再把 p 改为 (0.77,0)。

**检查**　前者属于外环，后者不属于。角度改变指针局部值，不改变两点到中心的距离。

### 3　破坏后恢复

复制一份文件，分别做拼错参数、少一个实参和向量被截短三种修改。

**检查**　保存第一条诊断和对应的单项恢复证据，能用半径灰图识别第三种故障。

### 4　独立交付

制作带选中记号的航标，测试 0、90、−90 度与 64、256 像素两档。

**检查**　四个刻度固定，指向可预测，缩小时仍可识别，禁用颜色后也能辨别是否选中。

## 合上书，再做一次

1. 正角 90°，半径 0.8，点 p=(−0.4,0)。它在指针里吗，哪一端，是否属于外环？
2. 美术要求画板边长从 100 增到 300 像素，环仍约 2 像素宽。两个半宽参数分别取多少？

## 继续核对

- [Unity 14 · URP 无光照着色器结构](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/writing-shaders-urp-basic-unlit-structure.html)
- [URP 14 · 常量缓冲和颜色](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/writing-shaders-urp-unlit-color.html)
- [Unity 2022.3 · ShaderLab 语法](https://docs.unity3d.com/2022.3/Documentation/Manual/SL-Reference.html)
- [Microsoft · HLSL 语义](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-semantics)
- [Microsoft · HLSL 数据类型](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-data-types)
- [Microsoft · HLSL 内置函数](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-intrinsic-functions)
- [Unity 2022.3 · 着色器数据精度](https://docs.unity3d.com/2022.3/Documentation/Manual/SL-DataTypesAndPrecision.html)
- [Microsoft · fwidth](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-fwidth)

---

[教学正文](../../01-教学正文/卷04-计算机图形学与-Shader-编程/040-Shader-编程语言.md)　·　[个人速查](../../02-个人速查/卷04-计算机图形学与-Shader-编程/040-Shader-编程语言.md)　·　[全书目录](../../全书目录.md)
