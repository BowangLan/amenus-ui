// Fictional channel, description, and discussion fixtures for the local watch experience.
export const watchDetails = {
  1: [
    "284K",
    "24K",
    "Three trains, four countries, and no rush. I took the long way across the Alps to see what you miss when you fly over them.",
    "That last stretch through the mountains was worth the whole trip.",
  ],
  2: [
    "76K",
    "8.4K",
    "A closer look at the details that make everyday interfaces feel better: focus states, timing, alignment, and buttons that feel good to press.",
    "The bit about making the pressed state feel different, not just darker, clicked for me.",
  ],
  3: [
    "530K",
    "42K",
    "A late-night listening session: soft drums, warm keys, and a few records pulled from the back of the shelf.",
    "Found my go-to soundtrack for late deadlines.",
  ],
  4: [
    "186K",
    "16K",
    "From early telescope sketches to spacecraft observations, here’s how we figured out what Saturn’s rings are actually made of.",
    "Seeing the rings explained at more than one scale really helped.",
  ],
  5: [
    "38K",
    "5K",
    "A small game design experiment: how much can you do with just two buttons? I kept the best mistakes in the edit.",
    "The first prototype already looked like something I’d play.",
  ],
  6: [
    "92K",
    "12K",
    "A short walk through Tokyo after a summer storm. No narration, just side streets, reflections, and the last trains home.",
    "The reflections made this feel like a different city.",
  ],
  7: [
    "21K",
    "2.7K",
    "One lens, one roll, and an afternoon with no shoot list. Here are the frames I kept and a few I almost missed.",
    "The contact sheet was my favorite part.",
  ],
  8: [
    "47K",
    "4.2K",
    "A small dashboard that works offline first. We’ll start with a local store and build up the interface without needing a server.",
    "Appreciate seeing the offline path before any of the polish.",
  ],
  9: [
    "67K",
    "11K",
    "Before layout software, designers cut, pasted, transferred, and printed every decision by hand. I tried a few of their methods.",
    "The hand-cut type has a character I miss in digital work.",
  ],
  10: [
    "92K",
    "1.4K",
    "Forty-five seconds of storefronts opening and the city finding its rhythm.",
    "The first train shot is lovely.",
  ],
  11: [
    "67K",
    "2.2K",
    "Four ink colors and a sheet of paper: a tiny experiment in constraints.",
    "Four colors suddenly feels like plenty.",
  ],
  12: [
    "530K",
    "6.1K",
    "A few favorites from the listening room, picked for a slow evening at home.",
    "This felt like being handed a mixtape.",
  ],
} satisfies Record<
  number,
  readonly [subscribers: string, likes: string, description: string, comment: string]
>
