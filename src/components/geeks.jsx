import React, { useState, useEffect, useCallback } from 'react'
import {
  fetchPokemonPage,
  fetchPokemonDetails,
  getSpriteUrl,
  getIdFromUrl,
} from './geeksApi'

const PAGE_SIZE = 20

const TYPE_COLORS = {
  fire:     'bg-red-500 text-white',
  water:    'bg-blue-500 text-white',
  grass:    'bg-green-600 text-white',
  electric: 'bg-yellow-500 text-white',
  psychic:  'bg-pink-500 text-white',
  ice:      'bg-cyan-400 text-white',
  dragon:   'bg-indigo-600 text-white',
  dark:     'bg-gray-700 text-white',
  fairy:    'bg-pink-300 text-pink-900',
  normal:   'bg-gray-400 text-white',
  fighting: 'bg-orange-700 text-white',
  flying:   'bg-violet-400 text-white',
  poison:   'bg-purple-500 text-white',
  ground:   'bg-yellow-600 text-white',
  rock:     'bg-stone-500 text-white',
  bug:      'bg-lime-600 text-white',
  ghost:    'bg-indigo-800 text-white',
  steel:    'bg-slate-400 text-slate-900',
}

function Geeks() {
  const [pokemonList, setPokemonList] = useState([])
  const [search, setSearch] = useState('')
  const [offset, setOffset] = useState(0)
  const [total, setTotal] = useState(1350)
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState(null)
  const [cardTypes, setCardTypes] = useState({})
  const [cardDetails, setCardDetails] = useState({})

  const loadPage = useCallback(async (off) => {
    setLoading(true)
    try {
      const data = await fetchPokemonPage(off, PAGE_SIZE)
      setPokemonList(data.results)
      setTotal(data.count)
      setOffset(off)
      setCardTypes({})
      setCardDetails({})
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadPage(0) }, [loadPage])

  useEffect(() => {
    pokemonList.forEach(p => {
      if (!cardDetails[p.name]) {
        fetchPokemonDetails(p.name)
          .then(d => {
            setCardTypes(prev => ({ ...prev, [p.name]: d.types }))
            setCardDetails(prev => ({ ...prev, [p.name]: d }))
          })
          .catch(() => {})
      }
    })
  }, [pokemonList])

  const filtered = search
    ? pokemonList.filter(p => p.name.includes(search.toLowerCase()))
    : pokemonList

  const currentPage = Math.floor(offset / PAGE_SIZE) + 1
  const totalPages = Math.ceil(total / PAGE_SIZE)
  const canPrev = offset > 0
  const canNext = offset + PAGE_SIZE < total

  return (
    <div className="font-sans max-w-5xl mx-auto p-8">

      <div className="flex items-center gap-4 mb-8">
        <div className="w-10 h-10 rounded-full bg-red-500 border-[4px] border-gray-800 relative overflow-hidden flex-shrink-0">
          <div className="absolute top-1/2 left-0 right-0 h-[4px] bg-gray-800 -translate-y-1/2" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-gray-800 z-10" />
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">Pokédex</h1>
        <span className="text-base text-gray-500 ml-auto">{total} Pokémon</span>
      </div>

      <input
        type="text"
        placeholder="Search Pokémon..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full px-5 py-3 text-base border border-gray-300 rounded-xl shadow-sm mb-6 outline-none focus:border-gray-500 transition"
      />

      {/* Grid */}
      {loading ? (
        <div className="text-center py-20 text-gray-400 text-lg">Loading…</div>
      ) : (
        <div
          className="grid gap-4 mb-6"
          style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}
        >
          {filtered.map(p => {
            const id = getIdFromUrl(p.url)
            const types = cardTypes[p.name] || []
            const detail = cardDetails[p.name] || null

            return (
              <div
                key={p.name}
                onClick={() => detail && setSelected(detail)}
                className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col items-center gap-2 cursor-pointer hover:border-gray-300 hover:bg-gray-50 hover:scale-[1.03] shadow-sm hover:shadow-md transition-all duration-200"
              >
                <div className="w-24 h-24 flex items-center justify-center">
                  <img
                    src={getSpriteUrl(id)}
                    alt={p.name}
                    className="max-w-full max-h-full object-contain"
                    style={{ imageRendering: 'pixelated' }}
                  />
                </div>

                <span className="text-xs text-gray-400">
                  #{String(id).padStart(3, '0')}
                </span>

                <span className="text-sm font-medium capitalize text-center">
                  {p.name}
                </span>

                <div className="flex gap-1 flex-wrap justify-center">
                  {types.length > 0 ? (
                    types.map(t => (
                      <span
                        key={t.type.name}
                        className={`${TYPE_COLORS[t.type.name] || 'bg-gray-400 text-white'} text-xs font-medium px-2.5 py-1 rounded-full capitalize`}
                      >
                        {t.type.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-gray-300">…</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {!search && (
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => loadPage(offset - PAGE_SIZE)}
            disabled={!canPrev}
            className={`px-5 py-2 text-base border border-gray-200 rounded-xl bg-white transition ${
              canPrev ? 'hover:bg-gray-50' : 'opacity-40 cursor-default'
            }`}
          >
            ← Prev
          </button>

          <span className="text-base text-gray-500">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => loadPage(offset + PAGE_SIZE)}
            disabled={!canNext}
            className={`px-5 py-2 text-base border border-gray-200 rounded-xl bg-white transition ${
              canNext ? 'hover:bg-gray-50' : 'opacity-40 cursor-default'
            }`}
          >
            Next →
          </button>
        </div>
      )}

      {selected && (
        <div
          onClick={() => setSelected(null)}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-3xl p-7 w-96 max-w-full max-h-[90vh] overflow-y-auto shadow-xl"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-2xl font-semibold capitalize">
                  {selected.name}
                </p>
                <p className="text-sm text-gray-400">
                  #{String(selected.id).padStart(3, '0')}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="text-gray-400 hover:text-gray-600 text-xl"
              >
                ✕
              </button>
            </div>

            <div className="w-40 h-40 flex items-center justify-center mx-auto mb-4">
              <img
                src={getSpriteUrl(selected.id)}
                alt={selected.name}
                className="max-w-full max-h-full object-contain"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>

            <div className="flex gap-2 flex-wrap mb-5">
              {selected.types.map(t => (
                <span
                  key={t.type.name}
                  className={`${TYPE_COLORS[t.type.name]} text-xs font-medium px-3 py-1 rounded-full capitalize`}
                >
                  {t.type.name}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                ['Height', `${(selected.height / 10).toFixed(1)} m`],
                ['Weight', `${(selected.weight / 10).toFixed(1)} kg`],
              ].map(([label, val]) => (
                <div key={label} className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-1">{label}</p>
                  <p className="text-base font-medium">{val}</p>
                </div>
              ))}
            </div>

            <p className="text-xs text-gray-400 uppercase mb-2">
              Base stats
            </p>

            <div className="flex flex-col gap-2">
              {selected.stats.map(s => {
                const pct = Math.round((s.base_stat / 255) * 100)
                const barColor =
                  s.base_stat >= 100
                    ? 'bg-emerald-500'
                    : s.base_stat >= 60
                    ? 'bg-amber-500'
                    : 'bg-red-500'

                return (
                  <div
                    key={s.stat.name}
                    className="grid items-center gap-2 text-sm"
                    style={{ gridTemplateColumns: '120px 1fr 40px' }}
                  >
                    <span className="text-gray-400 capitalize">
                      {s.stat.name.replace(/-/g, ' ')}
                    </span>

                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`${barColor} h-full rounded-full`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <span className="font-medium text-right">
                      {s.base_stat}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Geeks