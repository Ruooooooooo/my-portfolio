// Unity 2022.3. CPU timing proxy, not display-present timestamps.
// Turn Frame Timing Stats on for a player build. Collect only one camera and a constant scale preset.
using System;
using System.Globalization;
using System.IO;
using System.Text;
using UnityEngine;
namespace Tide.P24
{
    public sealed class MobileTrace : MonoBehaviour
    {
        [Range(20,1800)] public int seconds=720;
        [Range(.1f,1f)] public float recordedScale=1;
        public bool startWhenEnabled;
        readonly FrameTiming[] recent=new FrameTiming[1];
        ulong hz,first,previous;
        int n,invalid,duplicate,empty;
        float scale;
        bool active;
        struct Entry{public double time,frame,cpu,gpu;}
        Entry[] rows;
        public string LastFile {get;private set;}
        void OnEnable(){if(startWhenEnabled)Begin();}
        void OnDisable(){active=false;rows=null;}
        void OnApplicationPause(bool v){if(v&&active){active=false;Debug.LogWarning("Pause interrupted recording. Run again.");}}
        [ContextMenu("Begin recording")]
        public void Begin()
        {
            if(!Application.isPlaying||active)return;
            hz=FrameTimingManager.GetCpuTimerFrequency();
            if(hz==0){Debug.LogWarning("No CPU clock rate. Use a supported device capture.");return;}
            rows=new Entry[300000];n=invalid=duplicate=empty=0;
            scale=Mathf.Clamp(recordedScale,.1f,1f);
            first=previous=0;active=true;
        }
        static bool Positive(double t)=>t>0&&!double.IsInfinity(t)&&!double.IsNaN(t);
        void LateUpdate()
        {
            if(!active)return;
            FrameTimingManager.CaptureFrameTimings();
            if(FrameTimingManager.GetLatestTimings(1,recent)==0)
            {
                if(++empty>=300&&n==0){active=false;Debug.LogWarning("No FrameTiming samples. Check player stats support.");}
                return;
            }
            var f=recent[0];ulong tick=f.frameStartTimestamp;
            if(tick==0){if(++invalid>=300&&n==0){active=false;Debug.LogWarning("No timestamps");}return;}
            if(tick<=previous){if(++duplicate>600&&n==0){active=false;Debug.LogWarning("No new frame timestamps");}return;}
            previous=tick;
            if(first==0)first=tick;
            double t=(tick-first)/(double)hz;
            if(t>=seconds||n>=rows.Length){Finish();return;}
            double cpu=Math.Max(f.cpuMainThreadFrameTime,f.cpuRenderThreadFrameTime);
            if(!Positive(f.cpuFrameTime)||!Positive(cpu)||!Positive(f.gpuFrameTime)){invalid++;return;}
            rows[n++]=new Entry{time=t,frame=f.cpuFrameTime,cpu=cpu,gpu=f.gpuFrameTime};
        }
        [ContextMenu("Finish and write")]
        public void Finish()
        {
            if(!active)return;
            active=false;
            string info=$"valid={n} invalid={invalid} duplicates/late={duplicate} no data={empty}";
            if(n==0){Debug.LogWarning("Not exporting. "+info);return;}
            string path=Path.Combine(Application.persistentDataPath,"P24-"+Guid.NewGuid().ToString("N")+".csv");
            var culture=CultureInfo.InvariantCulture;
            using(var stream=new FileStream(path,FileMode.CreateNew,FileAccess.Write,FileShare.Read))
            using(var file=new StreamWriter(stream,new UTF8Encoding(false)))
            {
                file.WriteLine("seconds,frame_ms,cpu_ms,gpu_ms,scale,thermal");
                for(int i=0;i<n;i++){
                    Entry v=rows[i];
                    file.WriteLine(string.Format(culture,"{0:F9},{1:F6},{2:F6},{3:F6},{4:F4},2",v.time,v.frame,v.cpu,v.gpu,scale));
                }
            }
            LastFile=path;
            Debug.Log(path+" | "+info+" | thermal=unknown. Scale is a label, not a capture.");
            rows=null;
        }
    }
}
