#include "MoonKernel232.h"
extern "C" int perform(int key,int len){
  Moon232::State s;
  for(int i=0;i<len;i++){if(!s.Move(key%3))return -1;key/=3;}
  return s.mask|s.path.lit<<2|s.streak<<3|s.open<<5|s.raised<<6|s.path.steps<<7|s.path.loops<<16;
}
