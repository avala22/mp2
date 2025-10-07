import axios from "axios";
import type {
  Pokemon,
  PokemonListResponse,
  TypeDetailResponse,
  TypeIndexResponse,
} from "../types";

const api = axios.create({ baseURL: "https://pokeapi.co/api/v2" });
const memory = new Map<string, any>();

async function get<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  if (memory.has(key)) return memory.get(key);
  try {
    const data = await fetcher();
    memory.set(key, data);
    return data;
  } catch (e) {
    // Fallback to mock list if list fetch fails (lets you demo even if API blips)
    if (key.startsWith("/pokemon?")) {
      const mock = await import("../mock/sample-pokemon.json");
      memory.set(key, mock.default);
      return mock.default as T;
    }
    throw e;
  }
}

export function extractIdFromUrl(url: string): number {
  const m = url.match(/\/pokemon\/(\d+)\/?$/);
  return m ? Number(m[1]) : NaN;
}

export async function fetchPokemonList(
  limit = 500,
  offset = 0
): Promise<PokemonListResponse> {
  return get(`/pokemon?limit=${limit}&offset=${offset}`, async () => {
    const { data } = await api.get<PokemonListResponse>(`/pokemon`, {
      params: { limit, offset },
    });
    return data;
  });
}

export async function fetchPokemonByIdOrName(
  q: string | number
): Promise<Pokemon> {
  const key = `/pokemon/${q}`;
  return get(key, async () => {
    const { data } = await api.get<Pokemon>(key);
    return data;
  });
}

export async function fetchTypeIndex(): Promise<TypeIndexResponse> {
  return get("/type", async () => {
    const { data } = await api.get<TypeIndexResponse>("/type");
    return data;
  });
}

export async function fetchTypeDetail(
  name: string
): Promise<TypeDetailResponse> {
  return get(`/type/${name}`, async () => {
    const { data } = await api.get<TypeDetailResponse>(`/type/${name}`);
    return data;
  });
}

/**
 * Returns the highest numeric Pokémon ID that actually exists by scanning the list.
 * This avoids wrapping to an ID that 404s.
 */
export async function fetchMaxId(): Promise<number> {
  return get(`/pokemon#maxId`, async () => {
    // Large limit to cover current dex; API is fine with big numbers.
    const { data } = await api.get<PokemonListResponse>("/pokemon", {
      params: { limit: 2000, offset: 0 },
    });
    const max = Math.max(...data.results.map((r) => extractIdFromUrl(r.url)).filter(Number.isFinite));
    return max;
  });
}

export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}
