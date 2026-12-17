import type { Photo } from "../fleet/vehicles";
import { EVENT_PHOTOS } from "./eventPhotos";

export type EventData = {
  selected: boolean;
  start: string; // YYYY-MM-DD; blank (with blank end) = runs all year
  end: string; // YYYY-MM-DD; blank = one-day event
  tag: string; // category shown on the card
  venue: string;
  location: string;
  description: string;
  photos: Photo[];
};

export type EventDef = { slug: string; name: string; custom?: boolean } & EventData;

export const EVENT_TAGS = ["Racing", "Sport", "Culture & Business", "Music", "Venue", "Other"];

const base: Omit<EventDef, "selected" | "photos">[] = [
  { slug: "royal-ascot", name: "Royal Ascot", tag: "Racing", venue: "Ascot Racecourse", location: "Ascot, Berkshire", start: "2027-06-15", end: "2027-06-19",
    description: "Five days of world-class racing, morning coats and top hats at one of the most famous race meetings in the calendar. Traffic around Ascot is heavy, so we plan your route, drop you close to the entrance and collect you when you are ready." },
  { slug: "cheltenham-festival", name: "Cheltenham Festival", tag: "Racing", venue: "Cheltenham Racecourse", location: "Prestbury Park, Gloucestershire", start: "2027-03-16", end: "2027-03-19",
    description: "Four days of National Hunt racing in the Cotswolds, from the Champion Hurdle to the Gold Cup. Travel in comfort from London or your hotel and leave the queues and parking to us." },
  { slug: "goodwood-festival-of-speed", name: "Goodwood Festival of Speed", tag: "Racing", venue: "Goodwood House", location: "Chichester, West Sussex", start: "2027-07-08", end: "2027-07-11",
    description: "Historic racing cars, supercars and the famous hill climb in the grounds of Goodwood House. We take you door to door and wait or return at the time you choose." },
  { slug: "british-grand-prix", name: "British Grand Prix", tag: "Racing", venue: "Silverstone Circuit", location: "Silverstone, Northamptonshire", start: "2027-07-09", end: "2027-07-11",
    description: "Formula 1 at Silverstone, one of the busiest travel days of the year. Your chauffeur knows the approach roads and drop-off points, so you arrive relaxed and get home without the long queues." },
  { slug: "wimbledon-championships", name: "Wimbledon Championships", tag: "Sport", venue: "All England Club", location: "Wimbledon, SW19", start: "2027-06-28", end: "2027-07-11",
    description: "Two weeks of grass-court tennis on our home turf in SW19. We are based in Wimbledon, so we know the closures and the best places to be dropped and collected." },
  { slug: "rugby-at-twickenham", name: "Rugby at Twickenham", tag: "Sport", venue: "Twickenham Stadium", location: "Twickenham, London", start: "2027-02-06", end: "2027-03-20",
    description: "Six Nations matches in the spring and autumn internationals later in the year. Match-day roads close early, so we agree a pick-up point in advance and keep you moving before and after the whistle." },
  { slug: "henley-royal-regatta", name: "Henley Royal Regatta", tag: "Sport", venue: "Henley-on-Thames", location: "Oxfordshire", start: "2027-06-30", end: "2027-07-04",
    description: "Five days of rowing, blazers and Pimm's on the Thames. Henley is hard to park in, so let us drive you there and back while you enjoy the day." },
  { slug: "rhs-chelsea-flower-show", name: "RHS Chelsea Flower Show", tag: "Culture & Business", venue: "Royal Hospital Chelsea", location: "Chelsea, London", start: "2027-05-18", end: "2027-05-22",
    description: "The world's most famous garden show, set in the grounds of the Royal Hospital Chelsea. We drop you at the nearest permitted point and collect you at a time that suits you." },
  { slug: "london-fashion-week", name: "London Fashion Week", tag: "Culture & Business", venue: "Multiple venues", location: "Central London", start: "2027-02-18", end: "2027-02-22",
    description: "Back-to-back shows across London, often with tight turnarounds. A dedicated chauffeur keeps you on schedule between venues, with a quiet car to work or rest in. The September edition follows later in the year." },
  { slug: "glastonbury-festival", name: "Glastonbury Festival", tag: "Culture & Business", venue: "Worthy Farm", location: "Pilton, Somerset", start: "2027-06-23", end: "2027-06-27",
    description: "Five days of music and culture in Somerset. We run private transfers to and from the festival, so you skip the coach queues and arrive with your luggage and your energy intact." },
  { slug: "farnborough-airshow", name: "Farnborough Airshow", tag: "Culture & Business", venue: "Farnborough Airport", location: "Farnborough, Hampshire", start: "2028-07-24", end: "2028-07-28",
    description: "The biennial international airshow, with trade days and public days. We provide executive transfers for delegates and guests, with a direct line to our dispatch team throughout." },
  { slug: "wembley-stadium", name: "Wembley Stadium", tag: "Venue", venue: "Wembley Stadium", location: "Wembley, London", start: "", end: "",
    description: "Football, concerts and major events all year round. Tell us the event and we will plan the drop-off and pick-up around the crowds." },
  { slug: "the-o2-arena", name: "The O2 Arena", tag: "Venue", venue: "The O2", location: "Greenwich Peninsula", start: "", end: "",
    description: "Concerts, sport and shows on the Greenwich Peninsula. We arrange a convenient pick-up point so you are not stuck in the post-show rush." },
];

export const DEFAULT_EVENTS: EventDef[] = base.map((b) => ({ ...b, selected: true, photos: EVENT_PHOTOS[b.slug] ?? [] }));
export const EVENT_SLUGS = DEFAULT_EVENTS.map((e) => e.slug);

export function defaultEventData(slug: string): EventData {
  const { selected, start, end, tag, venue, location, description, photos } = DEFAULT_EVENTS.find((e) => e.slug === slug)!;
  return { selected, start, end, tag, venue, location, description, photos: photos.map((p) => ({ ...p })) };
}

// ---- dates ----
export type EventTab = "today" | "tomorrow" | "week" | "upcoming" | "all";
const DAY = 86400000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const parseDay = (s: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
};

export const startOfToday = () => {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
};

export const isYearRound = (e: Pick<EventData, "start" | "end">) => !parseDay(e.start);

/** Which date tab an event falls under (everything is also under "all"). Past and year-round events are only under "all". */
export function bucket(e: Pick<EventData, "start" | "end">, today: Date): Exclude<EventTab, "all"> | null {
  const start = parseDay(e.start);
  if (!start) return null;
  const end = parseDay(e.end) ?? start;
  if (end < today) return null;
  if (start <= today) return "today";
  const d = Math.round((start.getTime() - today.getTime()) / DAY);
  return d === 1 ? "tomorrow" : d <= 7 ? "week" : "upcoming";
}

export function daysUntil(e: Pick<EventData, "start">, today: Date) {
  const s = parseDay(e.start);
  return s ? Math.round((s.getTime() - today.getTime()) / DAY) : null;
}

export function formatWhen(e: Pick<EventData, "start" | "end">) {
  const s = parseDay(e.start);
  if (!s) return "Year-round events";
  const en = parseDay(e.end) ?? s;
  const sd = `${s.getDate()} ${MONTHS[s.getMonth()]}`;
  const ed = `${en.getDate()} ${MONTHS[en.getMonth()]}`;
  if (+s === +en) return `${sd} ${s.getFullYear()}`;
  if (s.getFullYear() !== en.getFullYear()) return `${sd} ${s.getFullYear()} – ${ed} ${en.getFullYear()}`;
  return s.getMonth() === en.getMonth() ? `${s.getDate()} – ${ed} ${en.getFullYear()}` : `${sd} – ${ed} ${en.getFullYear()}`;
}

export const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "event";

export const eventHref = (e: Pick<EventDef, "slug" | "custom">) => (e.custom ? `/events/view?e=${e.slug}` : `/events/${e.slug}`);

export function quoteHref(e: Pick<EventDef, "name" | "venue" | "location" | "start">, today: Date) {
  const q = new URLSearchParams({ service: "special-events", event: e.name, destination: `${e.venue}, ${e.location}` });
  const s = parseDay(e.start);
  if (s && s >= today) q.set("date", e.start);
  return `/quote?${q.toString()}`;
}
