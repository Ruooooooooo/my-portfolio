// Put on a fresh, level GameObject. Supply a URP particle material with vertex colour.
using UnityEngine;
namespace HarborBook.Effects162
{
    [DisallowMultipleComponent]
    public sealed class SealBurst : MonoBehaviour
    {
        public Material sparkMaterial;
        public Material trailMaterial;
        [Range(1,300)] public int burst=48;
        [Range(0,6)] public int children=2;
        public uint seed=71;
        public bool playOnStart=true;
        public bool noise;
        ParticleSystem mainFx,childFx;

        ParticleSystem NewSource(Transform owner,string label,bool child)
        {
            var go=new GameObject(label);
            go.transform.SetParent(owner,false);
            var s=go.AddComponent<ParticleSystem>();
            s.Stop(true,ParticleSystemStopBehavior.StopEmittingAndClear);
            s.useAutoRandomSeed=false;
            s.randomSeed=child?(seed^0x77cbded9u)|1u:seed|1u;
            var m=s.main;
            m.playOnAwake=false;m.loop=false;m.duration=child?.12f:1;
            m.simulationSpace=ParticleSystemSimulationSpace.World;
            m.maxParticles=child?1800:300;
            m.startLifetime=child?new ParticleSystem.MinMaxCurve(.055f,.133f):new ParticleSystem.MinMaxCurve(.405f,.493f);
            m.startSize=child?.04f:.074f;
            m.startSpeed=child?new ParticleSystem.MinMaxCurve(.8f,1.8f):new ParticleSystem.MinMaxCurve(0);
            m.startColor=child?new Color(1,.54f,.17f):new Color(1,.82f,.46f);
            m.gravityModifier=1.835f;
            var renderer=go.GetComponent<ParticleSystemRenderer>();
            renderer.sharedMaterial=sparkMaterial;
            var e=s.emission;e.enabled=child;e.rateOverTime=0;e.rateOverDistance=0;
            var shape=s.shape;shape.enabled=child;
            if(child)
            {
                e.SetBursts(new[]{new ParticleSystem.Burst(0,(short)Mathf.Max(1,children))});
                shape.shapeType=ParticleSystemShapeType.Cone;
                shape.radius=.01f;shape.angle=54;shape.rotation=new Vector3(-90,0,0);
            }
            var life=s.colorOverLifetime;life.enabled=true;
            var grad=new Gradient();
            grad.SetKeys(new[]{new GradientColorKey(Color.white,0),new GradientColorKey(new Color(1,.6f,.3f),1)},
                         new[]{new GradientAlphaKey(1,0),new GradientAlphaKey(1,.65f),new GradientAlphaKey(0,1)});
            life.color=grad;
            return s;
        }

        void Awake()
        {
            if(sparkMaterial==null){Debug.LogError("Assign a particle material to SealBurst.",this);enabled=false;return;}
            mainFx=NewSource(transform,"Seal_Primary",false);
            var hit=mainFx.collision;hit.enabled=true;
            hit.type=ParticleSystemCollisionType.Planes;
            hit.AddPlane(transform);
            hit.bounce=0;hit.lifetimeLoss=1;hit.radiusScale=.12f;
            if(children>0)
            {
                childFx=NewSource(mainFx.transform,"Seal_Secondary",true);
                var sub=mainFx.subEmitters;
                sub.enabled=true;
                sub.AddSubEmitter(childFx,ParticleSystemSubEmitterType.Collision,ParticleSystemSubEmitterProperties.InheritNothing);
            }
            if(trailMaterial)
            {
                var tr=mainFx.trails;tr.enabled=true;
                tr.worldSpace=true;tr.dieWithParticles=true;tr.minVertexDistance=.033f;
                tr.lifetime=.16f;tr.widthOverTrail=.57f;
                mainFx.GetComponent<ParticleSystemRenderer>().trailMaterial=trailMaterial;
            }
            var n=mainFx.noise;n.strength=.38f;n.frequency=1.25f;n.enabled=noise;
        }
        void Start(){if(playOnStart)Strike();}
        static float Random01(uint seed,uint id,uint lane)
        {
            unchecked
            {
                uint x=seed^((id+7)*0x6fe05893u+(lane+3)*0x71fdca57u);
                x=(x^(x>>16))*0x85ebca6bu;x=(x^(x>>13))*0xc2b2ae35u;
                return (x^(x>>16))*(1f/4294967296f);
            }
        }
        [ContextMenu("Replay strike")]
        public void Strike()
        {
            if(!Application.isPlaying||!isActiveAndEnabled||!mainFx)return;
            mainFx.Stop(true,ParticleSystemStopBehavior.StopEmittingAndClear);
            mainFx.Play(false);
            for(uint k=1;k<=burst;k++)
            {
                float a=Random01(seed,k,0)*Mathf.PI*2;
                Vector3 d=new Vector3(Mathf.Cos(a),0,Mathf.Sin(a));
                var p=new ParticleSystem.EmitParams {
                    position=transform.position+d*(.075f+.17f*Random01(seed,k,2))+Vector3.up*.026f,
                    velocity=d*(2.2f+3.3f*Random01(seed,k,1))+Vector3.up*(1.65f+1.75f*Random01(seed,k,3)),
                    startLifetime=.405f+.088f*Random01(seed,k,4),randomSeed=k
                };
                mainFx.Emit(p,1);
            }
        }
        void OnDisable(){if(mainFx)mainFx.Stop(true,ParticleSystemStopBehavior.StopEmittingAndClear);}
        void OnDestroy(){if(mainFx)Destroy(mainFx.gameObject);}
    }
}
