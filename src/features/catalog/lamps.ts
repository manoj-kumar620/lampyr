// The 12 fictional demo lamps. Used by the seed script; the database is the source of truth afterwards.
type Lamp = {
  slug: string;
  name: string;
  category: "TABLE" | "FLOOR" | "PENDANT" | "WALL";
  priceCents: number;
  stock: number;
  compareAtPriceCents?: number;
  description: string;
};

export const lamps: Lamp[] = [
  { slug: "ember-table-lamp", compareAtPriceCents: 9900, name: "Ember", category: "TABLE", priceCents: 7900, stock: 14, description: "A compact table lamp with a warm linen shade for bedside reading." },
  { slug: "moth-table-lamp", name: "Moth", category: "TABLE", priceCents: 11900, stock: 9, description: "A soft, winged shade that spreads light evenly across a desk or sideboard." },
  { slug: "pebble-table-lamp", name: "Pebble", category: "TABLE", priceCents: 5900, stock: 2, description: "A small rounded lamp that fits a narrow shelf." },
  { slug: "reed-floor-lamp", name: "Reed", category: "FLOOR", priceCents: 18900, stock: 7, description: "A slim upright floor lamp for the corner of a living room." },
  { slug: "heron-floor-lamp", compareAtPriceCents: 29900, name: "Heron", category: "FLOOR", priceCents: 24900, stock: 5, description: "A tall lamp with a long neck that reaches over a reading chair." },
  { slug: "birch-floor-lamp", name: "Birch", category: "FLOOR", priceCents: 14900, stock: 0, description: "A pale, simple floor lamp with a drum shade." },
  { slug: "halo-pendant", compareAtPriceCents: 16900, name: "Halo", category: "PENDANT", priceCents: 13900, stock: 11, description: "A wide dome pendant for dining tables and kitchen islands." },
  { slug: "acorn-pendant", name: "Acorn", category: "PENDANT", priceCents: 8900, stock: 18, description: "A small pendant that works well hung in a row." },
  { slug: "tide-pendant", name: "Tide", category: "PENDANT", priceCents: 21900, stock: 4, description: "A large shade with a gentle curve for open rooms." },
  { slug: "lantern-wall-light", compareAtPriceCents: 8500, name: "Lantern", category: "WALL", priceCents: 6900, stock: 20, description: "A wall light that gives a hallway a low, warm glow." },
  { slug: "crescent-wall-light", name: "Crescent", category: "WALL", priceCents: 9900, stock: 8, description: "A curved wall light that washes light upwards." },
  { slug: "wren-wall-light", name: "Wren", category: "WALL", priceCents: 12900, stock: 3, description: "An adjustable wall light for reading in bed." },
];
