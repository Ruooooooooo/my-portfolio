using UnityEngine;
using UnityEngine.Rendering;

namespace HarborBook.Measure
{
    // Assign 120-Lane.compute on an empty GameObject in a 2022.3 test scene.
    // Do not time resource creation. Capture the named command sample after warm-up.
    public sealed class MeasureLanes : MonoBehaviour
    {
        public ComputeShader kernel;
        [Range(0,2)] public int mapping;
        [Range(1,32)] public int repetitions=8;
        public RenderTexture Result => output;
        Texture2D input;
        RenderTexture output;
        CommandBuffer work;
        ComputeShader bound;
        int entry;
        readonly string[] names={"Map / adjacent","Map / stride32","Map / transpose"};

        void OnEnable()
        {
            if(!kernel||!SystemInfo.supportsComputeShaders
                ||!SystemInfo.SupportsTextureFormat(TextureFormat.RGBAFloat)
                ||!SystemInfo.SupportsRandomWriteOnRenderTextureFormat(RenderTextureFormat.ARGBFloat))
            { Debug.LogWarning("Assign the compute asset on a device supporting RGBA32F load and UAV writes.");enabled=false;return; }
            bound=kernel;
            entry=bound.FindKernel("MapHarbor");
            input=new Texture2D(128,128,TextureFormat.RGBAFloat,false,true);
            var pixels=new Color[128*128];
            for(int i=0;i<pixels.Length;i++){
                int x=i%128,y=i/128;
                pixels[i]=new Color(x/128f,y/128f,y>=64?1f:0f,(x%8)/8f);
            }
            input.SetPixelData(pixels,0);input.Apply(false,true);
            output=new RenderTexture(128,128,0,RenderTextureFormat.ARGBFloat,RenderTextureReadWrite.Linear)
                {enableRandomWrite=true,useMipMap=false,name="Port 120 Output"};
            if(!output.Create()){Debug.LogError("Output creation failed.");enabled=false;return;}
            work=new CommandBuffer {name="Harbor / lane test"};
        }

        void Update()
        {
            if(work==null||!bound||!output||!output.IsCreated())return;
            int index=Mathf.Clamp(mapping,0,2);
            work.Clear();
            work.SetComputeVectorParam(bound,"_Opt",new Vector4(index,0,0,0));
            work.SetComputeTextureParam(bound,entry,"_Input",input);
            work.SetComputeTextureParam(bound,entry,"_Output",output);
            work.BeginSample(names[index]);
            for(int i=0;i<Mathf.Clamp(repetitions,1,32);i++)work.DispatchCompute(bound,entry,256,1,1);
            work.EndSample(names[index]);
            Graphics.ExecuteCommandBuffer(work);
        }

        void OnDisable()
        {
            work?.Release();work=null;
            if(output){output.Release();Destroy(output);}
            if(input)Destroy(input);
            bound=null;
        }
    }
}
