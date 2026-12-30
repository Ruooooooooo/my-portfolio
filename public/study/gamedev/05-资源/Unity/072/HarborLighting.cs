// Unity 2022.3. Play mode only. Use separate, dedicated real-time lights.
// This lab leaves baked lightmaps, probes, sky and camera exposure alone.
using UnityEngine;

namespace HarborBook.Lighting
{
    public sealed class HarborLighting : MonoBehaviour
    {
        public Light sun, cabin, portrait;
        [Range(0,24)] public float hour=17.5f;
        [Range(0,1)] public float cloud=.1f, inside=.1f, dialogue=0;
        [Min(0)] public float hoursPerSecond=0;
        [Min(.01f)] public float responseSeconds=.45f;
        public float azimuth=35;
        [Min(0)] public float noon=1.7f, lamp=3.1f, fill=.65f;
        public AnimationCurve day=AnimationCurve.EaseInOut(0f,0f,.7f,1f);
        [Tooltip("Only this script should own the assigned lights while it is enabled.")]
        public bool apply=true;
        [SerializeField] float sunlight, lampLevel, faceLevel;
        struct Initial
        {
            Light light;Color rgb;float intensity;Quaternion rotation;
            public Initial(Light obj)
            {
                light=obj;rgb=obj?obj.color:Color.white;
                intensity=obj?obj.intensity:0f;
                rotation=obj?obj.transform.localRotation:Quaternion.identity;
            }
            public void Restore()
            {
                if(!light)return;
                light.color=rgb;
                light.intensity=intensity;
                light.transform.localRotation=rotation;
            }
        }
        Initial a,b,c;
        float clouds,room,talk;
        bool valid;
        void OnEnable()
        {
            valid=sun && cabin && portrait && sun!=cabin && sun!=portrait && cabin!=portrait;
            if(!valid) { Debug.LogWarning("Assign three distinct lights before enabling.",this);return; }
            a=new Initial(sun);b=new Initial(cabin);c=new Initial(portrait);
            Cut();
        }
        void OnDisable()
        {
            if(!valid)return;
            a.Restore();b.Restore();c.Restore();
            valid=false;
        }
        [ContextMenu("Lighting/Snap at cut")]
        public void Cut()
        {
            clouds=cloud;room=inside;talk=dialogue;
            if(Application.isPlaying && valid && apply) Compose();
        }
        void LateUpdate()
        {
            if(!valid || !sun || !cabin || !portrait)return;
            if(!apply) {a.Restore();b.Restore();c.Restore();return;}
            hour=Mathf.Repeat(hour+hoursPerSecond*Time.deltaTime,24);
            float k=1-Mathf.Exp(-Time.deltaTime/Mathf.Max(.01f,responseSeconds));
            clouds=Mathf.Lerp(clouds,cloud,k);
            room=Mathf.Lerp(room,inside,k);
            talk=Mathf.Lerp(talk,dialogue,k);
            Compose();
        }
        void Compose()
        {
            if(!sun || !cabin || !portrait || day==null)return;
            float h=Mathf.Sin((hour-6)*Mathf.PI/12);
            float daylight=Mathf.Clamp01(day.Evaluate(h));
            sunlight=noon*daylight*(1-.78f*clouds);
            lampLevel=lamp*(.2f+.8f*(1-daylight))*(.65f+.35f*room);
            faceLevel=fill*talk*(.4f+.6f*room)*(1-.25f*daylight);
            sun.intensity=sunlight;
            sun.color=Color.Lerp(new Color(1,.47f,.22f),new Color(1,.94f,.82f),daylight);
            sun.transform.rotation=Quaternion.Euler((hour-6)*15f,azimuth,0);
            cabin.intensity=lampLevel;
            cabin.color=new Color(1f,.64f,.35f);
            portrait.intensity=faceLevel;
            portrait.color=Color.Lerp(new Color(.58f,.72f,1),new Color(1,.81f,.65f),room);
        }
    }
}
