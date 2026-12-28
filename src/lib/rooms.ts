export type Room = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  /** Guests included in the base rate. */
  baseOccupancy: number;
  maxAdults: number;
  maxChildren: number;
  sizeSqft: string;
  bed: string;
  view: string;
  chips: string[];
  tags: ("couples" | "families" | "workation")[];
  /** Short amenity badges shown on room cards. */
  badges: string[];
  bedrooms: number;
  /** Nightly rate shown ONLY when the dashboard isn't connected (local demo). Real rates come from the dashboard, set by the owner. */
  demoRate: number;
  /** `src` is a file in /public/photos; without it the slot shows a labelled placeholder. */
  photos: { label: string; tone: string; src?: string }[];
};

const roomShared = {
  badges: ["Couple friendly", "Family friendly", "Wi-Fi"],
  bedrooms: 1,
  tagline: "[One line about the room.]",
  description: "[Short paragraph: what you see when you wake up and what the room is like.]",
  baseOccupancy: 2,
  maxAdults: 2, // a third adult is at the owner's discretion, so it is not bookable online
  maxChildren: 2, // children under 10
  sizeSqft: "[320]",
  bed: "[Bed type]",
  view: "Garden view",
  chips: ["2 adults + 2 children", "[Bed type]", "[320] sq ft", "Ensuite bath"],
  tags: ["couples", "families"] as Room["tags"],
  demoRate: 2500,
};

export const rooms: Room[] = [
  {
    ...roomShared,
    slug: "room-1",
    name: "Room 1",
    photos: [
      { label: "Room 1", tone: "#c9d3ca", src: "/photos/room-teak-bed.jpg" },
      { label: "Bed", tone: "#c9d3ca", src: "/photos/room-teak-bed-angle.jpg" },
      { label: "Entrance", tone: "#c9d3ca", src: "/photos/room-teak-entrance.jpg" },
      { label: "Courtyard", tone: "#c9d3ca", src: "/photos/courtyard-plant-wall.jpg" },
      { label: "Verandah", tone: "#c9d3ca", src: "/photos/verandah-corridor.jpg" },
    ],
  },
  {
    ...roomShared,
    slug: "room-2",
    name: "Room 2",
    photos: [
      { label: "Room 2", tone: "#c9d3ca", src: "/photos/garden-room-entrance.jpg" },
      { label: "Bedroom", tone: "#c9d3ca", src: "/photos/room-cot-1.jpg" },
      { label: "Bedroom, second bed", tone: "#c9d3ca", src: "/photos/room-cot-2.jpg" },
      { label: "Garden", tone: "#c9d3ca", src: "/photos/garden-flower-bed.jpg" },
      { label: "Sit-out garden", tone: "#c9d3ca", src: "/photos/garden-red-salvia.jpg" },
    ],
  },
  {
    ...roomShared,
    slug: "room-3",
    name: "Room 3",
    photos: [
      { label: "Room 3", tone: "#c9d3ca", src: "/photos/room-tiled-king.jpg" },
      { label: "Seating corner", tone: "#c9d3ca", src: "/photos/room-tiled-bed-chair.jpg" },
      { label: "Doorway", tone: "#c9d3ca", src: "/photos/room-tiled-doorway.jpg" },
      { label: "Verandah", tone: "#c9d3ca", src: "/photos/verandah-lanterns.jpg" },
      { label: "Garden", tone: "#c9d3ca", src: "/photos/garden-fountain.jpg" },
    ],
  },
  {
    slug: "whole-home",
    badges: ["Best for groups", "All three rooms", "Secured parking"],
    bedrooms: 3,
    name: "Whole Home",
    tagline: "All three rooms, for a family or group travelling together.",
    description: "[Short paragraph: the whole house is yours, all three rooms plus the verandah and courtyard.]",
    baseOccupancy: 6,
    maxAdults: 6,
    maxChildren: 6,
    sizeSqft: "[2,400]",
    bed: "All three rooms",
    view: "Whole property",
    chips: ["All three rooms", "Verandah", "Courtyard"],
    tags: ["families"],
    demoRate: 7500, // = 3 x the room rate; the dashboard works this out from the rooms' rates
    photos: [
      { label: "The house", tone: "#c9d3ca", src: "/photos/house-front.jpg" },
      { label: "Front gate", tone: "#c9d3ca", src: "/photos/house-front-gate.jpg" },
      { label: "Verandah", tone: "#c9d3ca", src: "/photos/verandah-seating.jpg" },
      { label: "Corridor", tone: "#c9d3ca", src: "/photos/verandah-corridor.jpg" },
      { label: "Grounds", tone: "#c9d3ca", src: "/photos/courtyard-path.jpg" },
    ],
  },
];

export function getRoom(slug: string | null | undefined) {
  return rooms.find((r) => r.slug === slug);
}

export const amenities = [
  "Air-conditioning / ceiling fan",
  "Hot water, rain shower",
  "Wi-Fi ([speed] Mbps)",
  "Work desk",
  "Mosquito net",
  "Kettle, coffee from the estate",
  "Toiletries",
  "Power backup",
];
