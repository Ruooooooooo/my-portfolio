#include "Edges.hpp"
int main() {
    Pond12::Board pond;
    if (!pond.reset(3, 3)) return 1;
    pond.flip(1,0);
    pond.flip(2,0);
    pond.flip(1,1);
    if (pond.read(1,1) != Pond12::describe(17)) return 2;
    pond.flip(2,1);
    return pond.read(1,1) == Pond12::describe(19) ? 0 : 3;
}
