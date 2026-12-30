#pragma once
// Pure C++17 teaching kernel. Only the first room, unlike the JS/C# board.
namespace Moon232 {
struct XY { int x=0,y=0; };
struct Ray {
  XY point[10]{};
  int length=0,steps=0,lit=0,loops=0;
  void add(int x,int y){if(length<10)point[length++]={x,y};}
};
inline Ray Trace(int mask){
  Ray p;
  int x=0,y=5,d=0;
  constexpr int ux[4]={1,0,-1,0},uy[4]={0,1,0,-1};
  bool seen[252]{};
  p.add(x,y);
  for(;;){
    x+=ux[d];y+=uy[d];
    if(x<0||x>8||y<0||y>6){p.add(x-ux[d],y-uy[d]);break;}
    const int key=((y*9+x)*4+d);
    if(seen[key]){++p.loops;p.add(x,y);break;}
    seen[key]=true;
    ++p.steps;
    if((x==1&&(y==2||y==3))||(y==3&&(x==5||x==6))||(x==6&&y>=5)){p.add(x,y);break;}
    if(x==8&&y==1){p.lit=1;p.add(x,y);break;}
    if(x==3&&(y==1||y==5)){
        const int bit=y==5?1:2;
        p.add(x,y);
        d=(mask&bit)?(5-d)%4:3-d;
    }
  }
  return p;
}
struct State {
  int mask=3,streak=0,open=0,raised=0;
  Ray path{};
  bool Move(int op){
    if(op<0||op>2||mask<0||mask>3||streak<0||streak>3||(open!=0&&open!=1))return false;
    if(op!=2)mask^=1<<op;
    path=Trace(mask);
    streak=path.lit?(streak<3?streak+1:3):0;
    raised=!open&&streak==3;
    open|=raised;return true;
  }
};
}
