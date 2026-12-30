using UnityEngine;
namespace Tide.Pier139 {
 [DisallowMultipleComponent]
 public sealed class PierCorner:MonoBehaviour {
    [Tooltip("沿本地 X，柱中心距，毫米")] public int runMM=2400;
    [Tooltip("沿本地 Z，设为零只保留直段")] public int turnMM=1800;
    [Tooltip("任意相邻柱的最大中心距，毫米")] public int pitchMM=1200;
    public string Issue(){
        if(RailPlan.Problem(runMM,turnMM,pitchMM) is string err && err.Length>0)return err;
        for(Transform r=transform;r!=null;r=r.parent)
            if((r.localScale-Vector3.one).sqrMagnitude>1e-10f)return "本体及祖先的缩放请保持 1";
        return "";
    }
 }
}
