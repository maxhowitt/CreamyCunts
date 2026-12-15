/* =====================================================================
   SETTINGS — shared by the main page and the dashboard.
   ===================================================================== */
const SUPABASE_URL = "https://nkuxqqigfcbndqlhuwhs.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable__a7BPYmizuve4evE7wG2LA_gFlcmTGh";

// Weighting of each score in the overall. Equal = 1,1,1. Make texture count double: texture: 2
const WEIGHTS = { texture: 1, taste: 1, atmosphere: 1 };

const SCALES = [
  { key: "texture",    name: "Texture",    low: "Dishwater",              high: "Creamy cunt" },
  { key: "taste",      name: "Taste",      low: "Paper clip",             high: "Straight from St James's Gate" },
  { key: "atmosphere", name: "Atmosphere", low: "Dentist's waiting room", high: "Ireland just won the Grand Slam" },
];

// The drunk-o-meter, 1 to 6. Photos live in the drunk/ folder.
const DRUNK = [
  { level: 1, img: "drunk/1.jpg", name: "Fresh",      text: "Sharp as a tack and judging every pour. Still knows what day it is." },
  { level: 2, img: "drunk/2.jpg", name: "Warmed up",  text: "Double-fisting with a grin. Everyone in here is suddenly a mate." },
  { level: 3, img: "drunk/3.jpg", name: "Merry",      text: "Tongue out, volume up. Sending the group chat things you'll regret." },
  { level: 4, img: "drunk/4.jpg", name: "Steaming",   text: "Thousand-yard stare. Drink goes in, hands are optional." },
  { level: 5, img: "drunk/5.jpg", name: "Wide-eyed",  text: "Something has gone wrong and you're not sure what. Is that even your drink?" },
  { level: 6, img: "drunk/6.jpg", name: "Gone",       text: "Thumbs up, no idea where you are. Someone get this one a taxi." },
];

// The route, in order. id must be unique and never change once scores exist.
// A stop with no lat/lng (the can) has no map pin.
const PUBS = [
  { id: "bricklayers", name: "The Bricklayers Arms",       address: "32 Waterman St, Putney, SW15 1DD", lat: 51.46613, lng: -0.21669, blurb: "Tucked-away Putney local, built in 1826. Locals rate the Guinness." },
  { id: "sheephaven",  name: "The Sheephaven Bay",         address: "2 Mornington St, NW1 7QD", lat: 51.53519, lng: -0.14169, blurb: "Camden Irish pub with a reputation for a proper pour." },
  { id: "devonshire",  name: "The Devonshire",             address: "17 Denman St, W1D 7HW",    lat: 51.51063, lng: -0.13534, blurb: "The one everyone talks about. Does it live up to the hype?" },
  { id: "opengate",    name: "Guinness Open Gate Brewery", address: "1 Mercer Walk, WC2H 9FA",  lat: 51.51318, lng: -0.12541, blurb: "Guinness's own London brewery. The benchmark." },
  { id: "mcandsons",   name: "Mc & Sons",                  address: "160 Union St, SE1 0LH",    lat: 51.50380, lng: -0.09982, blurb: "Borough Irish pub with a Thai kitchen. In the Harp Guide." },
  { id: "guineagrill", name: "The Guinea Grill",           address: "30 Bruton Pl, W1J 6NL",    lat: 51.51109, lng: -0.14500, blurb: "Centuries-old Mayfair pub tucked down a mews." },
  { id: "waxys",       name: "Waxy O'Connor's",            address: "14-16 Rupert St, W1D 6DD", lat: 51.51083, lng: -0.13234, blurb: "Maze of rooms built around a tree. Live music most nights." },
  { id: "coachhorses", name: "The Coach & Horses",         address: "29 Greek St, W1D 5DH",     lat: 51.51333, lng: -0.13014, blurb: "Norman's. Classic Soho, packed with history." },
  { id: "can",         name: "A can of Guinness",          address: "Wherever you end up" },
];
