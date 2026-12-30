// Unity 2022.3 / URP 14. Non-XR, Base Game camera, no stack, no MSAA.
// Add this feature to Universal Renderer Data. Assign HarborBook/112-Postmark.
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace HarborBook.Pipeline
{
    public sealed class PostmarkFeature : ScriptableRendererFeature
    {
        [SerializeField] Shader shader = null;
        [SerializeField, Range(0,1)] float strength = .76f;
        [SerializeField, Range(0,3)] int view = 0;
        [SerializeField, Range(.5f,3)] float linePixels = 1;
        Material effect;
        StampPass stamp;

        public override void Create()
        {
            ReleaseOwnResources();
            if (shader == null || !shader.isSupported) return;
            effect = CoreUtils.CreateEngineMaterial(shader);
            stamp = new StampPass(effect);
        }

        bool Eligible(in CameraData data)
        {
            return stamp != null && effect != null
                && data.cameraType == CameraType.Game
                && data.renderType == CameraRenderType.Base && data.resolveFinalTarget
                && data.cameraTargetDescriptor.msaaSamples == 1
                && !data.camera.stereoEnabled;
        }

        public override void AddRenderPasses(ScriptableRenderer renderer, ref RenderingData renderingData)
        {
            if (!Eligible(renderingData.cameraData)) return;
            // Ask URP for readable colour before target allocation. May introduce a CopyColor pass.
            stamp.ConfigureInput(ScriptableRenderPassInput.Color);
            renderer.EnqueuePass(stamp);
        }

        public override void SetupRenderPasses(ScriptableRenderer renderer, in RenderingData renderingData)
        {
            if (!Eligible(renderingData.cameraData)) return;
            stamp.Bind(renderer.cameraColorTargetHandle, strength, view, linePixels);
        }

        void ReleaseOwnResources()
        {
            stamp?.Free();
            stamp = null;
            CoreUtils.Destroy(effect);
            effect = null;
        }

        protected override void Dispose(bool disposing) => ReleaseOwnResources();

        sealed class StampPass : ScriptableRenderPass
        {
            static readonly int Settings = Shader.PropertyToID("_Stamp");
            static readonly ProfilingSampler Profile = new ProfilingSampler("112 Postmark");
            readonly Material material;
            RTHandle source; // borrowed; never release this
            RTHandle scratch;
            Vector4 parameters;

            public StampPass(Material mat)
            {
                material = mat;
                renderPassEvent = RenderPassEvent.BeforeRenderingPostProcessing;
            }
            public void Bind(RTHandle camera, float amount, int view, float pixels)
            {
                source = camera;
                parameters = new Vector4(amount,view,pixels,0);
            }
            public override void OnCameraSetup(CommandBuffer cmd, ref RenderingData data)
            {
                var d = data.cameraData.cameraTargetDescriptor;
                d.depthBufferBits = 0;
                d.msaaSamples = 1;
                d.bindMS = false;
                d.useMipMap = false;
                d.autoGenerateMips = false;
                d.memoryless = RenderTextureMemoryless.None;
                RenderingUtils.ReAllocateIfNeeded(ref scratch,d,
                    FilterMode.Bilinear,TextureWrapMode.Clamp,name:"_Harbor112Scratch");
                ConfigureTarget(source);
            }
            public override void Execute(ScriptableRenderContext context, ref RenderingData data)
            {
                if (source == null || source.rt == null || scratch == null || !material) return;
                var cmd = CommandBufferPool.Get();
                try
                {
                    using (new ProfilingScope(cmd,Profile))
                    {
                        material.SetVector(Settings,parameters);
                        Blitter.BlitCameraTexture(cmd,source,scratch,material,0);
                        Blitter.BlitCameraTexture(cmd,scratch,source);
                    }
                    context.ExecuteCommandBuffer(cmd);
                }
                finally { CommandBufferPool.Release(cmd); }
            }
            public override void OnCameraCleanup(CommandBuffer cmd) { source = null; }
            public void Free() { scratch?.Release(); scratch = null; source = null; }
        }
    }
}
