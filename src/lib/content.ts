import { describeTiers } from "./cancellation";
/** Homepage and shared content. Bracketed text is placeholder copy. */

/** `src` is a file in /public/photos; without it the slide shows a labelled placeholder. */
export const heroSlides: { label: string; caption: string; tone: string; src?: string }[] = [
  { label: "The house", caption: "[Welcome to the estate]", tone: "#3e5a4c", src: "/photos/house-front.jpg" },
  { label: "Verandah evenings", caption: "[Evenings on the verandah]", tone: "#4b5e3f", src: "/photos/verandah-seating.jpg" },
  { label: "The garden fountain", caption: "[Gardens to wander through]", tone: "#2f5257", src: "/photos/garden-fountain.jpg" },
  { label: "Courtyard path", caption: "[A quiet walk between the rooms]", tone: "#56503a", src: "/photos/courtyard-path.jpg" },
];

export const stats = [
  { value: "[N] rooms", label: "Private, family-run" },
  { value: "[N] acres", label: "Of [coffee / spice / paddy]" },
  { value: "Since [Year]", label: "Hosting guests" },
  { value: "[4.9] / 5", label: "[N] reviews on [Google / Airbnb]" },
];

export const roomFilters = [
  { id: "all", label: "All rooms" },
  { id: "couples", label: "Couples" },
  { id: "families", label: "Families" },
  { id: "workation", label: "Workation" },
] as const;

export const experiences = [
  {
    id: "estate-walk",
    tab: "Estate walk",
    title: "Plantation walk with your host",
    meta: "90 min, Complimentary, Every morning",
    description: "[Walk through coffee, pepper and cardamom; see how each is grown, picked and dried.]",
  },
  {
    id: "cooking",
    tab: "Cook with us",
    title: "Cook a Kerala meal with the family",
    meta: "2 hrs, ₹[PRICE] per person",
    description: "[Grind the masala, make appam and stew, then sit down and eat what you cooked.]",
  },
  {
    id: "boat",
    tab: "Country boat",
    title: "Sunrise on a country boat",
    meta: "1 hr, ₹[PRICE] per boat, On request",
    description: "[A local boatman takes you along the river while the village wakes up.]",
  },
  {
    id: "ayurveda",
    tab: "Ayurveda",
    title: "Ayurveda massage at home",
    meta: "60 min, ₹[PRICE], Visiting therapist",
    description: "[A certified therapist comes to the house for abhyanga or a head massage.]",
  },
];

/**
 * Places to visit, grouped by the direction you travel from the home.
 * Drive times are not included yet; add `time` to a place when known.
 */
export const placeGroups: { direction: string; places: { name: string; time?: string }[] }[] = [
  {
    direction: "Mattupetty",
    places: [
      { name: "Forest Flower Garden" },
      { name: "Photo Point" },
      { name: "Elephant Park" },
      { name: "Mattupetty Dam & Boating" },
      { name: "Elephant Arrival Spot" },
      { name: "Film Shooting Point" },
      { name: "Echo Point" },
      { name: "Kundale Lake" },
      { name: "Top Station View" },
    ],
  },
  {
    direction: "Coimbatore",
    places: [
      { name: "Tea Museum (Nullathanni Road)" },
      { name: "Nyayamakad Waterfalls View" },
      { name: "Eravikulam National Park (Rajamala)" },
      { name: "Lakkam Waterfalls" },
      { name: "Sandalwood & Bamboo Forest" },
      { name: "Muniyara" },
      { name: "Thoovanam Waterfalls View" },
      { name: "Green Valley View" },
      { name: "Chinnar Wildlife Sanctuary" },
    ],
  },
  {
    direction: "Cochin",
    places: [
      { name: "Blossom Park" },
      { name: "Pothamedu View Point" },
      { name: "Attukkad Waterfalls" },
      { name: "Sunset Point" },
      { name: "Dream Land & Wonder Valley" },
      { name: "Chenkulam Dam" },
      { name: "Spice Garden" },
      { name: "Kallar Waterfalls" },
    ],
  },
  {
    direction: "Thekkady",
    places: [
      { name: "Botanical Garden" },
      { name: "Lockhart Gap & Rock Cave" },
      { name: "Power House Waterfalls" },
      { name: "Resort Village View" },
      { name: "Anayirangal Dam View" },
      { name: "Spice & Tea Garden Plantation Visit" },
    ],
  },
];

export const reviews = [
  { text: "[Real guest review about the hosts, 2 lines.]", who: "[Guest], [City], [Month Year]", source: "Google" },
  { text: "[Real guest review about the food, 2 lines.]", who: "[Guest], [City], [Month Year]", source: "Airbnb" },
  { text: "[Real guest review about the rooms and the quiet, 2 lines.]", who: "[Guest], [City], [Month Year]", source: "Google" },
  { text: "[Real guest review about the experiences, 2 lines.]", who: "[Guest], [City], [Month Year]", source: "Booking.com" },
];

export const faqs = [
  { q: "How do we reach the homestay?", a: "[Nearest airport and station, drive time, road condition, and pickup charges.]" },
  { q: "Is there mobile network and Wi-Fi?", a: "[Which carriers work, Wi-Fi speed, and whether it suits remote work.]" },
  { q: "Are meals included?", a: "Breakfast is included with every stay. Choose the all-meals plan when you book, or ask us for lunch and dinner during your stay." },
  { q: "Can we bring children or pets?", a: "[Child policy, extra bed charges, and pet rules.]" },
  {
    q: "What is the cancellation policy?",
    a: `You can cancel online until your check-in day. The refund depends on how many days before check-in you cancel. ${describeTiers()}. Refunds go back through Cashfree to the original payment method in 5 to 7 working days.`,
  },
  { q: "How do I pay?", a: "The full amount is paid online when you book, through Cashfree, UPI, cards, net banking or wallets. Nothing is due at check-in." },
];

export const houseRules = [
  `Check-in from 2 pm, check-out by 11 am`,
  "Government ID for every guest",
  "No loud music after [10 pm]",
  "[No smoking inside the house]",
];
