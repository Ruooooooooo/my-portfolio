using UnityEngine;

namespace HarborBook.Effects163
{
    [DisallowMultipleComponent, RequireComponent(typeof(MeshRenderer))]
    public sealed class WardDriver : MonoBehaviour
    {
        [Range(0,1)] public float progress;
        [Range(.2f,5)] public float duration=1.4f;
        public bool play;
        MeshRenderer target;
        MaterialPropertyBlock before,work;
        void OnEnable()
        {
            target=GetComponent<MeshRenderer>();
            before=new MaterialPropertyBlock();
            work=new MaterialPropertyBlock();
            target.GetPropertyBlock(before);
            target.GetPropertyBlock(work);
            Paint();
        }
        [ContextMenu("Replay ward")]
        public void ResetWard()
        {
            progress=0;
            play=true;
            if(isActiveAndEnabled && target)Paint();
        }
        public void Sample(float u)
        {
            play=false;
            progress=Mathf.Clamp01(u);
            if(isActiveAndEnabled && target)Paint();
        }
        void Update()
        {
            if(play)
            {
                progress=Mathf.Clamp01(progress+Time.deltaTime/Mathf.Max(.01f,duration));
                if(progress>=1)play=false;
            }
            Paint();
        }
        void Paint()
        {
            work.SetFloat("_Phase",progress*duration);
            work.SetFloat("_TimeOfHit",Mathf.Clamp01((progress-.04f)/.43f));
            work.SetFloat("_Cut",Mathf.SmoothStep(0,1,Mathf.Clamp01((progress-.32f)/.68f)));
            target.SetPropertyBlock(work);
        }
        void OnDisable(){if(target && before!=null) target.SetPropertyBlock(before);}
    }
}
