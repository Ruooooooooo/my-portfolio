using UnityEngine;
using System;
using System.Collections.Generic;

namespace Tides.Moon {
 // 仅挂在专用练习场景原点，建议另建空场景。所有物件在播放时创建。
 public sealed class MoonStage : MonoBehaviour {
    public TextAsset roomJson;
    public Material paint; // 可直接指定基于 URP Unlit 的材质
    GameObject layer;
    Round game;
    Note saved;
    Camera view;
    Transform[] mirrors;
    Renderer[] eyes;
    Transform doorL,doorR;
    readonly List<LineRenderer> lines=new List<LineRenderer>();
    readonly Dictionary<string,Material> palette=new Dictionary<string,Material>();
    Shader unlit;
    string message="";
    float gap;
    bool changed;
    Material Tone(string hex){
        if(palette.TryGetValue(hex,out var value))return value;
        ColorUtility.TryParseHtmlString("#"+hex,out Color c);
        var m=paint?new Material(paint):new Material(unlit);
        m.name="Moon "+hex;
        if(m.HasProperty("_BaseColor"))m.SetColor("_BaseColor",c);
        else m.color=c;
        palette.Add(hex,m);return m;
    }
    Transform Block(Vector3 p,Vector3 size,string color,string id,PrimitiveType shape=PrimitiveType.Cube){
        var o=GameObject.CreatePrimitive(shape);
        o.name=id;o.transform.SetParent(layer.transform,false);
        o.transform.localPosition=p;o.transform.localScale=size;
        var hit=o.GetComponent<Collider>();if(hit)Destroy(hit);
        o.GetComponent<Renderer>().sharedMaterial=Tone(color);
        return o.transform;
    }
    Vector3 P(float x,float y,float h=0){
        Room r=game.Board.Map;
        return new Vector3(x-(r.width-1)*.5f,h,(r.height-1)*.5f-y);
    }
    void Start(){
        try{
            unlit=paint?paint.shader:Shader.Find("Universal Render Pipeline/Unlit");
            if(!unlit)throw new Exception("Assign URP Unlit material");
            Room r=roomJson?JsonUtility.FromJson<Room>(roomJson.text):Room.Spring();
            var board=new Compass(r);game=new Round(board);
            layer=new GameObject("Moon232 Runtime");
            view=new GameObject("Moon232 View").AddComponent<Camera>();
            view.transform.SetParent(layer.transform);
            view.transform.position=new Vector3(0,16,0);
            view.transform.rotation=Quaternion.Euler(90,0,0);
            view.orthographic=true;view.clearFlags=CameraClearFlags.SolidColor;
            view.backgroundColor=new Color(.03f,.075f,.12f);view.depth=10;
            for(int y=0;y<r.height;y++)for(int x=0;x<r.width;x++){
                var u=P(x,y);
                Block(u,new Vector3(.965f,.08f,.965f),((x+y)&1)==0?"1F4657":"1B4051","floor");
            }
            foreach(var a in r.walls){
                Block(P(a.x,a.y,.15f),new Vector3(.9f,.25f,.9f),"0D2431","wall");
                Block(P(a.x,a.y,.3f),new Vector3(.71f,.1f,.71f),"49707B","cap");
            }
            foreach(var a in r.sources)Block(P(a.x,a.y,.15f),Vector3.one*.64f,"F89848","source",PrimitiveType.Sphere);
            mirrors=new Transform[r.mirrors.Length];
            for(int i=0;i<r.mirrors.Length;i++){
                var a=r.mirrors[i];
                Block(P(a.x,a.y,.11f),new Vector3(.89f,.08f,.89f),"BD683D","pivot",PrimitiveType.Cylinder);
                mirrors[i]=Block(P(a.x,a.y,.35f),new Vector3(.97f,.06f,.16f),"8DE9D1",a.id);
            }
            eyes=new Renderer[r.eyes.Length];
            for(int i=0;i<r.eyes.Length;i++){
                var e=r.eyes[i];
                Block(P(e.x,e.y,.21f),new Vector3(.79f,.08f,.79f),"88B5AE","eye",PrimitiveType.Cylinder);
                eyes[i]=Block(P(e.x,e.y,.39f),new Vector3(.59f,.1f,.59f),"112B39",e.id,PrimitiveType.Cylinder).GetComponent<Renderer>();
            }
            for(int i=0;i<r.sources.Length;i++){
                var line=new GameObject("Beam"+i).AddComponent<LineRenderer>();
                line.transform.SetParent(layer.transform);
                line.useWorldSpace=true;line.numCornerVertices=4;line.numCapVertices=4;
                line.widthMultiplier=.069f;line.sharedMaterial=Tone("FFE9A5");lines.Add(line);
            }
            doorL=Block(new Vector3(-.43f,0,r.height*.5f+.36f),new Vector3(.83f,.2f,.52f),"CA603B","left");
            doorR=Block(new Vector3(.43f,0,r.height*.5f+.36f),new Vector3(.83f,.2f,.52f),"CA603B","right");
            game.Changed+=Moved;Apply();
        }catch(Exception e){message=e.Message;game=null;}
    }
    void Apply(){
        for(int i=0;i<mirrors.Length;i++)mirrors[i].localRotation=Quaternion.Euler(0,((game.Mask>>i)&1)==0?-45:45,0);
        for(int i=0;i<eyes.Length;i++)eyes[i].sharedMaterial=Tone(((game.Light.Lit>>i)&1)!=0?"FFB854":"112B39");
        for(int j=0;j<lines.Count;j++){
            var path=game.Light.Paths[j];var a=lines[j];a.positionCount=path.Count;
            for(int i=0;i<path.Count;i++)a.SetPosition(i,P(path[i].x,path[i].y,.335f));
        }
    }
    void Moved(Change c){message=c.Raised?"Gate opened once":$"Turn {c.At}   {c.Command}";changed=true;}
    void Swap(Round next){
        game.Changed-=Moved;game=next;game.Changed+=Moved;
        gap=game.Open?1:0;changed=true;
    }
    void Update(){
        if(game==null)return;
        Room r=game.Board.Map;
        view.orthographicSize=Mathf.Max((r.height+3.6f)*.5f,(r.width+1.7f)/(2*Mathf.Max(.12f,view.aspect)));
        if(changed){Apply();changed=false;}
        gap=Mathf.MoveTowards(gap,game.Open?1:0,Time.deltaTime*3);
        float d=.43f+.88f*gap;
        doorL.localPosition=new Vector3(-d,0,r.height*.5f+.36f);
        doorR.localPosition=new Vector3(d,0,r.height*.5f+.36f);
    }
    void OnGUI(){
        if(game==null){GUI.Label(new Rect(12,18,780,36),message);return;}
        try{
            int i=0;
            foreach(var m in game.Board.Map.mirrors){
                if(GUI.Button(new Rect(10+(i%5)*65,14+i/5*35,60,32),m.id.ToUpperInvariant()))game.Step(m.id[0]);
                i++;
            }
            if(GUI.Button(new Rect(10,Screen.height-46,74,36),"Wait"))game.Step('.');
            if(GUI.Button(new Rect(90,Screen.height-46,74,36),"Save")){saved=game.Save();message="Checkpoint stored";}
            if(GUI.Button(new Rect(170,Screen.height-46,74,36),"Read")&&saved!=null){Swap(Round.Read(game.Board,saved));message="Restored without replaying presentation";}
            if(GUI.Button(new Rect(250,Screen.height-46,74,36),"Reset")){Swap(new Round(game.Board));message="New run";}
            GUI.Label(new Rect(12,88,400,42),$"{game.N}/{game.Board.Map.need}  {(game.Open?"OPEN":"CLOSED")}\n{message}");
        }catch(Exception e){message=e.Message;}
    }
    void OnDestroy(){
        if(game!=null)game.Changed-=Moved;
        if(layer)Destroy(layer);
        foreach(var kv in palette)if(kv.Value)Destroy(kv.Value);
    }
 }
}
