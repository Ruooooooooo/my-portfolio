#include "Edges.hpp"
// One copy per WebAssembly instance. Use separate instances for parallel boards.
static Pond12::Board map;
extern "C" {
int classify(int raw) { return Pond12::describe(raw); }
int init(int w,int h) { return map.reset(w,h) ? 1 : 0; }
int toggle(int x,int y) { return map.flip(x,y) ? 1 : 0; }
int read_cell(int x,int y) { return map.read(x,y); }
}
