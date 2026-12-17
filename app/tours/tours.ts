import type { Photo } from "../fleet/vehicles";
import { TOUR_PHOTOS } from "./tourPhotos";

export type TourData = {
  group: string; // which filter pill the tour sits under ("" = no group)
  selected: boolean;
  favourite: boolean; // "most popular": shown on the default "All" view
  price: number; // "from £"; 0 hides the price
  duration: string; // e.g. "Full day"; blank hides it
  included: string[];
  description: string;
  photos: Photo[];
};

export type TourDef = { slug: string; name: string } & TourData;

// Groups are just names. A tour whose group is "" (or a group that no longer exists) is ungrouped.
export const DEFAULT_TOUR_GROUPS = ["Day trips from London", "Countryside & heritage", "Multi-day tours", "Retreat tours"];

export const TOUR_INCLUDED_OPTIONS = [
  "Chauffeur-driven",
  "Flexible itinerary",
  "Hotel pick-up",
  "Door-to-door service",
  "Entry tickets arranged",
  "Guide on request",
  "Photo stops",
  "Bottled water",
  "Wi-Fi",
  "Refreshments",
  "Picnic hamper",
  "Umbrellas",
  "Luggage handling",
  "Accommodation booked",
  "Restaurant bookings",
  "Fixed price quote",
  "Child seats on request",
];

type Base = Omit<TourDef, "photos" | "selected" | "group"> & { category: string };

const base: Base[] = [
  // Day trips from London
  { slug: "windsor-castle", name: "Windsor Castle", category: "Day trips from London", favourite: true, price: 220, duration: "Full day",
    included: ["Chauffeur-driven", "Hotel pick-up", "Entry tickets arranged", "Bottled water"],
    description: "The world's oldest inhabited castle, only a short drive from London. Visit the State Apartments and St George's Chapel, then stroll through Windsor's streets by the river." },
  { slug: "oxford", name: "Oxford", category: "Day trips from London", favourite: true, price: 380, duration: "Full day",
    included: ["Chauffeur-driven", "Hotel pick-up", "Guide on request", "Photo stops", "Bottled water"],
    description: "Dreaming spires, ancient colleges and quiet quadrangles. Explore the university city at your own pace, with a chauffeur to take you on to lunch or the Cotswolds." },
  { slug: "cambridge", name: "Cambridge", category: "Day trips from London", favourite: false, price: 400, duration: "Full day",
    included: ["Chauffeur-driven", "Hotel pick-up", "Guide on request", "Bottled water"],
    description: "Wander the colleges, watch the punts on the Cam and visit King's College Chapel. An easy and elegant day out from London." },
  { slug: "hampton-court-palace", name: "Hampton Court Palace", category: "Day trips from London", favourite: false, price: 220, duration: "Full day",
    included: ["Chauffeur-driven", "Hotel pick-up", "Entry tickets arranged", "Bottled water"],
    description: "Henry VIII's Tudor palace beside the Thames, with its great kitchens, state rooms, famous maze and acres of formal gardens." },
  { slug: "leeds-castle", name: "Leeds Castle", category: "Day trips from London", favourite: false, price: 380, duration: "Full day",
    included: ["Chauffeur-driven", "Hotel pick-up", "Entry tickets arranged", "Picnic hamper"],
    description: "A medieval castle on an island in a lake in the Kent countryside, often called the loveliest castle in England. Combine it with a visit to Canterbury." },
  { slug: "canterbury", name: "Canterbury", category: "Day trips from London", favourite: false, price: 380, duration: "Full day",
    included: ["Chauffeur-driven", "Hotel pick-up", "Guide on request", "Photo stops"],
    description: "A great cathedral city with a history stretching back to the Romans and Chaucer. Explore the cathedral, the medieval lanes and the riverside." },

  // Countryside & heritage
  { slug: "cotswolds", name: "The Cotswolds", category: "Countryside & heritage", favourite: true, price: 520, duration: "Full day",
    included: ["Chauffeur-driven", "Flexible itinerary", "Photo stops", "Restaurant bookings", "Bottled water"],
    description: "Honey-stone villages, rolling hills and village pubs. Your chauffeur adapts the route to your pace, with stops at the prettiest villages and a lunch booked in advance." },
  { slug: "bath", name: "Bath", category: "Countryside & heritage", favourite: true, price: 560, duration: "Full day",
    included: ["Chauffeur-driven", "Hotel pick-up", "Entry tickets arranged", "Guide on request"],
    description: "A Georgian spa city built from golden stone. Visit the Roman Baths and the abbey, walk the Royal Crescent and cross Pulteney Bridge." },
  { slug: "stonehenge", name: "Stonehenge", category: "Countryside & heritage", favourite: true, price: 480, duration: "Full day",
    included: ["Chauffeur-driven", "Hotel pick-up", "Entry tickets arranged", "Bottled water"],
    description: "Britain's most famous prehistoric monument, on Salisbury Plain. Pair it with Salisbury Cathedral or Avebury for a day through ancient England." },
  { slug: "blenheim-palace", name: "Blenheim Palace", category: "Countryside & heritage", favourite: false, price: 400, duration: "Full day",
    included: ["Chauffeur-driven", "Hotel pick-up", "Entry tickets arranged", "Picnic hamper"],
    description: "The birthplace of Winston Churchill and one of Britain's grandest houses, set in vast parkland landscaped by Capability Brown." },
  { slug: "warwick-castle", name: "Warwick Castle", category: "Countryside & heritage", favourite: false, price: 520, duration: "Full day",
    included: ["Chauffeur-driven", "Hotel pick-up", "Entry tickets arranged", "Bottled water"],
    description: "A medieval fortress on the River Avon with towers, dungeons and gardens. Easily paired with Stratford-upon-Avon." },
  { slug: "stratford-upon-avon", name: "Stratford-upon-Avon", category: "Countryside & heritage", favourite: false, price: 560, duration: "Full day",
    included: ["Chauffeur-driven", "Hotel pick-up", "Guide on request", "Restaurant bookings"],
    description: "Shakespeare's town of timber-framed houses, riverside walks and theatres. Visit his birthplace and Anne Hathaway's Cottage." },

  // Multi-day tours
  { slug: "tour-of-london", name: "Tour of London", category: "Multi-day tours", favourite: true, price: 350, duration: "Full day",
    included: ["Chauffeur-driven", "Flexible itinerary", "Guide on request", "Photo stops", "Bottled water"],
    description: "The landmarks of the capital in comfort: Westminster, the Thames, St Paul's, the Tower and more. Extend it to a second day, or add afternoon tea, as you wish." },
  { slug: "tour-of-wales", name: "Tour of Wales", category: "Multi-day tours", favourite: false, price: 1800, duration: "Multi-day",
    included: ["Chauffeur-driven", "Accommodation booked", "Flexible itinerary", "Luggage handling", "Wi-Fi"],
    description: "Castles, mountains and coastline across Wales, from Cardiff to Snowdonia. We plan the route, book the hotels and drive you throughout." },
  { slug: "tour-of-scotland", name: "Tour of Scotland", category: "Multi-day tours", favourite: false, price: 2800, duration: "Multi-day",
    included: ["Chauffeur-driven", "Accommodation booked", "Flexible itinerary", "Luggage handling", "Wi-Fi"],
    description: "From Edinburgh's Royal Mile to the lochs and glens of the Highlands, with castles, distilleries and scenic drives along the way." },

  // Retreat tours
  { slug: "stone-villa-and-cyder", name: "Stone, Villa and Cyder", category: "Retreat tours", favourite: false, price: 2400, duration: "Multi-day",
    included: ["Chauffeur-driven", "Accommodation booked", "Restaurant bookings", "Luggage handling", "Refreshments"],
    description: "A slow journey through Wiltshire and Somerset: ancient stones, Roman villas, country houses and farm cider. Staying in carefully chosen country hotels." },
  { slug: "storks-over-the-weald", name: "Storks over the Weald", category: "Retreat tours", favourite: false, price: 2600, duration: "Multi-day",
    included: ["Chauffeur-driven", "Accommodation booked", "Restaurant bookings", "Luggage handling", "Photo stops"],
    description: "Sussex and the New Forest at an unhurried pace: the South Downs, wild ponies, historic gardens and nature reserves." },
  { slug: "the-salt-coast", name: "The Salt Coast", category: "Retreat tours", favourite: false, price: 3200, duration: "Multi-day",
    included: ["Chauffeur-driven", "Accommodation booked", "Restaurant bookings", "Luggage handling", "Photo stops"],
    description: "The coasts of Devon and Cornwall: harbour villages, clifftop paths, seafood lunches and St Michael's Mount." },
  { slug: "dales-moors-and-lakes", name: "Dales, Moors and Lakes", category: "Retreat tours", favourite: false, price: 3400, duration: "Multi-day",
    included: ["Chauffeur-driven", "Accommodation booked", "Restaurant bookings", "Luggage handling", "Photo stops"],
    description: "From Rutland up through the Yorkshire Dales and moors to the Lake District, with fells, lakes, market towns and fine country inns." },
  { slug: "highland-grand-tour", name: "The Highland Grand Tour", category: "Retreat tours", favourite: false, price: 3800, duration: "Multi-day",
    included: ["Chauffeur-driven", "Accommodation booked", "Restaurant bookings", "Luggage handling", "Photo stops"],
    description: "Scotland's wildest landscapes: Glencoe, Loch Ness and the Isle of Skye, with castles, whisky and warm Highland hospitality." },
  { slug: "castles-and-the-causeway", name: "Castles and the Causeway", category: "Retreat tours", favourite: false, price: 3600, duration: "Multi-day",
    included: ["Chauffeur-driven", "Accommodation booked", "Restaurant bookings", "Luggage handling", "Photo stops"],
    description: "Ayrshire's castles and coast, then across to Northern Ireland for the Causeway Coast, Dunluce Castle and the Giant's Causeway." },
  { slug: "wild-wales", name: "Wild Wales", category: "Retreat tours", favourite: false, price: 3000, duration: "Multi-day",
    included: ["Chauffeur-driven", "Accommodation booked", "Restaurant bookings", "Luggage handling", "Photo stops"],
    description: "Mountains, lakes and castles in Snowdonia and the Welsh coast, with time to walk, eat well and slow down." },
];

export const DEFAULT_TOURS: TourDef[] = base.map(({ category, ...b }) => ({
  ...b,
  group: category,
  selected: true,
  photos: TOUR_PHOTOS[b.slug] ?? [],
}));

export const TOUR_SLUGS = DEFAULT_TOURS.map((t) => t.slug);

export function defaultTourData(slug: string): TourData {
  const { group, selected, favourite, price, duration, included, description, photos } = DEFAULT_TOURS.find((t) => t.slug === slug)!;
  return { group, selected, favourite, price, duration, included: [...included], description, photos: photos.map((p) => ({ ...p })) };
}
