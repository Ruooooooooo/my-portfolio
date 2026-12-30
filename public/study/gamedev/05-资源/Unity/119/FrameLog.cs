// Unity 2022.3: record intervals between consecutive visits to Update on this component.
// Not presentation timestamps or dedicated CPU/GPU timing. Store floats first, write after the run.
using UnityEngine;
using System;
using System.IO;
using System.Globalization;
using System.Text;

namespace HarborBook.Measure
{
    public sealed class FrameLog : MonoBehaviour
    {
        [Min(0)] public int warmupFrames=180;
        [Range(60,36000)] public int sampleCount=600;
        public bool startOnEnable=true;
        public int Collected => used;
        public bool Recording { get; private set; }
        public string LastPath { get; private set; }
        double[] buffer;
        int used,skip;
        double previous;
        bool hasPrevious;

        void OnEnable() { if(startOnEnable) BeginRun(); }
        void OnDisable() { if(Recording) CancelRun(); }
        public void BeginRun()
        {
            if(Recording) return;
            buffer=new double[Mathf.Clamp(sampleCount,60,36000)];
            used=0;skip=Math.Max(0,warmupFrames);hasPrevious=false;
            Recording=true;
        }
        public void CancelRun(){Recording=false;hasPrevious=false;}
        void OnApplicationPause(bool pause){if(pause)CancelRun();}
        void OnApplicationFocus(bool focus){if(!focus)CancelRun();}
        void Update()
        {
            if(!Recording)return;
            if(skip>0){skip--;return;}
            double now=Time.realtimeSinceStartupAsDouble;
            if(hasPrevious)
            {
                double dt=(now-previous)*1000;
                if(!(dt>0)||Double.IsInfinity(dt)){
                    CancelRun();Debug.LogWarning("Invalid timer precision. Run cancelled.");return;
                }
                buffer[used++]=dt;
                if(used>=buffer.Length){Recording=false;ExportCompleted();return;}
            }
            previous=now;hasPrevious=true;
        }
        public void ExportCompleted()
        {
            if(Recording || buffer==null || used!=buffer.Length)return;
            try
            {
                string path=Path.Combine(Application.persistentDataPath,
                    "HarborIntervals_"+DateTime.UtcNow.ToString("yyyyMMdd_HHmmss_fff",CultureInfo.InvariantCulture)
                    +"_"+Guid.NewGuid().ToString("N").Substring(0,8)+".csv");
                using(var file=new FileStream(path,FileMode.CreateNew,FileAccess.Write))
                using(var writer=new StreamWriter(file,new UTF8Encoding(false))){
                    writer.WriteLine("frame,ms");
                    for(int i=0;i<used;i++)
                        writer.WriteLine(i.ToString(CultureInfo.InvariantCulture)+","+buffer[i].ToString("G17",CultureInfo.InvariantCulture));
                }
                LastPath=path;Debug.Log("Frame interval CSV saved: "+path);
            }
            catch(Exception e){Debug.LogException(e);}
        }
    }
}
