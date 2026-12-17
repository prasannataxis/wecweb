import type { Photo } from "../fleet/vehicles";
import { SERVICE_PHOTOS } from "./servicePhotos";

export type ServiceData = {
  group: string; // which group the service appears under on the Services page
  selected: boolean;
  favourite: boolean; // "most popular": shown by default on the Services page
  price: number; // "from £"; 0 hides the price
  included: string[];
  description: string;
  photos: Photo[];
};

export type ServiceDef = { slug: string; name: string } & ServiceData;

// Groups are just names. A service whose group is "" (or a group that no longer exists) is ungrouped.
export const DEFAULT_GROUPS = ["Everyday travel", "Business", "Occasions"];

export const INCLUDED_OPTIONS = [
  "Flight tracking",
  "Meet & greet",
  "Luggage assistance",
  "Waiting time included",
  "Uniformed chauffeur",
  "Door-to-door service",
  "Multi-stop itinerary",
  "Fixed price quote",
  "Bottled water",
  "Wi-Fi",
  "Phone chargers",
  "Newspapers",
  "Umbrellas",
  "Ribbons & décor",
  "Pet blanket & water bowl",
  "Hybrid or electric vehicle",
  "Female chauffeur available",
  "Dedicated account manager",
  "Monthly invoicing",
  "Child seats on request",
];

type Base = Omit<ServiceDef, "photos" | "selected" | "group"> & { category: string };

const base: Base[] = [
  { slug: "airport-transfers", name: "Airport Transfers", category: "Everyday travel", favourite: true, price: 65,
    included: ["Flight tracking", "Meet & greet", "Luggage assistance", "Waiting time included", "Bottled water"],
    description: "Reliable transfers to and from Heathrow, Gatwick, Stansted, Luton, London City and the private-aviation airfields. We track your flight, so a delay never leaves you waiting, and we meet you at arrivals." },
  { slug: "executive-chauffeur", name: "Executive Chauffeur", category: "Everyday travel", favourite: true, price: 55,
    included: ["Uniformed chauffeur", "Wi-Fi", "Phone chargers", "Bottled water", "Newspapers"],
    description: "A professional chauffeur and a beautifully presented car for meetings, lunches and long days in town. Work, rest or take calls in the back while we handle the driving and the parking." },
  { slug: "personal-chauffeur", name: "Personal Chauffeur", category: "Everyday travel", favourite: false, price: 55,
    included: ["Uniformed chauffeur", "Door-to-door service", "Multi-stop itinerary", "Bottled water"],
    description: "A regular driver who gets to know you and your routines, for school runs, appointments, shopping and social evenings. Flexible by the hour, the day or on a regular schedule." },
  { slug: "london-to-paris", name: "London to Paris", category: "Everyday travel", favourite: false, price: 650,
    included: ["Fixed price quote", "Door-to-door service", "Luggage assistance", "Wi-Fi", "Bottled water"],
    description: "One chauffeur and one car from your London door to your Paris hotel, crossing by tunnel or ferry. No transfers, no queues for taxis, and a fixed price agreed before you travel." },
  { slug: "eco-chauffeur", name: "Eco Chauffeur", category: "Everyday travel", favourite: false, price: 60,
    included: ["Hybrid or electric vehicle", "Wi-Fi", "Phone chargers", "Bottled water"],
    description: "The same standard of service in a hybrid or fully electric vehicle. A quiet, low-emission way to travel across London and beyond, and a good fit for companies with sustainability goals." },
  { slug: "corporate-chauffeur", name: "Corporate Chauffeur", category: "Business", favourite: true, price: 55,
    included: ["Dedicated account manager", "Monthly invoicing", "Uniformed chauffeur", "Wi-Fi", "Phone chargers"],
    description: "Account-based chauffeur travel for businesses of every size. A dedicated contact, priority dispatch, and one consolidated invoice each month make managing staff and client travel simple." },
  { slug: "business-meetings", name: "Business Meetings", category: "Business", favourite: false, price: 55,
    included: ["Multi-stop itinerary", "Waiting time included", "Wi-Fi", "Phone chargers", "Bottled water"],
    description: "Back-to-back meetings across London and the South East without the stress. Your chauffeur keeps to your timetable, waits close by and gets you there fresh and on time." },
  { slug: "financial-roadshow", name: "Financial Roadshow", category: "Business", favourite: false, price: 60,
    included: ["Multi-stop itinerary", "Waiting time included", "Fixed price quote", "Wi-Fi", "Phone chargers"],
    description: "Precisely timed travel for investor roadshows and multi-meeting days in the City and beyond. We plan the route, brief the chauffeur and keep your team on schedule from first meeting to last." },
  { slug: "female-chauffeur", name: "Female Chauffeur", category: "Business", favourite: false, price: 55,
    included: ["Female chauffeur available", "Uniformed chauffeur", "Door-to-door service", "Bottled water"],
    description: "Professional female chauffeurs for passengers who prefer one, whether for business, late-evening travel or family journeys. The same high standard of care and discretion." },
  { slug: "wedding-chauffeur", name: "Wedding Chauffeur", category: "Occasions", favourite: true, price: 250,
    included: ["Ribbons & décor", "Uniformed chauffeur", "Bottled water", "Umbrellas", "Waiting time included"],
    description: "Arrive in elegance at your ceremony and celebrate in style. Immaculately presented cars, ribbons and décor if you wish, and a chauffeur who keeps everything running to time." },
  { slug: "race-day", name: "Race Day", category: "Occasions", favourite: false, price: 300,
    included: ["Uniformed chauffeur", "Waiting time included", "Door-to-door service", "Umbrellas", "Bottled water"],
    description: "Skip the traffic and the car parks on race day. We drop you close to the entrance and collect you when the last race is run, for Ascot, Cheltenham, Goodwood and more." },
  { slug: "london-sightseeing", name: "London Sightseeing", category: "Occasions", favourite: false, price: 60,
    included: ["Multi-stop itinerary", "Uniformed chauffeur", "Wi-Fi", "Bottled water"],
    description: "See London's landmarks at your own pace from the comfort of a private car. Your chauffeur knows the best routes and the best photo stops, and can tailor the day to your interests." },
  { slug: "special-events", name: "Special Events", category: "Occasions", favourite: true, price: 60,
    included: ["Uniformed chauffeur", "Waiting time included", "Umbrellas", "Bottled water"],
    description: "Galas, premieres, birthdays, anniversaries and nights at the theatre. Arrive and leave in style, with a chauffeur waiting to take you home whenever the evening ends." },
  { slug: "pet-chauffeur", name: "Pet Chauffeur", category: "Occasions", favourite: false, price: 70,
    included: ["Pet blanket & water bowl", "Door-to-door service", "Luggage assistance", "Bottled water"],
    description: "Your pets are welcome. Travel to the vet, the airport or a countryside break with a calm driver and a car prepared for four-legged passengers." },
];

export const DEFAULT_SERVICES: ServiceDef[] = base.map(({ category, ...b }) => ({
  ...b,
  group: category,
  selected: true,
  photos: SERVICE_PHOTOS[b.slug] ?? [],
}));

export const SERVICE_SLUGS = DEFAULT_SERVICES.map((s) => s.slug);

export function defaultServiceData(slug: string): ServiceData {
  const { group, selected, favourite, price, included, description, photos } = DEFAULT_SERVICES.find((s) => s.slug === slug)!;
  return { group, selected, favourite, price, included: [...included], description, photos: photos.map((p) => ({ ...p })) };
}
