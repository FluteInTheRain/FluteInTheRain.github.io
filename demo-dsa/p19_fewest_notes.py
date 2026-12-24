"""Post 19: pay an exact amount with as few notes as possible."""

import math


def largest_first(notes, amount):
    used = 0
    for note in sorted(notes, reverse=True):
        used += amount // note
        amount %= note
    return used if amount == 0 else None


def fewest_notes_slow(notes, amount):
    if amount == 0:
        return 0
    counts = [fewest_notes_slow(notes, amount - note) for note in notes if note <= amount]
    return min((count + 1 for count in counts if count is not None), default=None)


def fewest_notes(notes, amount):
    best = [0] + [math.inf] * amount
    for total in range(1, amount + 1):
        for note in notes:
            if note <= total:
                best[total] = min(best[total], best[total - note] + 1)
    return best[amount] if best[amount] < math.inf else None


def notes_used(notes, amount):
    best = [0] + [math.inf] * amount
    last = [None] * (amount + 1)
    for total in range(1, amount + 1):
        for note in notes:
            if note <= total and best[total - note] + 1 < best[total]:
                best[total] = best[total - note] + 1
                last[total] = note
    if best[amount] == math.inf:
        return None
    used = []
    while amount > 0:
        used.append(last[amount])
        amount -= last[amount]
    return used
