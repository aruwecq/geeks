const BASE_URL = 'https://pokeapi.co/api/v2'
const SPRITE_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'

export const getSpriteUrl = (id) => `${SPRITE_URL}/${id}.png`

export const getIdFromUrl = (url) => {
  const match = url.match(/\/(\d+)\/$/)
  return match ? parseInt(match[1]) : 0
}

export const fetchPokemonPage = async (offset = 0, limit = 20) => {
  const res = await fetch(`${BASE_URL}/pokemon/?offset=${offset}&limit=${limit}`)
  if (!res.ok) throw new Error('Failed to fetch pokemon list')
  return res.json()
}

export const fetchPokemonDetails = async (nameOrId) => {
  const res = await fetch(`${BASE_URL}/pokemon/${nameOrId}`)
  if (!res.ok) throw new Error(`Failed to fetch pokemon: ${nameOrId}`)
  return res.json()
}