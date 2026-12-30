using UnityEngine;
using UnityEngine.Events;
namespace HarborBook.Seal166
{
    // Sample-input viewer. A game should supply time-stamped commands instead of this preset.
    public sealed class SealDirector : MonoBehaviour
    {
        [Range(-1,72)]public int firstRight=16,guard=-1,interrupt=-1;
        [Range(.05f,2)]public float speed=1;
        public bool playOnEnable=true;
        public Transform sampleActor, seal;
        public GameObject floorMark, guardMark;
        public UnityEvent impact=new UnityEvent();
        public UnityEvent blocked=new UnityEvent();
        public UnityEvent damaged=new UnityEvent();
        public UnityEvent cancelled=new UnityEvent();
        public SealClock Clock {get;private set;}
        public bool Playing {get;private set;}
        double elapsed;
        int walkAt,guardAt,cancelAt;
        void OnEnable(){if(playOnEnable)Restart();}
        void OnDisable(){Playing=false;Hide();}
        void Hide()
        {
            if(floorMark)floorMark.SetActive(false);
            if(guardMark)guardMark.SetActive(false);
            if(seal)seal.gameObject.SetActive(false);
        }
        [ContextMenu("Restart sample")]
        public void Restart()
        {
            if(!Application.isPlaying||!isActiveAndEnabled)return;
            Clock=new SealClock();walkAt=firstRight;guardAt=guard;cancelAt=interrupt;
            elapsed=0;Playing=true;
            Clock.AdvanceTo(0,Read,Notify);
            Paint();
        }
        Command Read(int f){return new Command(walkAt>=0&&f>=walkAt&&f<=36?1:0,0,f==guardAt,f==cancelAt);}
        void Notify(int f,Result e)
        {
            if(e==Result.Cancel){cancelled?.Invoke();return;}
            impact?.Invoke();
            if(e==Result.Block)blocked?.Invoke();
            if(e==Result.Hit)damaged?.Invoke();
        }
        void Paint()
        {
            int f=Clock.Frame;
            bool warn=f<36&&Clock.Verdict==Result.Ready;
            if(sampleActor)sampleActor.localPosition=new Vector3((float)Clock.X,0,(float)Clock.Z);
            if(floorMark)floorMark.SetActive(warn);
            if(guardMark)guardMark.SetActive(Clock.Shield);
            if(seal)
            {
                seal.gameObject.SetActive(warn);
                float a=Mathf.SmoothStep(0,1,(f-18)/10f),b=Mathf.SmoothStep(0,1,(f-29)/7f);
                seal.localPosition=Vector3.up*((115+21*a)*(1-b*b)/58);
            }
        }
        void Update()
        {
            if(!Playing)return;
            elapsed+=Time.deltaTime*speed;
            Clock.AdvanceTo((int)System.Math.Min(72,System.Math.Floor(elapsed*60)),Read,Notify);
            Paint();
            if(Clock.Frame==72)
            {
                Playing=false;
                Debug.Log("F72: "+Clock.Verdict+" HP "+Clock.Health+" decisions "+Clock.Judgements,this);
            }
        }
    }
}
