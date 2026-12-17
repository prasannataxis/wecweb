import type { Photo } from "../fleet/vehicles";

// Default stock photos per tour (Unsplash licence). Each caption describes what its own photo shows.
const p = (slug: string, n: number, caption: string): Photo => ({ src: `/tours/${slug}/${n}.jpg`, caption });

export const TOUR_PHOTOS: Record<string, Photo[]> = {
  "windsor-castle": [
    p("windsor-castle", 1, "The Round Tower of Windsor Castle rising above the trees, with the castle's battlements and rooftops spreading out beside it."),
    p("windsor-castle", 2, "A long drive leads to the stone gatehouse towers of Windsor Castle, with its striped lawns on either side. Your chauffeur drops you close to the entrance."),
  ],
  "oxford": [
    p("oxford", 1, "The round, domed Radcliffe Camera seen from above, surrounded by Oxford's honey-coloured colleges and spires."),
    p("oxford", 2, "An ivy-covered Gothic college building beside a green lawn under a bright blue sky, a typical Oxford scene."),
  ],
  "cambridge": [
    p("cambridge", 1, "King's College Chapel and the neighbouring Gibbs Building across the lawn on a sunny day in Cambridge."),
    p("cambridge", 2, "The long side of King's College Chapel, with its tall Gothic windows and slender pinnacles."),
  ],
  "hampton-court-palace": [
    p("hampton-court-palace", 1, "A courtyard of red brick and stone at Hampton Court Palace, with striped lawns and a round fountain pool."),
    p("hampton-court-palace", 2, "Clipped yew trees and a tall fountain reflected in the pool, with the palace beyond: the palace gardens in summer."),
  ],
  "leeds-castle": [
    p("leeds-castle", 1, "Leeds Castle beside its lake under a dramatic evening sky, with the old stone walls and towers reflected in the water."),
    p("leeds-castle", 2, "Leeds Castle in the sun, a stone castle with a moat-like lake and a green bank in the foreground."),
  ],
  "canterbury": [
    p("canterbury", 1, "Canterbury Cathedral's towers and nave seen from below on an overcast day."),
    p("canterbury", 2, "A tall tower and a vast arched window at Canterbury Cathedral, under a blue sky with white clouds."),
  ],
  "cotswolds": [
    p("cotswolds", 1, "A row of stone cottages with steep tiled roofs beside a small stream, in a Cotswold village lit by warm sunshine."),
    p("cotswolds", 2, "A quiet lane winds past golden stone houses and hedges towards a church tower in a Cotswold village."),
  ],
  "bath": [
    p("bath", 1, "Pulteney Bridge and its arches reflected in the River Avon, with swans on the water and autumn leaves overhead."),
    p("bath", 2, "The Great Bath at the Roman Baths, a deep green pool surrounded by stone columns and visitors on the terraces."),
  ],
  "stonehenge": [
    p("stonehenge", 1, "The sun sets between the standing stones of Stonehenge, lighting the sky orange and gold."),
    p("stonehenge", 2, "Stonehenge's large sarsen stones and lintels on a bright day, with grass in front and blue sky behind."),
  ],
  "blenheim-palace": [
    p("blenheim-palace", 1, "Blenheim Palace's grand golden-stone facade, seen across a water garden with fountains and clipped hedges."),
    p("blenheim-palace", 2, "The palace and its formal gardens, with a bright yellow clipped hedge in the foreground."),
  ],
  "warwick-castle": [
    p("warwick-castle", 1, "Warwick Castle's towers and walls above the River Avon, framed by summer trees."),
    p("warwick-castle", 2, "The castle walls and towers reflected in the calm river, in warm evening light."),
  ],
  "stratford-upon-avon": [
    p("stratford-upon-avon", 1, "The timber-framed house in Stratford-upon-Avon known as Shakespeare's Birthplace, with its dark beams and gabled roof."),
    p("stratford-upon-avon", 2, "A thatched, timber-framed cottage with a cottage garden in front, much like the homes the playwright knew."),
  ],
  "tour-of-london": [
    p("tour-of-london", 1, "The Houses of Parliament and Big Ben seen from Westminster Bridge under a partly cloudy sky."),
    p("tour-of-london", 2, "A red double-decker bus crosses Westminster Bridge in front of the Palace of Westminster and Big Ben."),
  ],
  "tour-of-wales": [
    p("tour-of-wales", 1, "The ruined round tower of a Welsh castle, with autumn trees and mountains behind it."),
    p("tour-of-wales", 2, "A medieval Welsh castle with tall round towers and battlements, rising above green slopes."),
  ],
  "tour-of-scotland": [
    p("tour-of-scotland", 1, "Edinburgh Castle on its rock above the Old Town, seen from a lamp-lit stair between old stone buildings."),
    p("tour-of-scotland", 2, "The ruins of Kilchurn Castle on the edge of Loch Awe, with the water reflecting the golden hills."),
  ],
  "stone-villa-and-cyder": [
    p("stone-villa-and-cyder", 1, "A dry-stone wall in the foreground and, far off on the horizon, a hill with a tower on top."),
    p("stone-villa-and-cyder", 2, "Open pasture and old trees along a hedge, with a church tower in the valley below: the quiet English countryside this tour is built around."),
  ],
  "storks-over-the-weald": [
    p("storks-over-the-weald", 1, "Two ponies graze on a woodland clearing, a brown-and-white pony in front."),
    p("storks-over-the-weald", 2, "A chestnut pony walks through autumn bracken beneath mossy old trees."),
  ],
  "the-salt-coast": [
    p("the-salt-coast", 1, "St Michael's Mount, a castle on a rocky island, with the stone causeway crossing the sands at low tide."),
    p("the-salt-coast", 2, "A coastal headland with a few houses beside the sea, under a soft pink sunset sky."),
  ],
  "dales-moors-and-lakes": [
    p("dales-moors-and-lakes", 1, "Green fells reflected in a clear lake in the Lake District, with an old wooden fence in the foreground."),
    p("dales-moors-and-lakes", 2, "A steep, sunlit fell above a calm lake, with woodland along the shore."),
  ],
  "highland-grand-tour": [
    p("highland-grand-tour", 1, "The Old Man of Storr, a tall rock pinnacle above green hills and a sea loch on the Isle of Skye."),
    p("highland-grand-tour", 2, "Purple and orange heather on a hillside, with the jagged ridges of Skye behind in the mist."),
  ],
  "castles-and-the-causeway": [
    p("castles-and-the-causeway", 1, "Hexagonal basalt columns of the Giant's Causeway meeting the white surf of the Atlantic."),
    p("castles-and-the-causeway", 2, "The Causeway's stepping stones along the shore, with green cliffs and a blue sea behind."),
  ],
  "wild-wales": [
    p("wild-wales", 1, "Two mountain lakes seen from high on a Welsh ridge, in the hills of Snowdonia under a broken sky."),
    p("wild-wales", 2, "A Welsh mountain sheep stands on a rocky ledge, with a steep green ridge behind it."),
  ],
};
