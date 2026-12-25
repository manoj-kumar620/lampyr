// SAMPLE content for this demo store. These are not real customers or reviews.
import { lamps } from "./lamps";

export function sampleRating(slug: string) {
  const i = lamps.findIndex((l) => l.slug === slug);
  return i < 0 ? null : { stars: [4.8, 4.6, 4.9, 4.5, 4.7][i % 5], count: 18 + ((i * 23) % 90) };
}

export const testimonials = [
  { name: "Sample customer A", text: "The light is warm without being dim. My reading corner finally feels finished.", product: "Heron" },
  { name: "Sample customer B", text: "Small, sturdy and exactly the glow I wanted beside the bed.", product: "Pebble" },
  { name: "Sample customer C", text: "Three in a row over the counter look wonderful.", product: "Acorn" },
  { name: "Sample customer D", text: "Arrived well packed and took minutes to set up.", product: "Halo" },
  { name: "Sample customer E", text: "The curve throws light up the wall in the nicest way.", product: "Crescent" },
  { name: "Sample customer F", text: "Slim enough for the gap beside the sofa.", product: "Reed" },
];
