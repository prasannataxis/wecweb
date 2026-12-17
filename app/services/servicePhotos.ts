import type { Photo } from "../fleet/vehicles";

// Default stock photos per service (Unsplash licence). Each caption describes what its own photo shows.
const p = (slug: string, n: number, caption: string): Photo => ({ src: `/services/${slug}/${n}.jpg`, caption });

export const SERVICE_PHOTOS: Record<string, Photo[]> = {
  "airport-transfers": [
    p("airport-transfers", 1, "Two travellers walk through a bright airport terminal towards the gates, with aircraft waiting on the apron beyond the glass. We meet you at arrivals and take you straight to the car."),
    p("airport-transfers", 2, "The glass-fronted terminal and the apron road outside it. Your chauffeur tracks your flight, so the car is ready at the kerb whatever time you land."),
    p("airport-transfers", 3, "A driver greets a traveller at the kerb and opens the boot for her suitcase. Luggage is loaded and unloaded for you, door to door."),
  ],
  "executive-chauffeur": [
    p("executive-chauffeur", 1, "A man in a dark suit steps into a black saloon on a city street, briefcase in hand. A chauffeur lets you start the working day before you arrive."),
    p("executive-chauffeur", 2, "A chauffeur in a blue suit stands by as a passenger in a red dress steps out of the car. Arriving well-presented is part of the service."),
    p("executive-chauffeur", 3, "A passenger takes a call in the car. With the driving taken care of, travel time becomes time for calls and messages."),
  ],
  "personal-chauffeur": [
    p("personal-chauffeur", 1, "A smartly dressed driver in a dark suit, tie and sunglasses stands beside a black saloon: a professional, discreet presence at your service."),
    p("personal-chauffeur", 2, "A man in a blue blazer holds the door of a dark coupe. Whether it's a regular school run or a weekly appointment, your own chauffeur makes every trip easy."),
    p("personal-chauffeur", 3, "A relaxed, smiling passenger on the back seat of a car looks out of the window. Comfortable and unhurried, with no parking or navigation to think about."),
  ],
  "london-to-paris": [
    p("london-to-paris", 1, "The Eiffel Tower rising above Paris under a blue sky, seen from the Trocadero gardens. A single driver takes you from your London door to the heart of the city."),
    p("london-to-paris", 2, "The Eiffel Tower at dusk, reflected in the Seine under a pink-and-purple sky. An evening arrival in Paris is a romantic way to end the journey."),
    p("london-to-paris", 3, "Visitors relax on the lawns beneath the Eiffel Tower on a bright spring day. Your chauffeur can drop you right at your hotel or your first meeting."),
  ],
  "eco-chauffeur": [
    p("eco-chauffeur", 1, "A black electric car charging on a city street, its blue cable plugged into the rear charging port. Our eco vehicles run on electric power for quieter, cleaner journeys."),
    p("eco-chauffeur", 2, "A close-up of a charging cable connected to the charge port of a grey electric car, with the port glowing blue."),
    p("eco-chauffeur", 3, "A hand plugs a charger into a white electric car in warm sunlight. Hybrid and electric vehicles are a greener choice for every trip."),
  ],
  "corporate-chauffeur": [
    p("corporate-chauffeur", 1, "The City of London skyline behind Southwark Bridge at sunset. Corporate accounts cover the whole of London and the South East, with priority dispatch."),
    p("corporate-chauffeur", 2, "A businessman in a white shirt and red tie seen through a car window, mid-conversation. Time in the car is time to prepare."),
    p("corporate-chauffeur", 3, "A team meeting in a modern conference room, with a colleague presenting at the whiteboard. We keep your clients and staff on schedule for meetings like this."),
  ],
  "business-meetings": [
    p("business-meetings", 1, "An empty boardroom with a long wooden table and tall windows, ready for the day's meeting. We get your guests there on time and fresh."),
    p("business-meetings", 2, "Colleagues around a long table, laptops open, in a bright meeting room. Back-to-back meetings across London are easier with one driver for the day."),
    p("business-meetings", 3, "A small meeting room with a wooden table, leather chairs and a wall-mounted screen. Whatever the venue, we wait nearby and keep to your timetable."),
  ],
  "financial-roadshow": [
    p("financial-roadshow", 1, "The Lloyd's building in the City of London, with its steel pipework and staircase towers. Roadshows often start in the heart of the Square Mile."),
    p("financial-roadshow", 2, "A curved skyscraper in the City, lit in gold by the setting sun. Our chauffeurs know the best drop-off points for the City's key offices."),
    p("financial-roadshow", 3, "The Gherkin and a neighbouring glass tower seen from above on a cloudy day. A back-to-back schedule of investor meetings runs smoothly with a dedicated driver."),
  ],
  "female-chauffeur": [
    p("female-chauffeur", 1, "A woman in sunglasses drives with both hands on the wheel of a dark saloon on a country road. Female chauffeurs are available for passengers who prefer one."),
    p("female-chauffeur", 2, "A smiling woman at the wheel of an SUV, with her phone in hand. Friendly, professional and relaxed behind the wheel."),
    p("female-chauffeur", 3, "A woman's hands on the steering wheel of a dark car, in a calm evening street scene. Confident, careful driving at any time of day."),
  ],
  "wedding-chauffeur": [
    p("wedding-chauffeur", 1, "A white vintage open-top car decorated with a bouquet of flowers, parked on a Paris-style bridge. The perfect arrival for a wedding."),
    p("wedding-chauffeur", 2, "A cream classic wedding car, trimmed with soft pink flowers on the bonnet, ready to take the couple to the ceremony."),
    p("wedding-chauffeur", 3, "A radiant bride in a lace gown and veil smiles from the window of her wedding car. We make sure she arrives on time and in comfort."),
  ],
  "race-day": [
    p("race-day", 1, "A jockey in green silks gallops a bay horse across the turf, seen from behind. A day at the races is a highlight of the British summer."),
    p("race-day", 2, "A pack of horses and jockeys in bright colours race around a bend, throwing up dust."),
    p("race-day", 3, "A packed parade ring at a famous racecourse, with red-coated outriders on horseback and racegoers in hats on the rail. We drop you close to the entrance and collect you when the last race ends."),
  ],
  "london-sightseeing": [
    p("london-sightseeing", 1, "A high view along the Thames from Tower Bridge to the towers of Canary Wharf at sunset, with the whole of historic and modern London in one picture."),
    p("london-sightseeing", 2, "Tower Bridge on a bright afternoon, with the City's towers visible between its high-level walkways."),
    p("london-sightseeing", 3, "Tower Bridge and the Shard lit at dusk, reflected on the Thames. Evening tours show London at its best."),
  ],
  "special-events": [
    p("special-events", 1, "A woman in a satin gown with a bouquet walks along a red carpet beneath a crystal chandelier, towards open doors and gardens. Arrive in style for galas, ceremonies and celebrations."),
    p("special-events", 2, "A woman in a black sequined gown against a golden curtain: the glamour of an evening out, with a chauffeur to bring you home afterwards."),
  ],
  "pet-chauffeur": [
    p("pet-chauffeur", 1, "A grey-and-white border collie sits in the back of a car looking forward calmly. Pets are welcome in our cars and travel in comfort."),
    p("pet-chauffeur", 2, "A yellow Labrador leans its head out of the car window on a country road, ears blowing in the breeze."),
    p("pet-chauffeur", 3, "Two small dogs sit together in a cushioned car seat bed on the back seat, safe and settled for the journey."),
  ],
};
