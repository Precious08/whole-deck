export interface Slide {
  /** 1-based slide number, as shown in the post. */
  number: number;
  /** Series name shown on the slide. */
  title: string;
  /** Distinctive words used by the deterministic coverage check. */
  keywords: string[];
  /** One-line hook shown on the slide card. */
  hook: string;
  /** Detail text on the slide — this is what the model summarises. */
  body: string;
}

export interface SamplePost {
  author: string;
  caption: string;
  slides: Slide[];
}

/**
 * Bundled SAMPLE post for demonstration.
 *
 * This is a fictional-but-plausible slideshow post written for this demo.
 * The series names are invented sample entries, and the page footer
 * discloses that this is a bundled sample, not a real social post.
 *
 * The caption names ONLY slide 1 ("Starfall Meridian"). Every other
 * slide's title/keywords are deliberately absent from the caption, so
 * the deterministic coverage check in coverage.ts yields exactly
 * 1 covered / 8 missing for this sample.
 */
export const samplePost: SamplePost = {
  author: "@sample.scifi.picks",
  caption:
    "9 hidden-gem sci-fi series you missed — starting with Starfall Meridian, " +
    "the generation-ship drama that deserved a second season. Save this for your next binge. #scifi #series",
  slides: [
    {
      number: 1,
      title: "Starfall Meridian",
      keywords: ["starfall meridian", "starfall", "meridian"],
      hook: "A generation ship where the map rewrites itself every night.",
      body:
        "Starfall Meridian follows the cartographers of a generation ship who wake each morning to find the ship's corridors rearranged. " +
        "The captain insists the route is unchanged, but the star charts disagree, and one navigator starts keeping a secret second map. " +
        "Across eight episodes it becomes a story about who gets to decide where home is when nobody alive remembers Earth.",
    },
    {
      number: 2,
      title: "The Glass Orchard",
      keywords: ["glass orchard", "orchard"],
      hook: "Botanists grow memories in fruit — and someone is stealing the harvest.",
      body:
        "On a terraformed moon, orchard keepers cultivate trees whose fruit holds the memories of the dead, sold by the slice to the grieving. " +
        "When whole harvests start vanishing before ripening, a young keeper discovers the thieves are not selling the memories at all. " +
        "They are eating them, to live other people's lives instead of their own.",
    },
    {
      number: 3,
      title: "Low Signal",
      keywords: ["low signal", "signal"],
      hook: "A late-night radio host takes a call from herself, 40 years from now.",
      body:
        "Low Signal is set in a coastal town where a failing AM station picks up broadcasts that have not happened yet. " +
        "The host begins screening the calls, warning strangers about accidents she cannot prove are coming. " +
        "Then a caller with her own voice asks her, very calmly, to stop — because the warnings are what cause them.",
    },
    {
      number: 4,
      title: "Cartographers of Dust",
      keywords: ["cartographers of dust", "dust"],
      hook: "Map-makers walk a desert that erases every road behind them.",
      body:
        "In Cartographers of Dust, an empire survives on maps of a desert whose dunes move like weather, swallowing roads overnight. " +
        "Apprentice map-makers walk the routes in person, drawing as they go, knowing an error strands caravans for good. " +
        "The lead apprentice starts finding her own handwriting on maps dated fifty years before she was born.",
    },
    {
      number: 5,
      title: "The Ninth Tide",
      keywords: ["ninth tide", "tide"],
      hook: "A harbour town gets eight normal tides — and one that brings things back.",
      body:
        "Every lunar cycle, the harbour town in The Ninth Tide counts eight ordinary tides, then a ninth that returns whatever the sea has taken. " +
        "Boats come back. Letters come back. People, sometimes, come back — a few days too young and with no memory of drowning. " +
        "The tide-keeper's logbook is the town's whole law, and this season she has started leaving pages out.",
    },
    {
      number: 6,
      title: "Paper Suns",
      keywords: ["paper suns", "suns"],
      hook: "A city under a dome lights itself with suns it folds by hand.",
      body:
        "Paper Suns is set in a domed city where real sunlight ended generations ago and licensed folders craft short-lived paper suns for each district. " +
        "A folder who makes her suns slightly too bright, out of kindness, starts a black market in illegal daylight. " +
        "The series asks what happens to a city rationed on hope when one woman refuses to fold to regulation size.",
    },
    {
      number: 7,
      title: "Echo Census",
      keywords: ["echo census", "census"],
      hook: "Census takers count a city's residents — including the ones who echo.",
      body:
        "In Echo Census, the state counts every resident twice a decade, including the echoes: perfect copies of people who died mid-sentence, fading over about a year. " +
        "Echoes have no legal standing, but they remember everything, including things the living would rather forget. " +
        "A census taker falls for the echo of a witness in a closed case, and the count for her district stops adding up.",
    },
    {
      number: 8,
      title: "The Salt Meridian Line",
      keywords: ["salt meridian line", "salt"],
      hook: "Train guards ride the last railway across a dried-up ocean.",
      body:
        "The Salt Meridian Line runs a single train across a seabed that dried up in living memory, connecting ports that are now days inland. " +
        "Its guards are part police, part lighthouse keepers, watching for the salt storms that can bury a stopped train in an hour. " +
        "Mid-series, a passenger boards carrying a ticket printed with tomorrow's date and a station the line has never served.",
    },
    {
      number: 9,
      title: "Winter Arithmetic",
      keywords: ["winter arithmetic", "arithmetic"],
      hook: "A village where the length of winter is decided by vote.",
      body:
        "Winter Arithmetic takes place in a northern village where, by an old and unexplained law, the length of winter is set each year by counting votes at the solstice fire. " +
        "Vote for more snow and the stores stretch; vote for an early spring and the village gambles on the thaw. " +
        "This year the count comes out exactly tied for the first time in the village's recorded history, and the law says nothing about a tie.",
    },
  ],
};
