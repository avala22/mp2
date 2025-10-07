export interface NamedAPIResource { name: string; url: string; }
export interface PokemonListResponse { count: number; next: string | null; previous: string | null; results: NamedAPIResource[]; }
export interface PokemonTypeRef { slot: number; type: NamedAPIResource; }
export interface PokemonSprites { other?: { [k: string]: { front_default?: string } } }
export interface Pokemon {
  id: number; name: string; height: number; weight: number;
  base_experience?: number; types: PokemonTypeRef[];
  abilities: { ability: NamedAPIResource }[];
  stats: { base_stat: number; stat: NamedAPIResource }[];
  sprites: PokemonSprites;
}
export interface TypeIndexResponse { results: NamedAPIResource[]; }
export interface TypeDetailResponse { name: string; pokemon: { pokemon: NamedAPIResource }[]; }
