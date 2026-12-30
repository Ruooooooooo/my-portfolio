// Unity 2022.3. Standalone practice project only.
// Full-screen cameras with their own clear. No stacking / XR / shadows / SRP batcher.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace HarborBook.Port
{
    [CreateAssetMenu(menuName="Harbor Book/P14/Port Pipeline",fileName="PortPipeline")]
    public sealed class PortPipelineAsset : RenderPipelineAsset
    {
        public Color water = new Color(.035f,.11f,.18f,1);
        public bool paintGlass = true;
        public bool reverseGlassSort;
        [Range(0,2)] public int inspect;
        protected override RenderPipeline CreatePipeline() => new PortPipeline(this);
    }

    sealed class PortPipeline : RenderPipeline
    {
        readonly PortPipelineAsset asset;
        static readonly ShaderTagId Port = new ShaderTagId("HarborPort");
        static readonly int Inspect = Shader.PropertyToID("_HarborView");
        internal PortPipeline(PortPipelineAsset source) { asset = source; }

        protected override void Render(ScriptableRenderContext ctx,Camera[] cameras)
        {
            BeginFrameRendering(ctx,cameras);
            try { foreach(var camera in cameras) RenderOne(ctx,camera); }
            finally { EndFrameRendering(ctx,cameras); }
        }

        void RenderOne(ScriptableRenderContext ctx,Camera cam)
        {
            if(!cam || !cam.TryGetCullingParameters(out var parameters))return;
            BeginCameraRendering(ctx,cam);
            try
            {
                var visible=ctx.Cull(ref parameters);
                ctx.SetupCameraProperties(cam);
                var commands=CommandBufferPool.Get("Port / clear and inspect");
                try
                {
                    if(cam.targetTexture)
                        commands.SetRenderTarget(cam.targetTexture);
                    else
                        commands.SetRenderTarget(BuiltinRenderTextureType.CameraTarget);
                    Color c=asset.water;
                    if(QualitySettings.activeColorSpace==ColorSpace.Linear)c=c.linear;
                    commands.ClearRenderTarget(true,true,c);
                    commands.SetGlobalFloat(Inspect,asset.inspect);
                    ctx.ExecuteCommandBuffer(commands);
                }
                finally { CommandBufferPool.Release(commands); }
                Group(ctx,cam,visible,RenderQueueRange.opaque,SortingCriteria.CommonOpaque);
                if(asset.paintGlass)
                    Group(ctx,cam,visible,RenderQueueRange.transparent,
                            asset.reverseGlassSort ? SortingCriteria.CommonOpaque : SortingCriteria.CommonTransparent);
                ctx.Submit();
            }
            finally { EndCameraRendering(ctx,cam); }
        }

        static void Group(ScriptableRenderContext ctx,Camera cam,CullingResults visible,
                          RenderQueueRange range,SortingCriteria order)
        {
            var sort=new SortingSettings(cam){ criteria=order };
            var draw=new DrawingSettings(Port,sort)
            {
                enableInstancing=false, enableDynamicBatching=false, perObjectData=PerObjectData.None
            };
            var filter=new FilteringSettings(range,cam.cullingMask);
            ctx.DrawRenderers(visible,ref draw,ref filter);
        }
    }
}
