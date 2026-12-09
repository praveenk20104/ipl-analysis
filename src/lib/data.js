import { useEffect, useState } from 'react'

const cache = new Map()
const base = import.meta.env.BASE_URL

export function load(name) {
  if (!cache.has(name)) {
    const url = name.includes('/') ? `${base}${name}` : `${base}data/${name}.json`
    cache.set(name, fetch(url).then((r) => {
      if (!r.ok) throw new Error(`Failed to load ${name}`)
      return r.json()
    }).catch((e) => { cache.delete(name); throw e }))
  }
  return cache.get(name)
}

export function useData(...names) {
  const key = names.join('|')
  const [state, set] = useState({ data: null, error: null })
  useEffect(() => {
    let live = true
    Promise.all(names.map(load)).then((d) => live && set({ data: d, error: null })).catch((e) => live && set({ data: null, error: e }))
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return state
}

// Player photo manifest: { slug: filename }
export function useImageManifest() {
  const [m, set] = useState({})
  useEffect(() => { load('players/manifest.json').then(set).catch(() => set({})) }, [])
  return m
}
