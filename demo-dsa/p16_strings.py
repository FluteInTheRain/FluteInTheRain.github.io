"""Post 16: the longest stretch of a text without a repeat, and with at most a few kinds."""


def longest_unique_slow(text):
    best = 0
    for start in range(len(text)):
        seen = set()
        for char in text[start:]:
            if char in seen:
                break
            seen.add(char)
        best = max(best, len(seen))
    return best


def longest_unique(text):
    last_seen = {}
    left = best = 0
    for right, char in enumerate(text):
        if char in last_seen:
            left = max(left, last_seen[char] + 1)
        last_seen[char] = right
        best = max(best, right - left + 1)
    return best


def longest_with_kinds(text, kinds):
    counts = {}
    left = best = 0
    for right, char in enumerate(text):
        counts[char] = counts.get(char, 0) + 1
        while len(counts) > kinds:
            counts[text[left]] -= 1
            if counts[text[left]] == 0:
                del counts[text[left]]
            left += 1
        best = max(best, right - left + 1)
    return best
