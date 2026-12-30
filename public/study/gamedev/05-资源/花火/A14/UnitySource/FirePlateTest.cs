// Unity 2022.3. D3D11, Linear, single offscreen target, no camera bindings.
// Assign a FirePlate.bytes TextAsset, the shader and compute shader.
// Profile the named A14 marker in a Development Player, not the whole Update.
using System;
using UnityEngine;
using UnityEngine.Rendering;

namespace HarborBook.Measure
{
    public sealed class FirePlateTest : MonoBehaviour
    {
        public enum Method { Direct, Separate, Linear, Half, Groups }
        public Method method = Method.Linear;
        public TextAsset plate;
        public Shader displayShader;
        public ComputeShader tiles;
        public bool showPreview = true;
        public bool runEveryFrame = true;

        const int Width = 1280, Height = 720;
        static readonly int Source = Shader.PropertyToID("_FireSource");
        static readonly int Shape = Shader.PropertyToID("_FireShape");
        static readonly int Output = Shader.PropertyToID("_FireOutput");
        static readonly int Soft = Shader.PropertyToID("_FireSoft");
        static readonly string[] Names = { "A14 Direct", "A14 Separate", "A14 Linear", "A14 Half", "A14 Groups" };

        int kernel;
        Material mat;
        MaterialPropertyBlock parameters;
        Texture2D input;
        RenderTexture final, horizontal, smallA, smallB, screen;
        CommandBuffer command;
        int previous = -1;

        public RenderTexture LinearBlur => final;
        public RenderTexture DisplayLight => screen;

        static RenderTexture Target(int width, int height, bool compute)
        {
            var target = new RenderTexture(width, height, 0, RenderTextureFormat.ARGBHalf, RenderTextureReadWrite.Linear)
            {
                filterMode=FilterMode.Bilinear, wrapMode=TextureWrapMode.Clamp, antiAliasing=1,
                useMipMap=false, autoGenerateMips=false, enableRandomWrite=compute
            };
            if (!target.Create()) {
                Destroy(target);
                throw new InvalidOperationException("Could not allocate RGBAHalf.");
            }
            return target;
        }
        void OnEnable()
        {
            if (SystemInfo.graphicsDeviceType!=GraphicsDeviceType.Direct3D11 ||
                QualitySettings.activeColorSpace!=ColorSpace.Linear || !SystemInfo.supportsComputeShaders ||
                !SystemInfo.SupportsRandomWriteOnRenderTextureFormat(RenderTextureFormat.ARGBHalf) ||
                !plate || !displayShader || !displayShader.isSupported || !tiles)
            {
                Debug.LogError("A14 needs D3D11, Linear, RGBAHalf UAV, the plate and both shaders.", this);
                enabled=false;
                return;
            }
            byte[] data = plate.bytes;
            if (data.Length!=Width*Height*8) {
                Debug.LogError("Use the raw FirePlate.bytes for 1280 x 720, not a PNG or the compressed file.",this);
                enabled=false;
                return;
            }
            try {
                mat=new Material(displayShader);
                if (mat.passCount!=10) throw new InvalidOperationException("Expected FirePlate shader.");
                kernel=tiles.FindKernel("Groups");
                parameters=new MaterialPropertyBlock();
                input=new Texture2D(Width,Height,TextureFormat.RGBAHalf,false,true) {
                    wrapMode=TextureWrapMode.Clamp, filterMode=FilterMode.Bilinear
                };
                input.LoadRawTextureData(data);
                input.Apply(false,true);
                final=Target(Width,Height,true);
                horizontal=Target(Width,Height,false);
                smallA=Target(Width/2,Height/2,false);
                smallB=Target(Width/2,Height/2,false);
                screen=Target(Width,Height,false);
                command=new CommandBuffer { name="A14 FirePlate" };
                previous=-1;
            } catch (Exception err) {
                Debug.LogException(err,this);
                enabled=false;
            }
        }
        static Vector4 Dims(Texture tex) => new Vector4(tex.width,tex.height,1f/tex.width,1f/tex.height);

        void Draw(int pass,Texture from,RenderTexture to)
        {
            parameters.Clear();
            parameters.SetTexture(Source,from);
            parameters.SetVector(Shape,Dims(from));
            if(pass==9)parameters.SetTexture(Soft,final);
            command.SetRenderTarget(to,RenderBufferLoadAction.DontCare,RenderBufferStoreAction.Store);
            command.SetViewport(new Rect(0,0,to.width,to.height));
            command.DrawProcedural(Matrix4x4.identity,mat,pass,MeshTopology.Triangles,3,1,parameters);
        }

        void Update()
        {
            if (command==null || (!runEveryFrame && previous==(int)method)) return;
            if ((uint)method >= (uint)Names.Length) return;
            previous=(int)method;
            command.Clear();
            string marker=Names[(int)method];
            command.BeginSample(marker);
            switch (method) {
                case Method.Direct: Draw(0,input,final); break;
                case Method.Separate: Draw(1,input,horizontal); Draw(2,horizontal,final); break;
                case Method.Linear: Draw(3,input,horizontal); Draw(4,horizontal,final); break;
                case Method.Half:
                    Draw(5,input,smallA);
                    Draw(6,smallA,smallB);
                    Draw(7,smallB,smallA);
                    Draw(8,smallA,final);
                    break;
                case Method.Groups:
                    command.SetComputeVectorParam(tiles,Shape,Dims(input));
                    command.SetComputeTextureParam(tiles,kernel,Source,input);
                    command.SetComputeTextureParam(tiles,kernel,Output,final);
                    command.DispatchCompute(tiles,kernel,(Width+15)/16,(Height+15)/16,1);
                    break;
            }
            command.EndSample(marker);
            Draw(9,input,screen);
            Graphics.ExecuteCommandBuffer(command);
        }
        void OnGUI()
        {
            if(!showPreview || !screen || Event.current.type!=EventType.Repaint)return;
            float k=Mathf.Min(Screen.width/(float)Width,Screen.height/(float)Height);
            var dst=new Rect((Screen.width-Width*k)*.5f,(Screen.height-Height*k)*.5f,Width*k,Height*k);
            GUI.DrawTexture(dst,screen,ScaleMode.StretchToFill,false);
        }
        static void Free(ref RenderTexture t)
        {
            if(t){t.Release();Destroy(t);}
            t=null;
        }
        void OnDisable()
        {
            if (command!=null) command.Release();
            command=null;
            Free(ref screen);
            Free(ref smallB);
            Free(ref smallA);
            Free(ref horizontal);
            Free(ref final);
            if(mat)Destroy(mat);
            if(input)Destroy(input);
            mat=null;
            input=null;
        }
    }
}
