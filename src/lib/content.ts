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

export const places = [
  { name: "[Waterfall]", time: "[20 min]", note: "[Best after the monsoon]" },
  { name: "[Wildlife sanctuary]", time: "[45 min]", note: "[Jeep safari, book a day ahead]" },
  { name: "[Temple / heritage site]", time: "[30 min]", note: "[Dress code applies]" },
  { name: "[Viewpoint / trek]", time: "[1 hr]", note: "[Start by 6 am for the view]" },
  { name: "[Airport / railway station]", time: "[1 hr 15 min]", note: "[Pickup available on request]" },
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
  { q: "Are meals included?", a: "No. Rooms are booked on a room-only basis and we don't serve breakfast, lunch or dinner." },
  { q: "Can we bring children or pets?", a: "[Child policy, extra bed charges, and pet rules.]" },
  {
    q: "What is the cancellation policy?",
    a: `You can cancel online until your check-in day. The refund depends on how many days before check-in you cancel (see Policies for the current amounts), and the payment gateway fee is deducted from any refund. Refunds go back through Cashfree to the original payment method in 5 to 7 working days.`,
  },
  { q: "How do I pay?", a: "The full amount is paid online when you book, through Cashfree, UPI, cards, net banking or wallets. Nothing is due at check-in." },
];

export const houseRules = [
  `Check-in from 2 pm, check-out by 11 am`,
  "Every guest must send an Aadhaar card or another government ID to info@ambatturehobothstays.com before arrival",
  "No pets",
  "No smoking",
  "No alcohol",
  "Quiet hours from 10 pm to 4 am",
];
