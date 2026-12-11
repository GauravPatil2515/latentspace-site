# Why Spotify Had to Fake Randomness (`spotify_shuffle.py`)

True Fisher–Yates randomness produces streaks — hearing the exact same artist 3 times in a row feels broken to human ears.

## The Fix: Balanced Dithering

Spotify replaced pure uniform shuffling with a **balanced dithering algorithm** that spreads each artist's tracks evenly across the playlist timeline with small controlled jitter.

```python
import random

def balanced_shuffle(tracks_by_artist):
    buckets = []
    for artist, songs in tracks_by_artist.items():
        n = len(songs)
        offset = random.uniform(0, 1 / n)
        for i, song in enumerate(songs):
            pos = (i / n) + offset + random.uniform(-0.08 / n, 0.08 / n)
            buckets.append((pos % 1.0, artist, song))
    return [item for _, _, item in sorted(buckets)]
```

Instead of clumping, every artist gets evenly spaced intervals while still feeling unpredictable.
