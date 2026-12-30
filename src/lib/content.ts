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
  { q: "How many people can stay, and are children allowed?", a: "Each room takes two adults and two children aged 11 or under, and no more. Pets are not allowed." },
  {
    q: "What is the cancellation policy?",
    a: `You can cancel online until your check-in day. The refund depends on how many days before check-in you cancel (see Terms & Conditions for the current amounts), and the payment gateway fee is deducted from any refund. Refunds go back through Cashfree to the original payment method in 10 days.`,
  },
  { q: "How do I pay?", a: "The full amount is paid online when you book, through Cashfree, UPI, cards, net banking or wallets. Nothing is due at check-in." },
  { q: "Can I check in early or check out late?", a: "Please tell us in advance. We will try to arrange it, depending on availability. Standard times are on our Terms & Conditions page." },
  { q: "What if my travel plans change?", a: "To change your dates or booking, email info@ambatturehobothstays.com with your booking ID; changes depend on availability. To cancel, use Cancel a booking on this website, and the refund follows our cancellation policy." },
  { q: "How far are the bus stand, railway station and airport?", a: "Munnar bus stand is about 2 km away. The nearest major railway station, Aluva, is about 109 km, and Kochi airport about 106 km, both by hill road, so allow at least 3 hours." },
  { q: "What are the best places to visit nearby?", a: "Pothamedu view point (4 km), Attukad waterfalls (6 km), the Lockhart tea museum (9 km), Mattupetty dam (11 km), Echo Point (17 km) and Eravikulam National Park (21 km)." },
  { q: "What can I experience while staying here?", a: "Wake up to tea hills and flower gardens, and visit the tea museum, take a jeep safari or walk nature trails. Ask your host for help planning the day." },
];

/** The house rules; check-in and check-out times come from the dashboard (Settings). */
/** Terms, grouped as the Terms & Conditions page shows them. */
export const termsFor = (property?: { checkIn: string; checkOut: string }) => ({
  general: [
    "These terms apply to bookings made through this website, by phone, or through any third-party source where our brand is listed",
    "The homestay acts solely as a facilitator of accommodation services. It is independently run and is not under any other organisation",
    "This website describes and displays the homestay and its services, and lets you book them",
    "By booking, you confirm and warrant that you are acting in your personal capacity and not on behalf of any business, enterprise, association or other legal entity. Company, group and campus bookings are arranged with us directly",
    "The homestay may amend or revise these terms, in whole or in part, at any time at its sole discretion. The terms in effect when you book apply to that reservation, so please review them from time to time",
    "You are responsible for having the device, software and internet connection needed to use this website, complete a booking and receive booking notifications",
  ],
  service: [
    "The homestay reserves the right, at its sole discretion, to deny service",
  ],
  authority: [
    "By using this website or placing a booking, you confirm that you are at least 18 years old and have the legal capacity to enter into a binding agreement, for yourself and for anyone you book for",
  ],
  binding: [
    "All bookings should be made through this website",
    "Any earlier verbal assurance, marketing or promotion that is not expressly included in your digital booking confirmation is for information only and is not part of the agreement between you and the homestay",
  ],
  reservation: [
    "All bookings are subject to availability",
    "The full amount is paid online when you book; nothing is due at check-in",
    "Room rates may change with availability and season",
    "Guests must be 18 or older. Anyone under 18 without a parent needs a written consent letter from a parent",
    "Each room takes two adults and two children aged 11 or under, and no more",
    "Anyone aged 12 or older counts as an adult. If a guest listed as a child is found to be 12 or older, we will charge for an additional room",
    "Images are for representation only; the actual room may differ in colour or layout",
  ],
  checkIn: [
    `Check-in from ${property?.checkIn ?? "12 pm"}, check-out by ${property?.checkOut ?? "10 am"}`,
    "For an early check-in or check-out, please tell us in advance",
    "Every guest must send a copy of one ID to info@ambatturehobothstays.com before arrival: Aadhaar card, driving licence, voter ID or passport",
    "Couples: both must be 18 or older and each must show valid ID",
    "Visitors who are not staying are not allowed beyond the reception",
  ],
  stay: [
    "Quiet hours from 9 pm to 5 am",
    "All rooms are non-smoking",
    "Alcohol is not allowed inside the rooms, and we do not sell or serve it",
    "Unlawful activities, including gambling, prostitution, illegal drugs and illegal goods, are strictly prohibited",
    "Firearms, ammunition, explosives and other weapons are strictly forbidden on the premises",
    "Parking is subject to availability",
  ],
  food: [
    "Breakfast is available: ask your host about it. Lunch and dinner are not served",
    "Outside food and drinks are allowed (no alcohol in the rooms)",
  ],
  pets: ["No pets", "For pet-related questions, call us on +91 83040 85273"],
  foreign: ["All foreign nationals must have a valid passport with a valid visa"],
  obligations: [
    "Give correct names, contact details and ID when you book and check in",
    "Follow these terms and the law, and make sure everyone in your booking does too",
    "Treat the property, the hosts, other guests and neighbours with care and respect",
    "Pay for any damage or loss caused by you or your guests",
    "Keep your own belongings, valuables and vehicle safe",
  ],
  forceMajeure: [
    "The homestay is not responsible for delay or failure caused by events beyond its reasonable control, such as floods, landslides, severe weather, epidemics, strikes, road closures, power or network failure, or government orders",
    "If we cannot give you the room you booked, we will try to offer a comparable room or stay. If you do not accept it or none is available, we will refund what you paid for the nights you could not use",
  ],
  liability: [
    "To the extent the law allows, the homestay is not liable for loss or theft of belongings or vehicles, or for indirect losses such as missed travel or lost earnings",
    "To the extent the law allows, the homestay's total liability for a booking is limited to the amount paid for it",
    "Nothing in these terms limits any liability or consumer right that cannot be limited by law",
  ],
  disclaimer: [
    "Information on this website, including distances, photos and nearby places, is given for guidance and may change",
    "By booking, you consent to being contacted by phone, WhatsApp or email about your stay, and to your data being used as described in our privacy notice",
    "We collect your information and may also use it to send you offers and updates about the homestay. You can opt out at any time by writing to info@ambatturehobothstays.com",
  ],
  acknowledgement: [
    "By placing a booking, you acknowledge that you have read, understood and agreed to these Terms & Conditions, including the cancellation and refund policy",
  ],
});

export const houseRulesFor = (property?: { checkIn: string; checkOut: string }) => {
  const t = termsFor(property);
  return [...t.reservation, ...t.checkIn, ...t.stay, ...t.food, ...t.pets, ...t.foreign]; // the legal terms stay on /terms
};

export const amenities = ["Free parking", "Free Wi-Fi", "Breakfast available", "Private check-in and check-out", "Car hire", "Hot water geyser"];

/** Real guest reviews only, copied word for word from the Google listing. */
/** Our short summaries of Tripadvisor reviews (2016 to 2017), not quotes. */
export const abroadReviews = [
  { name: "Seniorbird", from: "Bristol, UK", text: "Found it spotless and peaceful, with a very comfortable bed and a helpful host." },
  { name: "MonaLinVampire", from: "Portsmouth, UK", text: "Loved the clean, spacious room, the sitting area outside and the friendly family." },
  { name: "HankMutsaers", from: "Amsterdam", text: "Enjoyed the quiet, clean stay, good beds, warm shower and hiking tips." },
  { name: "Joanacnp", from: "Lisbon, Portugal", text: "Said the rooms are spotless and private, with nice people around." },
  { name: "Vamithra S", from: "Bangkok, Thailand", text: "Liked the clean, cosy room, the view and the walk to town." },
];

export const reviews: { name: string; text: string }[] = [
  { name: "Tanya Mariyam Anoj", text: "Had a wonderful 3-day stay here in Munnar. The place is very calm, peaceful, and conveniently located… The cleanliness was top-notch, and the rooms were very neat and comfortable." },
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
