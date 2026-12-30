// Unity 2022.3 + Core RP / URP 14.0.12.
// A separate two-pass RenderGraph for a texture card. Does not replace or access the URP camera colour.
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;
using UnityEngine.Experimental.Rendering.RenderGraphModule;

namespace HarborBook.Pipeline
{
    [DisallowMultipleComponent, RequireComponent(typeof(Camera))]
    public sealed class PostmarkGraph : MonoBehaviour
    {
        public Texture2D card;
        public RenderTexture output;
        public Shader postmark;
        [Range(0,1)] public float strength = .76f;
        [Range(0,3)] public int view;
        [Range(.5f,3)] public float linePixels = 1;

        RenderGraph graph;
        Material effect;
        Camera owner;
        RTHandle src, dst;
        Texture2D connectedCard;
        RenderTexture connectedOutput;
        Shader connectedShader;
        int renderedFrame = -1;

        sealed class Data
        {
            public TextureHandle input;
            public Material mat;
            public Vector4 settings;
        }
        void OnEnable()
        {
            owner = GetComponent<Camera>();
            renderedFrame = -1;
            RenderPipelineManager.beginCameraRendering += BeforeCamera;
        }
        void OnDisable()
        {
            RenderPipelineManager.beginCameraRendering -= BeforeCamera;
            Release();
        }
        void Release()
        {
            graph?.Cleanup();
            graph = null;
            src?.Release();
            src = null;
            dst?.Release();
            dst = null;
            CoreUtils.Destroy(effect);
            effect = null;
        }
        bool Ready()
        {
            if (!card || !output || !postmark || !postmark.isSupported ||
                output.antiAliasing!=1 || output.width!=card.width || output.height!=card.height ||
                output.dimension!=TextureDimension.Tex2D || output.useDynamicScale ||
                output.depth!=0 || output.useMipMap || output.memorylessMode!=RenderTextureMemoryless.None)
                return false;
            if (graph==null || card!=connectedCard || output!=connectedOutput || postmark!=connectedShader)
            {
                Release();
                graph = new RenderGraph("Harbor 113");
                connectedCard=card;
                connectedOutput=output;
                connectedShader=postmark;
                src=RTHandles.Alloc((Texture)card);
                // Wrap as a non-owning texture identifier. The output asset belongs to the user.
                dst=RTHandles.Alloc(new RenderTargetIdentifier(output),name:"113 external print");
                effect=CoreUtils.CreateEngineMaterial(postmark);
            }
            return output.IsCreated() || output.Create();
        }
        static void Stamp(Data data,RenderGraphContext ctx)
        {
            data.mat.SetVector("_Stamp",data.settings);
            Blitter.BlitTexture(ctx.cmd,(RTHandle)data.input,new Vector4(1,1,0,0),data.mat,0);
        }
        static void Store(Data data,RenderGraphContext ctx)
        {
            Blitter.BlitTexture(ctx.cmd,(RTHandle)data.input,new Vector4(1,1,0,0),0,false);
        }
        void Record()
        {
            var input=graph.ImportTexture(src);
            var target=graph.ImportTexture(dst);
            var temp=graph.CreateTexture(new TextureDesc(card.width,card.height)
            {
                colorFormat=GraphicsFormat.R16G16B16A16_SFloat,
                name="113 Temp Ink",filterMode=FilterMode.Bilinear,wrapMode=TextureWrapMode.Clamp
            });
            using (var p=graph.AddRenderPass<Data>("113 Stamp",out var data))
            {
                data.input=p.ReadTexture(input);
                data.mat=effect;
                data.settings=new Vector4(strength,view,linePixels,0);
                temp=p.UseColorBuffer(temp,0);
                p.SetRenderFunc<Data>(Stamp);
            }
            using (var p=graph.AddRenderPass<Data>("113 Store",out var data))
            {
                data.input=p.ReadTexture(temp);
                data.mat=null;
                p.UseColorBuffer(target,0);
                p.SetRenderFunc<Data>(Store);
            }
        }
        void BeforeCamera(ScriptableRenderContext context,Camera camera)
        {
            if (camera!=owner || Time.frameCount==renderedFrame || !Ready()) return;
            renderedFrame=Time.frameCount;
            var cmd=CommandBufferPool.Get();
            try
            {
                var args = new RenderGraphParameters
                {
                    executionName="Harbor 113",
                    currentFrameIndex=renderedFrame,
                    scriptableRenderContext=context,commandBuffer=cmd
                };
                using(graph.RecordAndExecute(args)) { Record(); }
                context.ExecuteCommandBuffer(cmd);
                cmd.Clear();
            }
            finally
            {
                CommandBufferPool.Release(cmd);
                graph.EndFrame();
            }
        }
    }
}
