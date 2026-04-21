import { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useStore } from '../hooks/useStore'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN

const TYPES = ['All', 'Sport', 'Trad', 'Boulder']
const GRADES = ['All', 'Beginner', 'Intermediate', 'Advanced']

const gradeLabel = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' }
const gradeBadge = {
  beginner:     'bg-green-950 text-green-300 border-green-800',
  intermediate: 'bg-yellow-950 text-yellow-300 border-yellow-800',
  advanced:     'bg-red-950 text-red-300 border-red-800',
}
const pinColor = { beginner: '#4ade80', intermediate: '#fbbf24', advanced: '#ef4444' }
const pinGlow  = { beginner: 'rgba(74,222,128,0.35)', intermediate: 'rgba(251,191,36,0.35)', advanced: 'rgba(239,68,68,0.35)' }

// Visual gradients reused from Home
const areaVisual = [
  { bg: 'linear-gradient(160deg,#5c1a0a 0%,#8b3a1a 30%,#c46a2a 60%,#e8994a 85%,#f5c878 100%)' },
  { bg: 'linear-gradient(150deg,#1a2535 0%,#2d4a6b 35%,#4a7a9b 65%,#8aabb5 100%)' },
  { bg: 'linear-gradient(155deg,#1a1f1a 0%,#2e3830 30%,#4a5a48 60%,#7a8e78 85%,#a0b09e 100%)' },
  { bg: 'linear-gradient(145deg,#0a1a0d 0%,#142b18 30%,#1e4228 60%,#2d6040 80%,#4a8a5a 100%)' },
]

function areaGradeLevel(routes) {
  const nums = routes
    .map(r => parseFloat(r.grade.replace('5.', '')))
    .filter(n => !isNaN(n))
  if (!nums.length) return 'beginner'
  const max = Math.max(...nums)
  if (max >= 12) return 'advanced'
  if (max >= 10) return 'intermediate'
  return 'beginner'
}

function areaGradeRange(routes) {
  const nums = routes
    .map(r => parseFloat(r.grade.replace('5.', '')))
    .filter(n => !isNaN(n))
  if (!nums.length) return '—'
  const min = Math.min(...nums)
  const max = Math.max(...nums)
  const fmt = n => `5.${n}`
  return min === max ? fmt(min) : `${fmt(min)}–${fmt(max)}`
}

function makeMarkerEl(color, glow) {
  const el = document.createElement('div')
  el.style.cssText = `
    width: 22px; height: 22px; border-radius: 50%;
    background: ${color};
    border: 2.5px solid rgba(255,255,255,0.9);
    box-shadow: 0 0 0 4px ${glow}, 0 2px 8px rgba(0,0,0,0.5);
    cursor: pointer;
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  `
  el.addEventListener('mouseenter', () => {
    el.style.transform = 'scale(1.3)'
    el.style.boxShadow = `0 0 0 7px ${glow}, 0 4px 14px rgba(0,0,0,0.6)`
  })
  el.addEventListener('mouseleave', () => {
    el.style.transform = 'scale(1)'
    el.style.boxShadow = `0 0 0 4px ${glow}, 0 2px 8px rgba(0,0,0,0.5)`
  })
  return el
}

export default function MapView() {
  const navigate = useNavigate()
  const { areas, routes, getRoutesForArea } = useStore()
  const mapContainer = useRef(null)
  const map = useRef(null)
  const markers = useRef([])

  const [selectedArea, setSelectedArea] = useState(null)
  const [typeFilter, setTypeFilter] = useState('All')
  const [gradeFilter, setGradeFilter] = useState('All')
  const [mapReady, setMapReady] = useState(false)

  // Compute enriched area data
  const enrichedAreas = areas
    .filter(a => a.coords)
    .map((area, i) => {
      const areaRoutes = getRoutesForArea(area.id)
      return {
        ...area,
        routes: areaRoutes,
        gradeLevel: areaGradeLevel(areaRoutes),
        gradeRange: areaGradeRange(areaRoutes),
        visual: areaVisual[i % areaVisual.length],
        areaIndex: i,
      }
    })

  // Filter areas
  const filteredAreas = enrichedAreas.filter(area => {
    if (typeFilter !== 'All') {
      const hasType = area.routes.some(r => r.type === typeFilter.toLowerCase())
      if (!hasType) return false
    }
    if (gradeFilter !== 'All') {
      const map = { Beginner: 'beginner', Intermediate: 'intermediate', Advanced: 'advanced' }
      if (area.gradeLevel !== map[gradeFilter]) return false
    }
    return true
  })

  // Init map once
  useEffect(() => {
    if (map.current) return
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [-100, 40],
      zoom: 3.5,
      projection: 'globe',
    })

    map.current.on('load', () => {
      // Add terrain
      map.current.addSource('mapbox-dem', {
        type: 'raster-dem',
        url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
        tileSize: 512,
        maxzoom: 14,
      })
      map.current.setTerrain({ source: 'mapbox-dem', exaggeration: 1.4 })

      // Atmosphere for globe projection
      map.current.setFog({
        color: 'rgb(10,16,10)',
        'high-color': 'rgb(20,40,25)',
        'horizon-blend': 0.04,
        'space-color': 'rgb(5,8,5)',
        'star-intensity': 0.6,
      })

      map.current.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'bottom-right')
      setMapReady(true)
    })

    map.current.on('click', () => setSelectedArea(null))

    return () => {
      markers.current.forEach(m => m.remove())
      map.current?.remove()
      map.current = null
    }
  }, [])

  // Re-draw markers whenever filters or map readiness changes
  useEffect(() => {
    if (!mapReady || !map.current) return

    // Remove existing markers
    markers.current.forEach(m => m.remove())
    markers.current = []

    filteredAreas.forEach(area => {
      const el = makeMarkerEl(pinColor[area.gradeLevel], pinGlow[area.gradeLevel])
      const marker = new mapboxgl.Marker({ element: el, anchor: 'center' })
        .setLngLat(area.coords)
        .addTo(map.current)

      el.addEventListener('click', e => {
        e.stopPropagation()
        setSelectedArea(area)
        map.current.flyTo({ center: area.coords, zoom: 8, duration: 800, essential: true })
      })

      markers.current.push(marker)
    })
  }, [mapReady, filteredAreas.map(a => a.id).join(','), typeFilter, gradeFilter])

  const closeSheet = useCallback(() => setSelectedArea(null), [])

  return (
    <div className="relative flex flex-col" style={{ height: 'calc(100vh - 56px)' }}>

      {/* ── Filter bar ── */}
      <div className="absolute top-0 left-0 right-0 z-10 pointer-events-none">
        <div className="max-w-xl mx-auto px-3 pt-3 flex flex-col gap-2 pointer-events-auto">
          {/* Type pills */}
          <div className="flex gap-1.5 bg-void-900/80 backdrop-blur border border-slate-700 rounded-2xl p-1.5 w-fit mx-auto shadow-xl">
            {TYPES.map(t => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  typeFilter === t
                    ? 'bg-moss-700 text-white shadow'
                    : 'text-slate-400 hover:text-earth-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Grade pills */}
          <div className="flex gap-1.5 bg-void-900/80 backdrop-blur border border-slate-700 rounded-2xl p-1.5 w-fit mx-auto shadow-xl">
            {GRADES.map(g => {
              const colors = {
                All: typeFilter !== 'All' ? 'bg-slate-700 text-white' : '',
                Beginner: 'bg-green-700 text-white',
                Intermediate: 'bg-yellow-600 text-black',
                Advanced: 'bg-red-700 text-white',
              }
              return (
                <button
                  key={g}
                  onClick={() => setGradeFilter(g)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                    gradeFilter === g
                      ? (colors[g] || 'bg-moss-700 text-white') + ' shadow'
                      : 'text-slate-400 hover:text-earth-200'
                  }`}
                >
                  {g}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Map ── */}
      <div ref={mapContainer} className="flex-1 w-full" />

      {/* ── Legend ── */}
      <div className="absolute bottom-6 left-4 z-10 bg-void-900/80 backdrop-blur border border-slate-700 rounded-xl px-3 py-2.5 shadow-xl">
        {[
          { label: 'Beginner', color: '#4ade80' },
          { label: 'Intermediate', color: '#fbbf24' },
          { label: 'Advanced', color: '#ef4444' },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-2 py-0.5">
            <span className="w-3 h-3 rounded-full flex-shrink-0 border border-white/50" style={{ background: color }} />
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">{label}</span>
          </div>
        ))}
      </div>

      {/* ── Area count badge ── */}
      <div className="absolute top-24 right-4 z-10 bg-void-900/80 backdrop-blur border border-slate-700 rounded-xl px-3 py-1.5 shadow-xl">
        <span className="text-xs font-bold text-slate-400">
          {filteredAreas.length} / {enrichedAreas.length} areas
        </span>
      </div>

      {/* ── Bottom sheet ── */}
      <div
        className={`absolute bottom-0 left-0 right-0 z-20 transition-transform duration-300 ease-out ${
          selectedArea ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {selectedArea && (
          <div className="mx-auto max-w-lg px-3 pb-3">
            <div className="bg-void-800 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl shadow-black/60">
              {/* Photo band */}
              <div
                className="relative h-28 flex items-end"
                style={{ background: selectedArea.visual.bg }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <button
                  onClick={closeSheet}
                  className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white/70 hover:text-white hover:bg-black/60 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div className="relative px-4 pb-3">
                  <h2 className="text-lg font-bold text-white leading-tight">{selectedArea.name}</h2>
                  <p className="text-white/60 text-xs flex items-center gap-1 mt-0.5">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    {selectedArea.location}
                  </p>
                </div>
              </div>

              {/* Info row */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
                <span className={`text-[10px] font-bold px-2 py-1 rounded-lg border uppercase tracking-wide ${gradeBadge[selectedArea.gradeLevel]}`}>
                  {gradeLabel[selectedArea.gradeLevel]}
                </span>
                <span className="text-xs text-slate-400 font-semibold">{selectedArea.gradeRange}</span>
                <span className="text-slate-700">·</span>
                <span className="text-xs text-slate-400">{selectedArea.routes.length} routes</span>
                <div className="flex gap-1 ml-auto">
                  {selectedArea.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="text-[9px] font-semibold text-slate-500 bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded-full uppercase tracking-wide">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action */}
              <div className="px-4 py-3">
                <button
                  onClick={() => navigate(`/area/${selectedArea.id}`)}
                  className="w-full bg-moss-700 hover:bg-moss-600 text-white text-sm font-bold py-2.5 rounded-xl transition-colors shadow-lg shadow-moss-900/50"
                >
                  View Routes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
