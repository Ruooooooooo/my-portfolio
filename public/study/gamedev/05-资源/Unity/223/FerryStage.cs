using System;
using UnityEngine;
using UnityEngine.Playables;
namespace Ferry.Book223 {
  public sealed class FerryStage : MonoBehaviour {
    public TextAsset source;
    public Camera shot;
    public PlayableDirector director;
    public Transform[] joints;
    public MeshRenderer[] targets;
    public bool runOnStart=true;
    [NonSerialized] public string label;
    [NonSerialized] public int frame;
    [NonSerialized] public string recent="";
    Reel data;
    TextAsset last;
    MaterialPropertyBlock block;
    readonly Crossing cues=new Crossing();
    double clock;
    bool running;
    static Vector3 Point(float[] a,int p){return new Vector3(a[p],a[p+1],-a[p+2]);}
    public void Bind() {
      if(!source)throw new InvalidOperationException("Attach Show.bytes");
      if(last!=source||data==null) {
        data=Reel.Read(source.bytes);last=source;block=new MaterialPropertyBlock();
      }
      if(!shot||joints.Length!=data.parts.Length||targets.Length!=data.parts.Length)
        throw new InvalidOperationException("Rebuild after changing meshes");
    }
    public void Display(double seconds, Vector3 offset, float addFov, string clip) {
      Bind();
      frame=data.Frame(seconds);
      label=data.At(frame).id+" / "+clip;
      float[] a=data.frames[frame];
      for(int i=0;i<joints.Length;i++){
        int j=Reel.Header+16*i;
        // From right-handed to left-handed. R M R also reflects the local basis.
        Vector3 x=Point(a,j),y=Point(a,j+4),z=-Point(a,j+8);
        var tr=joints[i];
        tr.localPosition=Point(a,j+12);
        tr.localRotation=Quaternion.LookRotation(z,y);
        tr.localScale=new Vector3(x.magnitude,y.magnitude,z.magnitude);
      }
      var cam=shot.transform;
      cam.localPosition=Point(a,0)+offset;
      cam.localRotation=Quaternion.LookRotation(Point(a,3),Point(a,6));
      shot.fieldOfView=Mathf.Clamp(a[9]+addFov,12,115);
      shot.backgroundColor=Color.Lerp(new Color(.85f,.63f,.41f),new Color(.18f,.29f,.46f),a[14]);
      Vector3 light=transform.TransformPoint(Point(a,10));
      block.SetVector("_Lamp",new Vector4(light.x,light.y,light.z,a[13]));
      block.SetFloat("_Storm",a[14]);block.SetFloat("_Moment",frame/24f);
      for(int i=0;i<targets.Length;i++)targets[i].SetPropertyBlock(block);
    }
    void Start() {
      director.timeUpdateMode=DirectorUpdateMode.Manual;
      director.playOnAwake=false;
      director.RebuildGraph();
      Restart();
      running=runOnStart;
    }
    public void Restart(){
      clock=0;recent="";cues.Begin();running=true;Paint();
    }
    void Paint(){
      director.time=Math.Min(clock,1439.0/24);
      director.Evaluate();
    }
    public void Preview(int f){
      running=false;clock=Mathf.Clamp(f,0,1439)/24.0;
      Paint();cues.Scrub(frame);
    }
    void Update(){
      if(!running)return;
      clock=Math.Min(60,clock+Time.unscaledDeltaTime);
      Paint();
      cues.Advance(frame,k=>recent+=" F"+k);
      if(clock>=60)running=false;
    }
    void OnGUI(){
      GUI.Box(new Rect(12,12,530,93),"Ferry 223    "+label+"    F"+frame+"    "+recent);
      if(GUI.Button(new Rect(23,40,100,26),running?"Pause":"Resume"))running=!running;
      if(GUI.Button(new Rect(128,40,100,26),"New take"))Restart();
      if(GUI.Button(new Rect(233,40,95,26),"F1151"))Preview(1151);
      if(GUI.Button(new Rect(333,40,95,26),"F1152"))Preview(1152);
      if(GUI.Button(new Rect(432,40,95,26),"F1153"))Preview(1153);
      float v=GUI.HorizontalSlider(new Rect(24,80,500,20),frame,0,1439);
      if(Mathf.Abs(v-frame)>.5f)Preview(Mathf.RoundToInt(v));
    }
  }
}
