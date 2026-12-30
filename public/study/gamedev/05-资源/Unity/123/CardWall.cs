// Unity 2022.3, URP 14. Enable instancing on a material using HarborBook/123-LanternCard.
// For this comparison use one orthographic Game camera with the matching component.
using UnityEngine;
using UnityEngine.Rendering;
using Unity.Profiling;

namespace HarborBook.Measure
{
    [RequireComponent(typeof(Camera))]
    public sealed class CardWall : MonoBehaviour
    {
        public Material card;
        public enum Submit { PerCard, PerLayer, Whole }
        public Submit mode;
        public bool nearFirst;
        public bool configureCamera=true;
        Mesh rect;
        Camera view;
        Matrix4x4[] front,back;
        static readonly ProfilerMarker Marker=new ProfilerMarker("Port.CardWall.Submit");

        void OnEnable()
        {
            view=GetComponent<Camera>();
            if(configureCamera){
                view.orthographic=true;view.orthographicSize=1.35f;
                view.transform.SetPositionAndRotation(new Vector3(0,0,-5),Quaternion.identity);
                view.allowMSAA=false;view.allowHDR=false;
            }
            rect=new Mesh {name="Training card"};
            rect.vertices=new[]{new Vector3(-.5f,.5f),new Vector3(.5f,.5f),new Vector3(.5f,-.5f),new Vector3(-.5f,-.5f)};
            rect.uv=new[]{new Vector2(0,0),new Vector2(1,0),new Vector2(1,1),new Vector2(0,1)};
            rect.triangles=new[]{0,1,2,0,2,3};rect.RecalculateBounds();
            front=new Matrix4x4[288];back=new Matrix4x4[288];
            for(int z=0;z<4;z++)for(int k=0;k<72;k++){
                float x=(3+40*(k%12)+2*z+14-240)*.01f;
                float y=(135-9-42*(k/12)-2*z-15.5f)*.01f;
                front[z*72+k]=back[(3-z)*72+k]=Matrix4x4.TRS(
                    new Vector3(x,y,z),Quaternion.identity,new Vector3(.28f,.31f,1));
            }
        }
        void LateUpdate()
        {
            if(!card||!view||!view.enabled||!rect)return;
            var r=new RenderParams(card){
                camera=view,shadowCastingMode=ShadowCastingMode.Off,receiveShadows=false,
                lightProbeUsage=LightProbeUsage.Off,reflectionProbeUsage=ReflectionProbeUsage.Off,
                motionVectorMode=MotionVectorGenerationMode.ForceNoMotion
            };
            var m=nearFirst?front:back;
            using(Marker.Auto())
            {
                if(mode==Submit.PerCard||!card.enableInstancing||!SystemInfo.supportsInstancing)
                    for(int i=0;i<m.Length;i++)Graphics.RenderMesh(r,rect,0,m[i]);
                else if(mode==Submit.PerLayer)
                    for(int j=0;j<4;j++)Graphics.RenderMeshInstanced(r,rect,0,m,72,j*72);
                else Graphics.RenderMeshInstanced(r,rect,0,m,m.Length);
            }
        }
        void OnDisable(){if(rect)Destroy(rect);}
    }
}
