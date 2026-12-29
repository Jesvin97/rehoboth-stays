/** Travel Stories: general guides to Munnar. Add `image: "/photos/…"` to a story once its real photo arrives. */
export type Story = { slug: string; title: string; summary: string; body: string[]; image?: string };

export const stories: Story[] = [
  {
    slug: "morning-in-the-tea-hills",
    title: "A morning in the tea hills",
    summary: "Mist, green slopes and the story behind your cup of tea.",
    body: [
      "Mornings in Munnar often begin in mist. As it lifts, the slopes show row after row of clipped tea bushes, with pickers already at work.",
      "Take an early walk before the day warms up, and carry a light jacket: the hills can be cool even when the plains are hot.",
      "To see how the leaf becomes tea, visit one of the town's tea museums. Ask your host which is open and when, as timings change.",
    ],
  },
  {
    slug: "eravikulam-and-the-nilgiri-tahr",
    title: "Eravikulam and the Nilgiri tahr",
    summary: "High grasslands and a mountain goat found only in these southern hills.",
    body: [
      "Eravikulam National Park protects rolling high grassland and the Nilgiri tahr, a wild mountain goat of the Western Ghats.",
      "Visitors are taken up by the park's own vehicles, and you can often see tahr close to the path. Please do not feed or touch them.",
      "The park usually closes for some weeks early in the year, when the tahr have their young. Check that it is open before you plan your day, and go early to avoid queues.",
    ],
  },
  {
    slug: "mattupetty-echo-point-top-station",
    title: "Mattupetty, Echo Point and Top Station",
    summary: "One road, three stops: a dam lake, an echo and a view above the clouds.",
    body: [
      "Start at Mattupetty, where a dam holds a long lake ringed by hills. Boating is offered when conditions allow.",
      "Further along, Echo Point is a lakeside stop where visitors call out across the water and wait for the reply.",
      "Top Station, farther up near the Tamil Nadu side, is known for wide views. Cloud often fills the valley, so a clear morning is your best chance.",
    ],
  },
  {
    slug: "waterfalls-and-viewpoints-close-by",
    title: "Waterfalls and viewpoints close by",
    summary: "Short trips to Pothamedu and Attukad when you have half a day.",
    body: [
      "Pothamedu view point looks out over tea, coffee and cardamom country. It is a gentle outing for late afternoon.",
      "Attukad waterfalls are at their fullest in and just after the monsoon. Stay behind barriers: rocks near falling water are slippery.",
      "The roads are narrow and winding, so allow more time than the distance suggests.",
    ],
  },
  {
    slug: "when-to-visit-munnar",
    title: "When to visit Munnar",
    summary: "Cool winters, green monsoons and a flower that blooms once in twelve years.",
    body: [
      "September to March is popular: days are pleasant and nights are cold, especially around December and January.",
      "June to August brings heavy monsoon rain. The hills are at their greenest, but roads can be slow and some spots may close.",
      "Neelakurinji, the blue flower that turns hillsides violet, blooms about once every twelve years. The last great bloom was in 2018.",
    ],
  },
];
