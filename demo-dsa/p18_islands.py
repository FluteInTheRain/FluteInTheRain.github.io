"""Post 18: islands on a map drawn with # for land and . for water."""


def explore(grid, row, col, seen):
    seen.add((row, col))
    stack = [(row, col)]
    size = 0
    while stack:
        row, col = stack.pop()
        size += 1
        for r, c in ((row - 1, col), (row + 1, col), (row, col - 1), (row, col + 1)):
            inside = 0 <= r < len(grid) and 0 <= c < len(grid[0])
            if inside and grid[r][c] == "#" and (r, c) not in seen:
                seen.add((r, c))
                stack.append((r, c))
    return size


def count_islands(grid):
    seen = set()
    islands = 0
    for row in range(len(grid)):
        for col in range(len(grid[0])):
            if grid[row][col] == "#" and (row, col) not in seen:
                islands += 1
                explore(grid, row, col, seen)
    return islands


def largest_island(grid):
    seen = set()
    largest = 0
    for row in range(len(grid)):
        for col in range(len(grid[0])):
            if grid[row][col] == "#" and (row, col) not in seen:
                largest = max(largest, explore(grid, row, col, seen))
    return largest
