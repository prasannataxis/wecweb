import { DEFAULT_PHOTOS } from "./photos";

export type Photo = { src: string; caption: string };

export type VehicleData = {
  selected: boolean;
  favourite: boolean;
  rate: number; // £ per hour
  passengers: number;
  luggage: number;
  accessories: string[];
  description: string;
  photos: Photo[];
};

export type VehicleDef = { slug: string; name: string; category: string } & VehicleData;

export const ACCESSORY_OPTIONS = [
  "Wi-Fi",
  "Bottled water",
  "Phone chargers",
  "Leather seats",
  "Climate control",
  "Privacy glass",
  "Massage seats",
  "Panoramic roof",
  "Champagne bar",
  "Rear entertainment",
  "Executive tables",
  "Facing seats",
  "Starlight headliner",
  "Newspapers",
  "Umbrellas",
  "Child seats on request",
];

type Base = Omit<VehicleDef, "photos" | "selected">;

const base: Base[] = [
  {
    slug: "mercedes-benz-e-class", name: "Mercedes-Benz E-Class", category: "Business Saloon",
    favourite: true, rate: 55, passengers: 3, luggage: 3,
    accessories: ["Wi-Fi", "Bottled water", "Phone chargers", "Leather seats", "Climate control"],
    description: "A refined business saloon for airport runs, meetings and everyday executive travel. Quiet, comfortable and always immaculately presented.",
  },
  {
    slug: "mercedes-benz-s-class", name: "Mercedes-Benz S-Class", category: "Executive Saloon",
    favourite: true, rate: 85, passengers: 3, luggage: 3,
    accessories: ["Wi-Fi", "Bottled water", "Phone chargers", "Leather seats", "Massage seats", "Panoramic roof", "Climate control"],
    description: "The classic chauffeur-driven limousine. Generous rear legroom, a hushed cabin and every comfort within reach for board-level travel.",
  },
  {
    slug: "mercedes-benz-v-class", name: "Mercedes-Benz V-Class", category: "Executive MPV",
    favourite: true, rate: 70, passengers: 7, luggage: 7,
    accessories: ["Wi-Fi", "Bottled water", "Phone chargers", "Facing seats", "Privacy glass", "Climate control"],
    description: "Spacious executive people carrier for groups, families and travellers with plenty of luggage, with comfortable seating and room to stretch out.",
  },
  {
    slug: "mercedes-benz-jet-class", name: "Mercedes-Benz Jet Class", category: "Luxury MPV",
    favourite: false, rate: 120, passengers: 6, luggage: 6,
    accessories: ["Wi-Fi", "Bottled water", "Executive tables", "Facing seats", "Starlight headliner", "Privacy glass", "Leather seats"],
    description: "A private-jet style cabin on the road: individual lounge seats, a starlit ceiling and a boardroom layout for working or relaxing in transit.",
  },
  {
    slug: "mercedes-benz-luxury-sprinter", name: "Mercedes-Benz Luxury Sprinter", category: "Luxury Minibus",
    favourite: false, rate: 95, passengers: 14, luggage: 14,
    accessories: ["Wi-Fi", "Bottled water", "Phone chargers", "Leather seats", "Climate control", "Privacy glass"],
    description: "Group travel without compromise. A high-specification minibus for corporate teams, wedding parties and events, with generous space for luggage.",
  },
  {
    slug: "mercedes-maybach-s-class", name: "Mercedes-Maybach S-Class", category: "Ultra-Luxury Saloon",
    favourite: false, rate: 150, passengers: 3, luggage: 3,
    accessories: ["Wi-Fi", "Champagne bar", "Massage seats", "Leather seats", "Panoramic roof", "Newspapers", "Umbrellas"],
    description: "The pinnacle of S-Class comfort, with reclining rear seats, refined materials and an exceptionally calm cabin for the most important journeys.",
  },
  {
    slug: "bmw-i7", name: "BMW i7", category: "Electric Executive",
    favourite: true, rate: 95, passengers: 3, luggage: 3,
    accessories: ["Wi-Fi", "Bottled water", "Phone chargers", "Rear entertainment", "Panoramic roof", "Leather seats"],
    description: "A silent, fully electric luxury saloon with a rear cinema screen and a plush cabin, for clients who value both comfort and sustainability.",
  },
  {
    slug: "land-rover-defender-110", name: "Land Rover Defender 110", category: "Premium SUV",
    favourite: false, rate: 90, passengers: 5, luggage: 4,
    accessories: ["Wi-Fi", "Bottled water", "Phone chargers", "Climate control", "Umbrellas"],
    description: "Rugged British capability with a premium finish. Ideal for country estates, shooting weekends and arrivals that call for something distinctive.",
  },
  {
    slug: "range-rover-autobiography", name: "Range Rover Autobiography", category: "Premium SUV",
    favourite: true, rate: 110, passengers: 4, luggage: 4,
    accessories: ["Wi-Fi", "Bottled water", "Phone chargers", "Leather seats", "Massage seats", "Panoramic roof", "Climate control"],
    description: "Commanding presence and a lounge-like rear cabin. A confident choice for discreet city travel and long-distance journeys alike.",
  },
  {
    slug: "rolls-royce-cullinan", name: "Rolls-Royce Cullinan", category: "Ultra-Luxury SUV",
    favourite: false, rate: 220, passengers: 4, luggage: 4,
    accessories: ["Wi-Fi", "Champagne bar", "Starlight headliner", "Leather seats", "Climate control", "Umbrellas"],
    description: "The marque's all-terrain statement: effortless presence, a serene cabin and a ride that makes any destination feel like an occasion.",
  },
  {
    slug: "rolls-royce-ghost", name: "Rolls-Royce Ghost", category: "Ultra-Luxury Saloon",
    favourite: false, rate: 200, passengers: 4, luggage: 3,
    accessories: ["Wi-Fi", "Champagne bar", "Starlight headliner", "Leather seats", "Climate control", "Umbrellas"],
    description: "Understated elegance and a famously quiet ride. Perfect for weddings, galas and moments that deserve a quietly spectacular arrival.",
  },
  {
    slug: "rolls-royce-phantom", name: "Rolls-Royce Phantom", category: "Ultra-Luxury Saloon",
    favourite: false, rate: 280, passengers: 4, luggage: 3,
    accessories: ["Wi-Fi", "Champagne bar", "Starlight headliner", "Leather seats", "Massage seats", "Umbrellas", "Newspapers"],
    description: "The ultimate in chauffeur-driven luxury, with handcrafted interiors and a magic-carpet ride for the most distinguished occasions.",
  },
];

export const DEFAULT_VEHICLES: VehicleDef[] = base.map((b) => ({
  ...b,
  selected: true,
  photos: DEFAULT_PHOTOS[b.slug] ?? [],
}));

export const SLUGS = DEFAULT_VEHICLES.map((v) => v.slug);

export function defaultData(slug: string): VehicleData {
  const { selected, favourite, rate, passengers, luggage, accessories, description, photos } =
    DEFAULT_VEHICLES.find((v) => v.slug === slug)!;
  return { selected, favourite, rate, passengers, luggage, accessories: [...accessories], description, photos: photos.map((p) => ({ ...p })) };
}
