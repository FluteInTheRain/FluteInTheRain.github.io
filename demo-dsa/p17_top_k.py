"""Post 17: the K largest numbers, by sorting and with a small heap."""

import heapq


def top_k_sorted(numbers, k):
    return sorted(numbers, reverse=True)[:k]


def top_k(numbers, k):
    best = []
    for number in numbers:
        if len(best) < k:
            heapq.heappush(best, number)
        elif best and number > best[0]:
            heapq.heapreplace(best, number)
    return sorted(best, reverse=True)


def top_words(words, k):
    counts = {}
    for word in words:
        counts[word] = counts.get(word, 0) + 1
    return heapq.nlargest(k, counts, key=counts.get)
