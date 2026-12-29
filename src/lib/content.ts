/** Homepage and shared content. */

/** `src` is a file in /public/photos; without it the slide shows a labelled placeholder. */
export const heroSlides: { label: string; caption: string; tone: string; src?: string }[] = [
  { label: "The house", caption: "Welcome to Ambattu Rehoboth Stays", tone: "#3e5a4c", src: "/photos/house-front.jpg" },
  { label: "Verandah evenings", caption: "Evenings on the verandah", tone: "#4b5e3f", src: "/photos/verandah-seating.jpg" },
  { label: "The garden fountain", caption: "Gardens to wander through", tone: "#2f5257", src: "/photos/garden-fountain.jpg" },
  { label: "Courtyard path", caption: "A quiet walk between the rooms", tone: "#56503a", src: "/photos/courtyard-path.jpg" },
];

export const faqs = [
  { q: "How do we reach the homestay?", a: "We are near St Michael's Syro-Malabar Church, Nullatanni, Munnar. Use the Get directions link on the confirmation page, or call us on +91 83040 85273 and we will guide you." },
  { q: "Are meals included?", a: "Breakfast is available: ask your host about it. The room price covers your stay, and lunch and dinner are not served." },
  { q: "How many people can stay, and are children allowed?", a: "Two guests per room. A third adult is at the host's discretion. Two parents with one child are welcome, and two parents with two children under 10 can stay. Pets are not allowed." },
  {
    q: "What is the cancellation policy?",
    a: `You can cancel online until your check-in day. The refund depends on how many days before check-in you cancel (see Policies for the current amounts), and the payment gateway fee is deducted from any refund. Refunds go back through Cashfree to the original payment method in 5 to 7 working days.`,
  },
  { q: "How do I pay?", a: "The full amount is paid online when you book, through Cashfree, UPI, cards, net banking or wallets. Nothing is due at check-in." },
];

/** The house rules; check-in and check-out times come from the dashboard (Settings). */
export const houseRulesFor = (property?: { checkIn: string; checkOut: string }) => [
  `Check-in from ${property?.checkIn ?? "2 pm"}, check-out by ${property?.checkOut ?? "12 noon"}`,
  "Every guest must send an Aadhaar card or another government ID to info@ambatturehobothstays.com before arrival",
  "No pets",
  "No smoking",
  "No alcohol",
  "Quiet hours from 10 pm to 5 am",
];

export const amenities = ["Free parking", "Free Wi-Fi", "Breakfast available", "Private check-in and check-out", "Car hire", "Hot water geyser"];

/** Real guest reviews only, copied word for word from the Google listing. */
/** Excerpts in the guests' own words from Tripadvisor, 2016 to 2017. */
export const abroadReviews = [
  { name: "Seniorbird", from: "Bristol, UK", text: "Spotlessly clean… One of the biggest, softest most comfortable beds I've slept in in India… Anish the owner couldn't be more helpful and friendly." },
  { name: "MonaLinVampire", from: "Portsmouth, UK", text: "We love the room as it is extremely clean and spacious… The host family is very friendly and helpful." },
  { name: "HankMutsaers", from: "Amsterdam", text: "Nice and friendly homestay. Quiet and clean. Good beds and warm shower… And tips on where to hike." },
  { name: "Joanacnp", from: "Lisbon, Portugal", text: "The rooms are spotless and private as they are outside the main house." },
  { name: "Vamithra S", from: "Bangkok, Thailand", text: "Very clean and cosy room and spotless bathroom… Centrally located, walking distance to town." },
];

export const reviews: { name: string; text: string }[] = [
  { name: "Tanya Mariyam Anoj", text: "Had a wonderful 3-day stay here in Munnar. The place is very calm, peaceful, and conveniently located inside Munnar town while still offering a relaxing nature vibe. The host was extremely welcoming, friendly, and helpful throughout our stay. The cleanliness was top-notch, and the rooms were very neat and comfortable. The peaceful atmosphere made our stay even more enjoyable. Highly recommended for anyone looking for a relaxing and comfortable homestay experience in Munnar." },
  { name: "Suriya Narayanan", text: "Wonderful room with awesome scenarios, with flowers, mist and mountain views. Also you will be welcomed by 2 cute kittens." },
  { name: "Ananya Krishna", text: "It is a great budget-friendly stay located conveniently close to the Munnar's main attractions. The hospitality and the neat, well-maintained rooms made our visit truly memorable and hassle-free. Overall, the experience was incredible." },
  { name: "Dustu Mondal", text: "I stayed here for a week One of the best room i never stayed in before and also its budget friendly everyone must stay here 😍" },
];

/** Road distances from the home's map pin (OpenStreetMap routing), rounded. */
export const nearby = [
  { name: "Munnar bus stand", km: 2 },
  { name: "Pothamedu view point", km: 4 },
  { name: "Attukad waterfalls", km: 6 },
  { name: "Lockhart tea museum", km: 9 },
  { name: "Mattupetty dam", km: 11 },
  { name: "Echo Point", km: 17 },
  { name: "Eravikulam National Park", km: 21 },
  { name: "Kochi airport", km: 106 },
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
