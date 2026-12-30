"""Reference for the printed pond borders. Python 3.10+. No dependencies."""
import argparse, json, sys

# Board origin: top-left. A '1' is wet. North, E, S, W, then NE, SE, SW, NW.
STEPS = ((0,-1), (1,0), (0,1), (-1,0), (1,-1), (1,1), (-1,1), (-1,-1))
def rule(raw):
    if type(raw) is not int or not 0 <= raw <= 255:
        raise ValueError('expected mask 0..255')
    edges = raw & 15
    for i in range(4):
        a, b = 1 << i, 1 << ((i+1)%4)
        if (edges & a) and (edges & b):
            edges |= raw & (16 << i)
    return edges

def spin(bits):
    """Clockwise one quarter: north -> east, NE -> SE."""
    result = 0
    for i,(x,y) in enumerate(STEPS):
        if bits & (1<<i):
            result |= 1 << STEPS.index((-y,x))
    return result

def tile(raw):
    n = rule(raw)
    versions=[n]
    for _ in range(3):versions.append(spin(versions[-1]))
    base=min(versions)
    turns=(-versions.index(base)) % 4
    # Choose the smallest non-negative clockwise rotation restoring n.
    v=base
    for t in range(turns+1):
        if v==n:return n,base,t
        v=spin(v)
    raise AssertionError(raw)

TABLE=[(raw, *tile(raw)) for raw in range(256)]
def packed(raw):
    return sum(x<<(8*k) for k,x in enumerate(TABLE[raw]))
WORDS=[packed(q) for q in range(256)]
def unpack(value):
    if value == -1:return None
    if value < 0:raise ValueError('invalid coordinate')
    return [(value>>(8*k))&255 for k in range(4)]

def parse(code):
    rows=code.split('/')
    if not 1<=len(rows)<=48 or not 1<=len(rows[0])<=64:
        raise ValueError("width 1..64 and height 1..48")
    if any(len(q)!=len(rows[0]) or set(q)-{'0','1'} for q in rows):
        raise ValueError("expected rectangular rows of 0 or 1")
    return [list(map(int,q)) for q in rows]

def at(board,x,y):
    cols=len(board[0]);rows=len(board)
    return 0<=x<cols and 0<=y<rows and board[y][x]==1

def code_at(board,x,y):
    if not 0<=x<len(board[0]) or not 0<=y<len(board):return -2
    if not at(board,x,y):return -1
    mask=sum((1<<k) for k,(i,j) in enumerate(STEPS) if at(board,x+i,y+j))
    return WORDS[mask]

def all_cells(code):
    b=parse(code)
    return [code_at(b,x,y) for y in range(len(b)) for x in range(len(b[0]))]

def record(code):
    return dict(board=code, fields=['raw','edge','base','turns'], cells=[unpack(t) for t in all_cells(code)])

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('board',nargs='?',default='011/010/000')
    p.add_argument('--table',action='store_true')
    p.add_argument('--batch',action='store_true',help='read boards from stdin, output packed integers')
    a=p.parse_args()
    if a.table:print(json.dumps(TABLE))
    elif a.batch:
        for s in sys.stdin:print(','.join(map(str,all_cells(s.rstrip('\r\n')))))
    else:print(json.dumps(record(a.board),indent=1))
if __name__=='__main__':main()
