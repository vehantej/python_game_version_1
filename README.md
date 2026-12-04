# PyArena

The combined app serves the home page, Python path, lesson studio, and boss fight from one origin:

- `/` — PyArena home page
- `/map` — Python path map
- `/play-preview?topic=topic-1` — selected lesson
- `/boss-fight?lesson=1&stones=5` — boss fight

Run it from this directory:

```powershell
npm ci
npm run dev
```

Progress is stored in this browser. The route handoffs remain on the same origin.
