"""Post 20: the smallest truck that ships every parcel in time."""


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
