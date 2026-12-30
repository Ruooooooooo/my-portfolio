using UnityEngine;
using UnityEngine.Playables;
using UnityEngine.Timeline;
namespace Ferry.Book223 {
  [TrackColor(.08f,.42f,.38f)]
  [TrackBindingType(typeof(FerryStage))]
  [TrackClipType(typeof(FerryClip))]
  public sealed class FerryTrack : TrackAsset {
    public override Playable CreateTrackMixer(PlayableGraph g, GameObject go, int count){
      return ScriptPlayable<Mix>.Create(g,count);
    }
    public sealed class Mix : PlayableBehaviour {
      public override void ProcessFrame(Playable playable, FrameData info, object playerData){
        var root=playerData as FerryStage;
        if(!root||!root.director)return;
        var tag="base";var delta=Vector3.zero;float zoom=0,max=0;
        for(int i=0;i<playable.GetInputCount();i++){
          float k=playable.GetInputWeight(i);
          if(k<=max)continue;
          var p=(ScriptPlayable<FerryClip.Shot>)playable.GetInput(i);
          var a=p.GetBehaviour();
          tag=a.name;delta=a.offset;zoom=a.addFov;max=k;
        }
        // Baked motion stays in show time. Editing a clip changes its camera correction only.
        root.Display(root.director.time,delta,zoom,tag);
      }
    }
  }
}
