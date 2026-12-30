from Edges import parse, at, code_at, unpack

board = parse("011/010/000")
x = y = 1
north = at(board, x, y - 1)
east  = at(board, x + 1, y)
ne    = at(board, x + 1, y - 1)
print(north, east, ne, north and east and ne)
print(unpack(code_at(board, x, y)))
