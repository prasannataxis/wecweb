import type { Photo } from "./vehicles";

// Default stock photos per vehicle (Unsplash licence): exterior first, then interior.
// Each caption describes what its own photo shows, so the text beside a photo always matches it.
const p = (slug: string, n: number, caption: string): Photo => ({ src: `/fleet/${slug}/${n}.jpg`, caption });

// Home/hero photos with the company's WEC LON number plate
const h = (file: string, caption: string): Photo => ({ src: `/hero/${file}.jpg`, caption });

export const DEFAULT_PHOTOS: Record<string, Photo[]> = {
  "mercedes-benz-e-class": [
    p("mercedes-benz-e-class", 1, "A sleek dark grey Mercedes-Benz saloon with the signature diamond grille, photographed at dusk. Sharp lines and a low, confident stance set the tone for every arrival."),
    p("mercedes-benz-e-class", 2, "A silver Mercedes-Benz saloon on a tree-lined drive. Clean, understated styling makes it equally at home at a boardroom door or an airport terminal."),
    p("mercedes-benz-e-class", 3, "The driver's cockpit of a modern Mercedes-Benz: a wide digital display, soft ambient lighting, a wood-trimmed console and a leather-wrapped wheel, all designed to keep the journey calm."),
  ],
  "mercedes-benz-s-class": [
    p("mercedes-benz-s-class", 1, "A gleaming black Mercedes-Benz S-Class on a city street, with its upright chrome grille and bonnet star. Presence and polish in equal measure."),
    h("s-class", "A black S-Class saloon on a wet evening, its long wheelbase and polished alloys catching the light from the building behind. Built for comfort over long distances."),
    p("mercedes-benz-s-class", 3, "Inside the cabin: a perforated leather steering wheel, brushed-metal controls and rich dashboard trim, with the star badge at its centre."),
  ],
  "mercedes-benz-v-class": [
    p("mercedes-benz-v-class", 1, "The front of a black Mercedes-Benz V-Class at dusk, headlights glowing. Its upright, spacious body is what makes it the group traveller's favourite."),
    p("mercedes-benz-v-class", 2, "The driver's door and wheel of a Mercedes-Benz van: a leather steering wheel, chrome door handle and clear instrument cluster, all within easy reach."),
    p("mercedes-benz-v-class", 3, "A close-up of the Mercedes-Benz star set in the grille, a mark of the quality built into every vehicle in the fleet."),
  ],
  "mercedes-benz-jet-class": [
    p("mercedes-benz-jet-class", 1, "A dark Mercedes-Benz van seen head-on at dusk, with a wide grille and LED headlights. The bold front end hints at the lounge-style cabin behind it."),
    p("mercedes-benz-jet-class", 2, "Cream leather seats with a panoramic roof and seat-back entertainment screens: the kind of cabin we aim for, where passengers can relax or work in comfort."),
  ],
  "mercedes-benz-luxury-sprinter": [
    p("mercedes-benz-luxury-sprinter", 1, "A white Mercedes-Benz Sprinter van in profile, with a long body and large side windows. A high roof and long wheelbase give a group plenty of room."),
    p("mercedes-benz-luxury-sprinter", 2, "A Sprinter van on a quiet road, shown from the rear three-quarter. Wide rear doors make loading luggage quick and easy."),
    p("mercedes-benz-luxury-sprinter", 3, "A white Sprinter parked with its rear door open, showing the generous load space for a group's bags."),
  ],
  "mercedes-maybach-s-class": [
    p("mercedes-maybach-s-class", 1, "A close-up of the Mercedes-Maybach grille and bonnet star, with finely finished vertical chrome slats and the Maybach name above them."),
    p("mercedes-maybach-s-class", 2, "A Mercedes-Maybach S-Class in a two-tone finish with large multi-spoke wheels, driving across open country. Its long wheelbase gives the rear passengers extra legroom."),
    p("mercedes-maybach-s-class", 3, "A dark Mercedes-Maybach parked on a London street, with its upright chrome grille, standing star and a wide, imposing front end."),
  ],
  "bmw-i7": [
    p("bmw-i7", 5, "A black BMW luxury saloon with a long bonnet and a wide kidney grille, parked under a bright sky. Smooth, stately lines suit executive travel."),
    p("bmw-i7", 3, "The cockpit of a modern electric BMW, with a curved glass display, a clean dashboard and a crystal-finish gear selector in the centre console."),
    p("bmw-i7", 4, "The driver's view in a BMW 7 Series: a leather-wrapped steering wheel, classic analogue-style dials and tan leather trim along the dashboard and doors."),
  ],
  "land-rover-defender-110": [
    p("land-rover-defender-110", 1, "A black Land Rover Defender 110 on a cobbled street, with round LED headlights, a bold grille and side steps."),
    p("land-rover-defender-110", 2, "A close-up of the Defender's front corner, showing the circular headlight, the black alloy wheel and the rugged bumper detail."),
    p("land-rover-defender-110", 3, "Inside the Defender: a sturdy four-spoke steering wheel with the Defender name on the airbag cover and a start button on the dash."),
  ],
  "range-rover-autobiography": [
    p("range-rover-autobiography", 1, "A black Range Rover head-on in city traffic, with its mesh grille, slim LED headlights and the Range Rover name across the bonnet."),
    p("range-rover-autobiography", 2, "The side profile of a black Range Rover at dusk, showing its long body, chrome-trimmed side vents and large multi-spoke wheels."),
    p("range-rover-autobiography", 3, "A close-up of illuminated steering-wheel controls for cruise control, speed limiter and heated wheel, set into a leather-trimmed wheel."),
  ],
  "rolls-royce-cullinan": [
    p("rolls-royce-cullinan", 1, "A dark green Rolls-Royce Cullinan seen head-on outside a classic building, with its upright pantheon grille and a wide, commanding stance."),
    p("rolls-royce-cullinan", 2, "A white Rolls-Royce Cullinan with a black bonnet and large wheels, shown in black and white, with the Spirit of Ecstasy on the bonnet."),
  ],
  "rolls-royce-ghost": [
    p("rolls-royce-ghost", 1, "A deep bronze Rolls-Royce Ghost on a lawn, with its chrome grille, slim headlights and Spirit of Ecstasy on the bonnet."),
    p("rolls-royce-ghost", 3, "A Rolls-Royce interior in pale blue and black leather with orange stitching and RR-embossed headrests, under a Starlight headliner that looks like a night sky."),
  ],
  "rolls-royce-phantom": [
    p("rolls-royce-phantom", 1, "A black and silver Rolls-Royce Phantom head-on at dusk, with illuminated headlights, a tall grille and the Spirit of Ecstasy on its bonnet."),
    p("rolls-royce-phantom", 2, "A black Rolls-Royce Phantom at night with a chrome grille and round driving lights, a classic look that turns heads."),
    p("rolls-royce-phantom", 3, "A Rolls-Royce cabin with a wood-trimmed steering wheel, an RR badge at the centre and polished timber on the dashboard."),
  ],
};
