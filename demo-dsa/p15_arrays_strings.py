"""Post 15: four array and string problems, each with a slow and a fast answer."""


def pair_with_sum_slow(numbers, target):
    for left in range(len(numbers)):
        for right in range(left + 1, len(numbers)):
            if numbers[left] + numbers[right] == target:
                return left, right
    return None


def pair_with_sum(numbers, target):
    left, right = 0, len(numbers) - 1
    while left < right:
        total = numbers[left] + numbers[right]
        if total == target:
            return left, right
        if total < target:
            left += 1
        else:
            right -= 1
    return None


def pair_unsorted(numbers, target):
    seen = {}
    for position, number in enumerate(numbers):
        if target - number in seen:
            return seen[target - number], position
        seen[number] = position
    return None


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


def count_ranges_slow(numbers, total):
    count = 0
    for start in range(len(numbers)):
        running = 0
        for number in numbers[start:]:
            running += number
            count += running == total
    return count


def count_ranges(numbers, total):
    seen = {0: 1}
    running = count = 0
    for number in numbers:
        running += number
        count += seen.get(running - total, 0)
        seen[running] = seen.get(running, 0) + 1
    return count


def days_needed(weights, capacity):
    days, load = 1, 0
    for weight in weights:
        if load + weight > capacity:
            days += 1
            load = 0
        load += weight
    return days


def smallest_capacity_slow(weights, days):
    capacity = max(weights)
    while days_needed(weights, capacity) > days:
        capacity += 1
    return capacity


def smallest_capacity(weights, days):
    low, high = max(weights), sum(weights)
    while low < high:
        middle = (low + high) // 2
        if days_needed(weights, middle) <= days:
            high = middle
        else:
            low = middle + 1
    return low
