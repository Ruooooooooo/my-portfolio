using UnityEngine;

namespace AtticRelay
{
    // Attach to an empty object. Optional waypoint transforms use indices 0..8.
    public sealed class RelayRunner : MonoBehaviour
    {
        public Transform[] sockets=new Transform[9];
        [Range(1,8)] public int budget=4;
        public bool route=true;
        public int blocked;
        public event System.Action<int,int,int,int> OnPulse;
        readonly Circuit simulation=new Circuit();
        int pending;
        double seconds;
        void OnEnable(){Restart();}
        public void Restart(){pending=0;seconds=0;simulation.Reset(route?1:0,Mathf.Clamp(budget,1,8));}
        public void Cast(){pending|=1;}
        public void Abort(){pending|=2;}
        void Update()
        {
            seconds+=Time.deltaTime;
            for(int ticks=0;ticks<8&&seconds>=1.0/60;ticks++){
                seconds-=1.0/60;
                int command=pending;
                pending=0;
                int ev=simulation.Tick(command,blocked&510);
                if(ev!=0)OnPulse?.Invoke(simulation.Serial,simulation.Frame,ev,simulation.Last);
                if(simulation.Frame>=999999){enabled=false;return;}
            }
        }
        void OnGUI()
        {
            if(GUI.Button(new Rect(12,12,88,32),"Cast")) Cast();
            if(GUI.Button(new Rect(105,12,88,32),"Abort")) Abort();
            if(GUI.Button(new Rect(198,12,88,32),"Restart")) Restart();
            GUI.Label(new Rect(12,48,540,32),"F"+simulation.Frame+"  #"+simulation.Serial+
                "  "+simulation.Source+" -> "+simulation.Target+"  due "+simulation.Due+"  visited "+simulation.Visited);
        }
        void OnDrawGizmos()
        {
            if(sockets==null||sockets.Length!=9)return;
            for(int j=0;j<9;j++){
                if(sockets[j]==null)continue;
                Gizmos.color=(blocked&(1<<j))!=0?Color.gray:(simulation.Visited&(1<<j))!=0?Color.yellow:Color.cyan;
                Gizmos.DrawWireSphere(sockets[j].position,.18f);
            }
            if(simulation.Target>=0&&sockets[simulation.Target]&&sockets[simulation.Source]){
                Gizmos.color=Color.red;
                Gizmos.DrawLine(sockets[simulation.Source].position,sockets[simulation.Target].position);
            }
        }
    }
}
