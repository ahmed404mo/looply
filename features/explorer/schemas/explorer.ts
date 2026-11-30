import { ISLAND_NAMES, type IslandName } from "@/features/explorer/content";

/** Island names arrive from hidden inputs; never trust them in a mutation. */
export function parseIslandName(value: string): IslandName | null {
  return ISLAND_NAMES.includes(value as IslandName) ? (value as IslandName) : null;
}
