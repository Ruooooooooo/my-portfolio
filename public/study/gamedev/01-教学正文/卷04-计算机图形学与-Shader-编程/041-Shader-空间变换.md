# 041　Shader 空间变换

卷 04　计算机图形学与 Shader 编程　/　教学正文

**本章问题**　想给码头刷一条海拔一米的潮痕。为什么贴在屏幕上的线会随镜头跑？手里只有屏幕位置和一张深度图，能找回被拍到的世界坐标吗？

**交付**　一个 URP 深度观察材质、一份世界坐标对照探针、三组相机位置与两种深度方向的往返计算。。

**先修**　014 三维空间变换　·　016 摄像机数学　·　039 几何处理与光栅化　·　040 Shader 编程语言

**检索词**　模型、世界、观察、裁剪、屏幕空间、深度重建、Reversed Z

## 1　先把需求中的“一米”放到正确的地方

在石柱旁标一条潮线。摄像机向上抬，潮线要留在石柱上。搬走柱子，另一根放到原地，同样高度应出现同一条线。把石柱拉长两倍，旧潮线也不该跟着升到两米。

先试两个便宜办法。用柱子的 UV 纵坐标画横线，拉长模型，它跟着变高。用屏幕 y 小于一半把下半屏染蓝，抬起相机，整条线扫过了石柱。两种方法都能画出横线，失败的原因是参照物选错。这里把世界原点所在水平面当海拔零点，向上的轴为 Y，约定一个世界单位代表一米。我们要判断的是**被相机看见的那一点，其世界 y 是否超过 1**。

如果自己正在画石柱，顶点阶段就能把对象位置变换到世界，再把世界位置传给片元。可码头还有旧模型、箱子、墙、桥和地面。想对已经画好的不透明场景统一做一次标高检查，手里往往只有屏幕一张图。颜色相同的两块灰石可能前后差十几米，还需要另一份信息。

## 2　顺着一个石柱顶点走完五个空间

模型作者把石柱的底端设为对象原点，一点在本地坐标 (0,0.5,0)。把柱子沿 y 放大两倍，再把底端放在世界 y=0.3 的台阶上。这一点的世界 y=0.5×2+0.3=1.3。模型坐标回答“在这根柱子哪儿”，世界坐标回答“在整个港口哪儿”。

相机也在世界中。把世界点换到以相机为参照的坐标系，得到观察空间位置。相机上移，点相对于相机的高度变小，世界高度依然是 1.3。接着投影矩阵将观察位置变成齐次裁剪位置，经过可见范围处理和除以 w，得到规范化设备坐标。最后映射到实际绘制目标的像素格。

在本文采用的列向量记法里，给局部点后面补 1，先乘 M，再乘 V，最后乘 P。即 clip=P×V×M×local。HLSL 的 mul(M,p) 这一写法表示矩阵作用在右侧的向量上。乘法次序与内存里按行还是按列存储属于不同问题。URP 里优先使用对应辅助函数，避免自己混用不同的矩阵约定。

如果只想回到世界，逆转投影和观察两步即可，因为 M 早已把每个模型送进统一的世界。不需要知道点来自哪一根柱子。若想继续回到对象空间，还得知道它属于哪一个对象和该对象的逆矩阵。

## 3　屏幕坐标为什么还缺一个数

想象从相机穿过屏幕上的一颗像素，向前发一条细线。线上 2 米处放一枚小扣子，20 米处放一个大圆盘，它们都可能投到相同的像素。给定横向和纵向只能确定这条视线，找不到本次真正画在前面的东西。

深度缓冲保存了参与深度写入的表面在这一采样位置的深度值。配合正确的相机和投影约定，就可以解回位置。这里先分清三个量。沿相机前方量出的正距离叫眼空间深度 d。相机到点的直线长度还包含横向偏移。设备直接存下的数 raw 通常经过投影映射，常在 0 到 1 之间。

举例，相机前方 4 米、右侧 3 米，直线距离 5 米，眼深是 4 米。拿 5 去比较正前方的 4 米墙面，会把同一面墙上的边角看成更远。因此先搞清你在实现球形距离雾、相机前方的切片，还是硬件深度判断。

## 4　深度图为什么几乎一片白，换个后端又几乎全黑

为便于手算，取普通有限远透视投影，眼深 d 为正，近面 n=0.3，远面 f=300。投影在深度方向做一次线性组合，再用与 d 成比例的 w 去除，结果可以写成 A+B/d。先规定传统映射在近面为 0、远面为 1。代入两个端点得到 A+B/n=0、A+B/f=1。消掉 A，得到 B=−fn/(f−n)，再得 A=f/(f−n)。

> 常规设备深度 z = f/(f−n) − fn/((f−n)d)  
> 正眼深 d = fn / (f−z(f−n))

只要把 d=3 代入，z 就约为 0.9009。到 30 米时约为 0.9910。场景纵深多走 27 米，灰度数值只变了约 0.09。画面大部分接近白色，恰好符合这个映射。反向深度 Reversed Z 将近面放到高值、远面放到低值。在这组匹配的有限远投影下，反向值可以写成 1−z，刚才两点约为 0.0991 与 0.0090。

![第 041 章实验初始状态](../../04-实验/帧/041.png)

[打开可调实验](../../04-实验/041.html)　先把眼深设 3 米，再向 30 米移动。切换深度方向时观察下方设备读数，检查还原出来的米数应不应改变。横轴按真实距离等距。

对浮点深度，靠近零处的可表示数通常更密。让远景落在零附近，能部分抵消透视带来的远处精度损失。若用的是均匀间距的定点深度，只把顺序翻过来，并不会凭空增加可区分的层数。正交投影的深度通常随眼深线性变化，也不能照搬上面含倒数的公式。

~~~javascript
// 可运行。正向和反向都还原成正眼深，检查从近到远的端点。
const n=.3,f=300
for (const d of [n,1,3,30,150,f]) {
  const z=f/(f-n)-f*n/((f-n)*d)
  for (const reverse of [false,true]) {
    const raw=reverse?1-z:z
    const forward=reverse?1-raw:raw
    const result=f*n/(f-forward*(f-n))
    console.assert(Math.abs(result-d)<1e-8,'还原失败')
    console.log(d,reverse?'反向':'常规',raw.toFixed(7),result.toFixed(5))
  }
}
~~~

[取用算例 041-1.js](../../05-资源/算例/041-1.js)　·　默认输入的运行结果

~~~text
0.3 常规 0.0000000 0.30000
0.3 反向 1.0000000 0.30000
1 常规 0.7007007 1.00000
1 反向 0.2992993 1.00000
3 常规 0.9009009 3.00000
3 反向 0.0990991 3.00000
30 常规 0.9909910 30.00000
30 反向 0.0090090 30.00000
150 常规 0.9989990 150.00000
150 反向 0.0010010 150.00000
300 常规 1.0000000 300.00000
300 反向 0.0000000 300.00000
~~~

这段反向处理只为把教学数字变回同一份手算式。真实矩阵若已经包含反向映射，送入逆矩阵前再做一次 1−raw 就会把方向翻错。

想实际看看“墙在前方几米”和“这块砖离我几米”何时会分开，打开[《听山》里的第三把尺子](../../开始阅读.html#A20)。前两种测量可以直接在湖上试，第三种有一块能放进 URP 的红牌。

## 5　把深度和屏幕点合起来

先还原横纵位置。以左下为原点的简化视口中，将 0 到 1 的 uv 乘 2 减 1，就得到了 −1 到 1 的横纵坐标。深度也要按当前图形接口的裁剪深度约定还原。若刚才的目标处在规范化位置 (x,y,z)，把 (x,y,z,1) 乘上 VP 的逆矩阵，得到一组齐次数 (X,Y,Z,W)。最后再取 (X/W,Y/W,Z/W)。

为什么还要除一次？投影除法曾经把原本的整组数一起缩放到 w=1。逆矩阵只逆转线性变换，保留了共同的比例因子。假如得到 (2,3,5,0.5)，实际世界点是 (4,6,10)。若 W 接近 0，可能在看无限远方向或无效样本，直接强行相除容易得到极大的错误位置。

URP 提供 ComputeWorldSpacePosition。它接收合适的屏幕坐标、约定匹配的设备深度和逆观察投影矩阵，内部完成坐标转换与齐次处理。用它时不要再手动把 uv 改到 −1 到 1，或者把返回的三维世界位置再除一次。下方代码用 _ScaledScreenParams 得到当前渲染目标尺度，启用反向深度的路径直接用 raw。另一分支借 UNITY_NEAR_CLIP_VALUE 处理近裁剪值差异。

## 6　在 URP 工程做一扇观察窗

启用当前 URP 资产或相机需要的 Depth Texture。放一块不透明地面、两只 Cube 和一根柱子。让某个大立方体从 y=0 横跨到 y=3。相机正常观察它们。在相机前面另放一个能看见的 Quad，删掉这个观察板自带的 Collider。给它赋 [041-PierDepth.shader](../../05-资源/Shader/041-PierDepth.shader) 创建的材质。

这块板排在不透明物体之后，ZWrite Off 使它不再改写场景深度，ZTest Always 方便在板覆盖处看到之前的结果。它只用透明队列安排时机，当前输出会直接覆盖该区域。调到板只盖住半边屏幕，另一半保留原景，便于比较。先保持单相机、无 XR、无相机堆叠和简单渲染比例。

~~~hlsl
Shader "HarborBook/041-PierDepth"
{
    Properties
    {
        [Enum(Device,0,WorldCells,1,Height,2)] _Mode("Display", Float) = 1
        _Metres("World Cell Size", Range(0.1,5)) = 1
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "Queue"="Transparent"
               "RenderType"="Transparent" }
        Pass
        {
            Name "InspectOpaqueDepth"
            Tags { "LightMode"="SRPDefaultUnlit" }
            Cull Off
            ZWrite Off
            ZTest Always
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float _Mode;
                float _Metres;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; };
            V Vert(float3 p : POSITION)
            {
                V o;
                o.pos=TransformObjectToHClip(p);
                return o;
            }

            half4 Frag(V i) : SV_Target
            {
                float2 uv=i.pos.xy/_ScaledScreenParams.xy;
                float raw=SampleSceneDepth(uv);
                if (_Mode<0.5) return half4(raw.xxx,1);
                #if UNITY_REVERSED_Z
                    if (raw<=0.000001) return half4(0.01,0.02,0.04,1);
                    float z=raw;
                #else
                    if (raw>=0.999999) return half4(0.01,0.02,0.04,1);
                    float z=lerp(UNITY_NEAR_CLIP_VALUE,1.0,raw);
                #endif
                float3 ws=ComputeWorldSpacePosition(uv,z,UNITY_MATRIX_I_VP);
                float size=max(0.001,_Metres);
                if (_Mode>1.5)
                {
                    float side=smoothstep(-0.04,0.04,ws.y-size);
                    return half4(lerp(float3(0.012,0.09,0.16),
                                      float3(1.0,0.32,0.09),side),1);
                }
                float3 cell=floor(ws/size);
                float odd=frac((cell.x+cell.y+cell.z)*0.5)*2;
                return half4(lerp(float3(0.02,0.09,0.18),
                                  float3(0.96,0.7,0.36),odd),1);
            }
            ENDHLSL
        }
    }
}
~~~

Display 选 Device，先确认确实存在深度变化。天空背景接近深度清除值，后两种模式把它染成深蓝。本章用小阈值排除远端背景，也可能把极接近远面的真实表面一起排除。再选 WorldCells。把世界位置除以格子大小并向下取整，三个格号相加，奇偶交错显示蓝与黄。移动相机，同一块石头上的格子应贴在同一世界位置。

最后选 Height，World Cell Size 在这个模式下复用为标高，设为 1。高处切到橙色，低处为蓝色。让模型单独升高，颜色边界应沿世界一米处切过它。换到斜视镜头，观察水平面在画面里可以倾斜，在世界里依旧是同一高度。换成普通透明玻璃，可能看见背后的石墙深度。先查玻璃有没有写进这张相机深度纹理。

## 7　用另一条路径做独立检查

单靠“看起来粘住了”不足以确认一米的位置正确。把 [DepthWitness.cs](../../05-资源/Unity/041/DepthWitness.cs) 挂在相机上，给被测 Cube 保留与显示表面一致的 Box Collider，标尺设 1。观察板没有碰撞体。先让相机中心对准一个远离格子边界的实体表面，在组件菜单执行 Measure Witness。

~~~csharp
using UnityEngine;

[RequireComponent(typeof(Camera))]
public sealed class DepthWitness : MonoBehaviour
{
    [SerializeField] Vector2 uv = new Vector2(.5f,.5f);
    [SerializeField, Min(.001f)] float cellSize = 1f;
    [SerializeField] LayerMask layers = ~0;

    [ContextMenu("Measure Witness")]
    void Measure()
    {
        var cam = GetComponent<Camera>();
        var ray = cam.ViewportPointToRay(new Vector3(uv.x, uv.y, 0));
        Physics.SyncTransforms();
        if (!Physics.Raycast(ray, out RaycastHit hit, cam.farClipPlane * 4f,
                             layers, QueryTriggerInteraction.Ignore))
        {
            Debug.Log("No collider", this);
            return;
        }
        Vector3 v = cam.WorldToViewportPoint(hit.point);
        float length = Vector3.Distance(cam.transform.position, hit.point);
        float z = v.z;
        if (z < cam.nearClipPlane || z > cam.farClipPlane)
        {
            Debug.Log("Outside clip planes", this);
            return;
        }
        Vector3Int cell = Vector3Int.FloorToInt(hit.point / Mathf.Max(.001f, cellSize));
        int odd = (cell.x + cell.y + cell.z) & 1;
        Debug.Log($"hit={hit.collider.name} world={hit.point.ToString("F4")} " +
                  $"viewDepth={z:F5} length={length:F5} " +
                  $"cell={cell} odd={odd}", this);
    }
}
~~~

这段脚本从相机视口射线找到碰撞点，计算它属于哪个世界格，并分别打印眼深与直线长度。odd=1 对应暖色格。若命中位置为 (1.2,0.8,−0.3)，向下取整是 (1,0,−1)，和为 0，应显示蓝格。负坐标正是测试向下取整与直接截断差异的好地方。

把相机向右平移，再次对准相同位置。比较格子、标高和眼深。若不一致，先确认射线瞄准了正在显示的表面，检查 Collider 与渲染网格是否一致，再看透明层、相机堆叠、坐标翻转、深度来源和精度。射线穿过的像素边缘、抗锯齿覆盖及时间抖动也会使两条路径难以完全一致，先挑几何内部的点。

## 8　最后把工具改成真正的潮痕

将 Height 分支里世界高度与标高之差取绝对值。接近零时画一圈浅黄，离开 0.06 米后完全消退。在差值上叠加随水平世界坐标变化的小起伏，确定起伏也是米制。先只做 0.02 米幅度，沿同一面墙量出上沿和下沿。若美术要求线在远处仍有一个像素宽，就要决定何时从真实世界宽度过渡到屏幕可读宽度。

本章的 HLSL 顶点、片元和 C# 文件做过独立编译。真实深度纹理的产生时机、平台方向与射线命中需要在目标工程中联调。交付时给一张相机条件表、两张对照图、三个点的预测与实测和一次不一致的解释。能说清手中的深度究竟来自哪个相机、哪个时刻、哪些表面，才有资格用它做下一步交互。

## 练到能交付

### 1　走一次正变换

台阶高 0.3，柱子沿 Y 放大 2 倍。本地 y 为 0.35 与 0.5 的点各在何处？

**检查**　世界高度分别为 1.0 和 1.3。移动相机不会改变它们的世界值。

### 2　手算深度

n=0.3、f=300，分别算 d=3 与 d=30 的两个方向，再用代码还原。

**检查**　常规约为 0.90090、0.99099。反向与其互补，恢复眼深不变。

### 3　独立测点

先只用不透明立方体，在三个镜头位置比较 WorldCells 与探针。加入一个位于负坐标的表面。

**检查**　逐点记录世界坐标、奇偶性和实际颜色，出现差异要区分碰撞几何、可见表面和深度路径。

### 4　潮痕交付

在一米处实现半宽 0.06 米的潮线，再给半宽加一个可控参数，测试平移和缩放。

**检查**　相机运动不会拖走潮线。改变石柱缩放时，世界高度和标线宽度仍可量出。说明透明表面限制。

## 合上书，再做一次

1. 某点在观察空间右 6 米、前 8 米。若程序用相机到点的直线长度与 9 米比较，它会怎样分类？采用眼深又怎样？
2. 两点的真实眼深分别是 4 米和 40 米。均匀定点深度下，同一台普通透视相机的局部眼深分辨间隔约相差多少？
3. 世界点为 (−0.2,1.7,−1.1)，格长一米。该示例应该画哪种格，切到一米高度模式又是哪种颜色？

## 继续核对

- [URP 14 · 从深度重建世界位置](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/writing-shaders-urp-reconstruct-world-position.html)
- [Unity 2022.3 · 深度与平台差异](https://docs.unity3d.com/2022.3/Documentation/Manual/SL-PlatformDifferences.html)
- [NVIDIA · 深度精度可视化](https://developer.nvidia.com/blog/visualizing-depth-precision/)
- [Unity 14 · URP 无光照着色器结构](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/writing-shaders-urp-basic-unlit-structure.html)

---

[个人速查](../../02-个人速查/卷04-计算机图形学与-Shader-编程/041-Shader-空间变换.md)　·　[AI教师](../../03-AI教师/卷04-计算机图形学与-Shader-编程/041-Shader-空间变换.md)　·　[全书目录](../../全书目录.md)
