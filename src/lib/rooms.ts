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
  badges: ["Couple friendly", "Family friendly"],
  bedrooms: 1,
  tagline: "A quiet, comfortable room for a couple or a small family.",
  description:
    "A comfortable room at Ambattu Rehoboth Stays in Munnar, for up to two adults and two children aged 11 or under. The house is quiet, with garden around it, and we keep quiet hours from 9 pm to 5 am. Breakfast is available, ask your host. Please email each guest's ID before you arrive.",
  baseOccupancy: 2,
  maxAdults: 2, // a third adult is at the owner's discretion, so it is not bookable online
  maxChildren: 2, // children aged 11 or under
  sizeSqft: "",
  bed: "",
  view: "",
  chips: ["2 adults + 2 children (11 or under)", "Breakfast available", "Quiet hours 9 pm to 5 am"],
  tags: ["couples", "families"] as Room["tags"],
  demoRate: 2500,
};

export const rooms: Room[] = [
  {
    ...roomShared,
    slug: "room-1",
    name: "Private Room",
    photos: [
      { label: "Private Room", tone: "#c9d3ca", src: "/photos/room-teak-bed.jpg" },
      { label: "Bed", tone: "#c9d3ca", src: "/photos/room-teak-bed-angle.jpg" },
      { label: "Entrance", tone: "#c9d3ca", src: "/photos/room-teak-entrance.jpg" },
      { label: "Courtyard", tone: "#c9d3ca", src: "/photos/courtyard-red-path.jpg" },
      { label: "Verandah", tone: "#c9d3ca", src: "/photos/verandah-corridor.jpg" },
    ],
  },
  {
    ...roomShared,
    slug: "room-2",
    name: "Private Room",
    photos: [
      { label: "Private Room", tone: "#c9d3ca", src: "/photos/garden-room-entrance.jpg" },
      { label: "Bedroom", tone: "#c9d3ca", src: "/photos/room-cot-1.jpg" },
      { label: "Bedroom, second bed", tone: "#c9d3ca", src: "/photos/room-cot-2.jpg" },
      { label: "Garden", tone: "#c9d3ca", src: "/photos/garden-hibiscus-bed.jpg" },
      { label: "Sit-out garden", tone: "#c9d3ca", src: "/photos/garden-salvia-uruli.jpg" },
    ],
  },
  {
    ...roomShared,
    slug: "room-3",
    name: "Private Room",
    photos: [
      { label: "Private Room", tone: "#c9d3ca", src: "/photos/room-tiled-king.jpg" },
      { label: "Seating corner", tone: "#c9d3ca", src: "/photos/room-tiled-bed-chair.jpg" },
      { label: "Doorway", tone: "#c9d3ca", src: "/photos/room-tiled-doorway.jpg" },
      { label: "Verandah", tone: "#c9d3ca", src: "/photos/verandah-lanterns.jpg" },
      { label: "Garden", tone: "#c9d3ca", src: "/photos/garden-fountain.jpg" },
    ],
  },
  {
    slug: "whole-home",
    badges: ["Best for groups", "All three rooms"],
    bedrooms: 3,
    name: "All three rooms",
    tagline: "All three rooms, for a family or group travelling together.",
    description: "Take all three rooms together for a family or group, with the verandah and courtyard to yourselves. The price is the three room rates combined. Breakfast is available; quiet hours from 9 pm to 5 am.",
    baseOccupancy: 6,
    maxAdults: 6,
    maxChildren: 6,
    sizeSqft: "",
    bed: "All three rooms",
    view: "",
    chips: ["All three rooms", "Verandah", "Courtyard"],
    tags: ["families"],
    demoRate: 7500, // = 3 x the room rate; the dashboard works this out from the rooms' rates
    photos: [
      { label: "The house", tone: "#c9d3ca", src: "/photos/homestay-front-carport.jpg" },
      { label: "Front gate", tone: "#c9d3ca", src: "/photos/house-front-gate.jpg" },
      { label: "Verandah", tone: "#c9d3ca", src: "/photos/verandah-seating.jpg" },
      { label: "The house from the garden", tone: "#c9d3ca", src: "/photos/homestay-through-garden.jpg" },
      { label: "Grounds", tone: "#c9d3ca", src: "/photos/courtyard-path.jpg" },
    ],
  },
];

export function getRoom(slug: string | null | undefined) {
  return rooms.find((r) => r.slug === slug);
}


/** The identical rooms a guest can take one or two of; all three is the "whole-home" entry. */
export const SINGLE_ROOMS = ["room-1", "room-2", "room-3"];
/** How many rooms a party needs: two adults and two children to a room. */
export const roomsNeeded = (adults: number, children: number) => Math.max(1, Math.ceil(adults / 2), Math.ceil(children / 2));
/** A valid second room for a two-room booking. */
export const isSecondRoom = (first: string, also: string) => also !== first && SINGLE_ROOMS.includes(first) && SINGLE_ROOMS.includes(also);
