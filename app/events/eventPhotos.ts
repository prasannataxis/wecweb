import type { Photo } from "../fleet/vehicles";

// Default photos per event, from Wikimedia Commons (open licences). Each caption describes its own photo and credits the photographer.
const p = (slug: string, n: number, caption: string): Photo => ({ src: `/events/${slug}/${n}.jpg`, caption });

export const EVENT_PHOTOS: Record<string, Photo[]> = {
  "royal-ascot": [
    p("royal-ascot", 1, "The main grandstand at Ascot Racecourse, the home of Royal Ascot, seen from the track at sunset. Photo: Antony McCallum, CC BY-SA 3.0 (Wikimedia Commons)"),
    p("royal-ascot", 2, "Racegoers arriving at the Ascot grandstand, with its giant Union flags and sweeping glass roof. Photo: Fabiopao, CC BY-SA 4.0 (Wikimedia Commons)"),
    p("royal-ascot", 3, "The curved roof and tiered stands of the Ascot grandstand, looking across the finishing straight. Photo: Antony McCallum, CC BY-SA 3.0 (Wikimedia Commons)"),
  ],
  "cheltenham-festival": [
    p("cheltenham-festival", 1, "A jockey in racing silks is welcomed by the crowd at Cheltenham Racecourse after a winning ride. Photo: Carine06 from UK, CC BY-SA 2.0 (Wikimedia Commons)"),
    p("cheltenham-festival", 2, "Runners and riders jump a hurdle at Cheltenham Racecourse. Photo: Carine06 from UK, CC BY-SA 2.0 (Wikimedia Commons)"),
    p("cheltenham-festival", 3, "A field of horses racing on the course at Cheltenham, with the grandstand rail alongside. Photo: Carine06 from UK, CC BY-SA 2.0 (Wikimedia Commons)"),
  ],
  "goodwood-festival-of-speed": [
    p("goodwood-festival-of-speed", 1, "A Morgan sports car kicks up dust as it climbs the hill at the Goodwood Festival of Speed. Photo: Michelin LIVE UK from Stoke-On-Trent, UK, CC BY 2.0 (Wikimedia Commons)"),
    p("goodwood-festival-of-speed", 2, "A Nissan GT-R on the hill climb at the Goodwood Festival of Speed, with the hospitality marquee behind. Photo: Michelin LIVE UK from Stoke-On-Trent, UK, CC BY 2.0 (Wikimedia Commons)"),
    p("goodwood-festival-of-speed", 3, "A Mercedes-Benz SL course car drives past spectators at Goodwood. Photo: Bahnfrend, CC BY-SA 4.0 (Wikimedia Commons)"),
  ],
  "british-grand-prix": [
    p("british-grand-prix", 1, "Spectators fill the grandstands beside the track at Silverstone on a sunny British Grand Prix weekend. Photo: Jen Ross, CC BY 2.0 (Wikimedia Commons)"),
    p("british-grand-prix", 2, "Marshals attend to a car beside the pit wall at the British Grand Prix, Silverstone. Photo: Jen Ross, CC BY 2.0 (Wikimedia Commons)"),
  ],
  "wimbledon-championships": [
    p("wimbledon-championships", 1, "A pristine grass court at the All England Club, Wimbledon, with the clubhouse behind. Photo: Bonoahx, CC BY-SA 4.0 (Wikimedia Commons)"),
    p("wimbledon-championships", 2, "The entrance to The Championships at Wimbledon, with its flower-covered walls and purple signage. Photo: Bonoahx, CC BY-SA 4.0 (Wikimedia Commons)"),
    p("wimbledon-championships", 3, "A player in Wimbledon whites celebrates a point during The Championships. Photo: Diliff, CC BY 3.0 (Wikimedia Commons)"),
  ],
  "rugby-at-twickenham": [
    p("rugby-at-twickenham", 1, "A lineout during a match at Twickenham, with the stands packed behind the players. Photo: John Walton (51), CC BY 2.0 (Wikimedia Commons)"),
    p("rugby-at-twickenham", 2, "An aerial view of Twickenham Stadium, the home of England rugby. Photo: Tijani59, CC BY-SA 2.0 (Wikimedia Commons)"),
    p("rugby-at-twickenham", 3, "The grand brick and concrete exterior of Twickenham Stadium on a clear day. Photo: Maxwell Hamilton, CC BY-SA 3.0 (Wikimedia Commons)"),
  ],
  "henley-royal-regatta": [
    p("henley-royal-regatta", 1, "A crew carries its boat down to the water at Henley Royal Regatta. Photo: rowfotos, CC BY 2.0 (Wikimedia Commons)"),
    p("henley-royal-regatta", 2, "A guest in a summer hat and dress beside the river at Henley Royal Regatta. Photo: rowfotos, CC BY 2.0 (Wikimedia Commons)"),
    p("henley-royal-regatta", 3, "Guests stroll along the towpath beside the Thames at Henley Royal Regatta. Photo: rowfotos, CC BY 2.0 (Wikimedia Commons)"),
  ],
  "rhs-chelsea-flower-show": [
    p("rhs-chelsea-flower-show", 1, "Visitors gather in the grounds of the Royal Hospital Chelsea during the Chelsea Flower Show. Photo: NaturalWorld1963, CC BY-SA 4.0 (Wikimedia Commons)"),
    p("rhs-chelsea-flower-show", 2, "A tropical show garden with a thatched hut and bright flowers at the Chelsea Flower Show. Photo: Daderot, CC0 (Wikimedia Commons)"),
    p("rhs-chelsea-flower-show", 3, "Visitors walk through a planted show garden with a stone fountain at the Chelsea Flower Show. Photo: Daderot, CC0 (Wikimedia Commons)"),
  ],
  "glastonbury-festival": [
    p("glastonbury-festival", 1, "The Pyramid Stage at Glastonbury Festival on a sunny afternoon, with festival-goers on the grass. Photo: wonker from London, United Kingdom, CC BY 2.0 (Wikimedia Commons)"),
    p("glastonbury-festival", 2, "Lasers light up the Pyramid Stage at Glastonbury Festival at night. Photo: wonker from London, United Kingdom, CC BY 2.0 (Wikimedia Commons)"),
    p("glastonbury-festival", 3, "A huge crowd watches a headline act from the field in front of the stage at Glastonbury. Photo: Brian Marks, CC BY 2.0 (Wikimedia Commons)"),
  ],
  "farnborough-airshow": [
    p("farnborough-airshow", 1, "A B-52 bomber trails smoke during its flyover at the Farnborough International Airshow. Photo: U.S. Air Force photo by Senior Airman Katie Mullikin, Public domain (Wikimedia Commons)"),
    p("farnborough-airshow", 2, "A Dassault Rafale demonstrator on show at Farnborough, with visitors looking on. Photo: Dick Gilbert, CC BY 2.0 (Wikimedia Commons)"),
  ],
  "wembley-stadium": [
    p("wembley-stadium", 1, "The pitch and packed red stands inside Wembley Stadium on match day. Photo: Lawrie Cate, CC BY 2.0 (Wikimedia Commons)"),
    p("wembley-stadium", 2, "Wembley Stadium's famous arch lit up at night, seen from outside. Photo: Lewis Clarke, CC BY-SA 2.0 (Wikimedia Commons)"),
    p("wembley-stadium", 3, "An aerial view of Wembley Stadium and its surroundings. Photo: Mike McBey, CC BY 2.0 (Wikimedia Commons)"),
  ],
  "the-o2-arena": [
    p("the-o2-arena", 1, "The domed roof of The O2 on the Greenwich Peninsula at night, seen from across the river. Photo: Ank kumar, CC BY-SA 4.0 (Wikimedia Commons)"),
    p("the-o2-arena", 2, "A concert crowd fills the arena inside The O2. Photo: Mark Hillary from S\u00e3o Paulo, Brazil, CC BY 2.0 (Wikimedia Commons)"),
    p("the-o2-arena", 3, "The entrance to The O2 lit up after dark. Photo: Richard West, CC BY-SA 2.0 (Wikimedia Commons)"),
  ],
  "london-fashion-week": [
    p("london-fashion-week", 1, "The LFW show space beside the courtyard of Somerset House, a long-time home of London Fashion Week. Photo: Anthony O'Neil, CC BY-SA 2.0 (Wikimedia Commons)"),
    p("london-fashion-week", 2, "Photographers wait on the street outside the shows during London Fashion Week. Photo: garryknight, CC BY 2.0 (Wikimedia Commons)"),
    p("london-fashion-week", 3, "A model walks the runway at a London Fashion Week show as the audience looks on. Photo: TellusFashion, CC BY 2.0 (Wikimedia Commons)"),
  ],
};
