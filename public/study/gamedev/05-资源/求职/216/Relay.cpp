// C++17. One Relay per playable world. The WebAssembly wrapper below owns one.
struct Relay {
    // A fixed panel. Node 0 is the burner; 8 is the wheel.
    static constexpr int x[9]={0,2,2,0,4,4,6,6,8};
    static constexpr int y[9]={2,2,1,0,2,4,2,4,2};
    int policy=0, budget=4;
    int frame=-1, source=0, target=-1, due=-1, visited=1, left=0;
    int serial=0, events=0, last=-1, probes=0;
    enum { Launch=1, Arrive=2, Win=4, Cancel=8, Miss=16, Empty=32, Stuck=64, Busy=128 };
    int d2(int i,int j) const {
        const int a=x[i]-x[j], b=y[i]-y[j];
        return a*a+b*b;
    }
    int nearest(int barred) {
        int best=-1, dist=6;
        for(int i=1;i<9;i++) {
            if(barred&(1<<i)) continue;
            ++probes;
            int d=d2(source,i);
            if(d<dist) { dist=d; best=i; }
        }
        return best;
    }
    int shortest(int barred) {
        // First-in, first-out. Each node enters at most once.
        int q[9], first[9], head=0, tail=1, seen=barred|(1<<source);
        q[0]=source; first[source]=-1;
        while(head<tail) {
            int u=q[head++];
            for(int v=1;v<9;v++) {
                if(seen&(1<<v)) continue;
                ++probes;
                if(d2(u,v)>5) continue;
                seen|=1<<v; first[v]=(u==source?v:first[u]);
                if(v==8) return first[v];
                q[tail++]=v;
            }
        }
        return -1;
    }
    void stop(int result) { events|=result; target=-1; due=-1; }
    void lock(int blocked,int dt) {
        const int forbidden=blocked|visited;
        int i=policy?shortest(forbidden):nearest(forbidden);
        if(i<0) { stop(Stuck); return; }
        target=i; due=frame+dt; events|=Launch;
    }
    int tick(int cmd,int blocked) {
        if(cmd<0||cmd>3||blocked<0||blocked>510||(blocked&1)||frame>=1000000) return -1;
        ++frame; events=0; last=-1; probes=0;
        // Inputs are the current switch snapshot. Cancel beats both arrival and cast.
        if(cmd&2) { if(target!=-1) stop(Cancel); return events; }
        if(cmd&1) {
            if(target!=-1) events|=Busy;
            else {
                ++serial; source=0; visited=1; left=budget;
                lock(blocked,32);
            }
        }
        if(target!=-1&&frame==due) {
            if(blocked&(1<<target)) { stop(Miss); return events; }
            last=target; source=target; visited|=1<<target;
            --left; events|=Arrive;
            if(source==8) stop(Win);
            else if(left==0) stop(Empty);
            else lock(blocked,6);
        }
        return events;
    }
};
static Relay r;
extern "C" int reset(int mode,int budget) {
    if(mode<0||mode>1||budget<1||budget>8)return -1;
    r=Relay{}; r.budget=budget; r.policy=mode; return 0;
}
extern "C" int tick(int cmd,int blocked){return r.tick(cmd,blocked);}
extern "C" int get(int i){
    switch(i){
        case 0:return r.frame; case 1:return r.source; case 2:return r.target;
        case 3:return r.due; case 4:return r.visited; case 5:return r.left;
        case 6:return r.serial; case 7:return r.events; case 8:return r.last;
        case 9:return r.probes; default:return -1;
    }
}
