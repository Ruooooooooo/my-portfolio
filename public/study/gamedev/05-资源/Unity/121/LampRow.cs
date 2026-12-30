// Unity 2022.3. Requires Collections, Burst and Jobs. Only the job works off the main thread.
using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;
using Unity.Profiling;
using UnityEngine;

namespace HarborBook.Measure
{
    public sealed class LampRow : MonoBehaviour
    {
        public enum Route { MainThread, JobNow, JobLater }
        public Route mode=Route.JobLater;
        [Range(1,262144)] public int lamps=131072;
        [Range(1,4096)] public int batch=64;
        public bool checkOneStep;
        public int Preview => active.IsCreated&&!waiting?active[0]:-1;
        NativeArray<int> active,back;
        JobHandle pending;
        bool waiting;
        static readonly ProfilerMarker ScheduleMark=new ProfilerMarker("Port.Lamps.Schedule");
        static readonly ProfilerMarker WaitMark=new ProfilerMarker("Port.Lamps.Complete");
        static readonly ProfilerMarker SerialMark=new ProfilerMarker("Port.Lamps.Serial");

        [BurstCompile]
        public struct Spread:IJobParallelFor
        {
            [ReadOnly] public NativeArray<int> before;
            [WriteOnly] public NativeArray<int> after;
            public void Execute(int i)
            {
                int n=before.Length;
                int left=i==0?n-1:i-1, right=i==n-1?0:i+1;
                after[i]=(before[left]+2*before[i]+before[right]+2)/4;
            }
        }

        void OnEnable()
        {
            int n=Mathf.Clamp(lamps,1,262144);
            active=new NativeArray<int>(n,Allocator.Persistent,NativeArrayOptions.UninitializedMemory);
            back=new NativeArray<int>(n,Allocator.Persistent,NativeArrayOptions.UninitializedMemory);
            for(int i=0;i<n;i++)active[i]=i*37%1024;
        }
        void Update()
        {
            if(waiting||!active.IsCreated)return;
            var task=new Spread{before=active,after=back};
            if(mode==Route.MainThread)
            {
                using(SerialMark.Auto())for(int j=0;j<active.Length;j++)task.Execute(j);
                Publish();
            }
            else
            {
                using(ScheduleMark.Auto())pending=task.Schedule(active.Length,Mathf.Max(1,batch));
                waiting=true;
                if(mode==Route.JobNow)Join();
                // Early scheduling in this teaching case is explicit. Measure flushing separately.
                else JobHandle.ScheduleBatchedJobs();
            }
        }
        void LateUpdate(){ Join(); }
        void Join()
        {
            if(!waiting)return;
            using(WaitMark.Auto())pending.Complete();
            waiting=false;
            Publish();
        }
        void Publish()
        {
            if(checkOneStep)
            {
                checkOneStep=false;
                for(int i=0;i<active.Length;i++)
                {
                    int n=active.Length;
                    int refValue=(active[(i+n-1)%n]+2*active[i]+active[(i+1)%n]+2)/4;
                    if(back[i]!=refValue)throw new System.InvalidOperationException("Lamp mismatch at "+i);
                }
                Debug.Log("Lamp row matched. Exclude this frame from timings.");
            }
            var tmp=active;active=back;back=tmp;
        }
        void OnDisable()
        {
            if(waiting){pending.Complete();waiting=false;}
            if(active.IsCreated)active.Dispose();
            if(back.IsCreated)back.Dispose();
        }
    }
}
