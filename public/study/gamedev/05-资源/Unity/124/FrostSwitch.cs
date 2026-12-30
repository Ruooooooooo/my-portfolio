// Assign the base material and scene image on an ordinary Quad renderer.
using UnityEngine;
namespace HarborBook.Measure
{
    [RequireComponent(typeof(Renderer))]
    public sealed class FrostSwitch : MonoBehaviour
    {
        public enum Test { Both,Clear,Branch,HalfTime,WrapFirst,HalfUV }
        public Test variant;
        [Range(0,4)] public int mask;
        public float seconds=1.2f;
        static readonly string[] keys={"","HB_CLEAR","HB_BRANCH","HB_TIME_HALF","HB_WRAP_FIRST","HB_UV_HALF"};
        Renderer plane;
        Material copy,before;
        int active=-1;
        void OnEnable()
        {
            plane=GetComponent<Renderer>();
            before=plane.sharedMaterial;
            if(!before||!before.HasProperty("_Pattern")||!before.HasProperty("_Seconds"))
            {
                Debug.LogWarning("Assign the 124-Frost material first.");
                enabled=false;return;
            }
            copy=new Material(before);plane.sharedMaterial=copy;
            active=-1;Update();
        }
        void Update()
        {
            if(!copy)return;
            int k=(int)variant;
            if(k!=active)
            {
                for(int i=1;i<keys.Length;i++)copy.DisableKeyword(keys[i]);
                if(k>0)copy.EnableKeyword(keys[k]);
                active=k;
            }
            copy.SetFloat("_Pattern",mask);copy.SetFloat("_Seconds",seconds);
        }
        void OnDisable()
        {
            if(plane&&copy&&plane.sharedMaterial==copy)plane.sharedMaterial=before;
            if(copy)Destroy(copy);
        }
    }
}
