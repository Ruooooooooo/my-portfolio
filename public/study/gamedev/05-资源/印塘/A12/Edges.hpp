#pragma once
// C++17. No heap, no standard headers required. One board per owner.
namespace Pond12 {
constexpr unsigned spin(unsigned m) {
    const unsigned a=m&15u, b=(m>>4)&15u;
    return (((a*2u)&15u)+(a>>3)) | ((((b*2u)&15u)+(b>>3))<<4);
}
constexpr int describe(int raw) {
    if(raw<0 || raw>255) return -2;
    constexpr unsigned pairs[4]={3u,6u,12u,9u};
    unsigned m=static_cast<unsigned>(raw), n=m&15u;
    for(unsigned k=0;k<4;++k)
        if((n & pairs[k])==pairs[k]) n|=m & (16u<<k);
    unsigned base=n, s=n;
    for(unsigned i=1;i<4;++i){
        s=spin(s);
        if(s<base)base=s;
    }
    s=base;
    for(unsigned turn=0;turn<4;++turn){
        if(s==n) return static_cast<int>(m|(n<<8)|(base<<16)|(turn<<24));
        s=spin(s);
    }
    return -2;
}

class Board {
    int width=0,height=0;
    static constexpr int capacity=64*48;
    unsigned char wet[capacity]{};
    int result[capacity]{};
    bool valid(int x,int y) const {
        return x>=0 && y>=0 && x<width && y<height;
    }
    bool water(int x,int y) const {
        return valid(x,y) && wet[y*width+x]!=0;
    }
    void refresh(int x,int y) {
        if(!valid(x,y))return;
        const int k=y*width+x;
        if(!wet[k]){result[k]=-1; return;}
        constexpr int step[8][2]={{0,-1},{1,0},{0,1},{-1,0},{1,-1},{1,1},{-1,1},{-1,-1}};
        unsigned mask=0;
        for(unsigned d=0;d<8;++d)
            if(water(x+step[d][0],y+step[d][1]))mask|=1u<<d;
        result[k]=describe(static_cast<int>(mask));
    }
public:
    bool reset(int w,int h) {
        if(w<1 || w>64 || h<1 || h>48)return false;
        width=w;height=h;
        for(int k=0;k<w*h;++k){wet[k]=0; result[k]=-1;}
        return true;
    }
    int read(int x,int y) const {return valid(x,y)?result[y*width+x]:-2;}
    bool flip(int x,int y) {
        if(!valid(x,y))return false;
        wet[y*width+x]^=1u;
        for(int j=y-1;j<=y+1;++j)
            for(int i=x-1;i<=x+1;++i)refresh(i,j);
        return true;
    }
};
static_assert(describe(17)==(17 | (1<<8) | (1<<16)));
static_assert((describe(19)>>8 & 255)==19);
static_assert(spin(137)==19);
}
