using System;
using UnityEngine;
using UnityEngine.Playables;
using UnityEngine.Timeline;
namespace Ferry.Book223 {
  public sealed class FerryClip : PlayableAsset, ITimelineClipAsset {
    public string shotId;
    public Vector3 cameraOffset;
    [Range(-15,15)] public float fovDelta;
    public ClipCaps clipCaps=>ClipCaps.None;
    public override Playable CreatePlayable(PlayableGraph graph, GameObject owner){
      var p=ScriptPlayable<Shot>.Create(graph);
      var b=p.GetBehaviour();
      b.name=shotId;b.offset=cameraOffset;b.addFov=fovDelta;
      return p;
    }
    [Serializable]
    public sealed class Shot : PlayableBehaviour {
      public string name;
      public Vector3 offset;
      public float addFov;
    }
  }
}
