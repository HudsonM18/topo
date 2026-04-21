import { useState, useRef, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useStore } from '../hooks/useStore'

function compressImage(file, maxWidth = 1400) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = img.width * scale
      canvas.height = img.height * scale
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = reject
    img.src = url
  })
}

export default function DrawRoute() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getRoute, getArea, updateRoute } = useStore()
  const route = getRoute(id)

  const [photoDataUrl, setPhotoDataUrl] = useState(route?.photoDataUrl ?? null)
  const [points, setPoints] = useState(route?.overlayPoints ?? [])
  const [containerSize, setContainerSize] = useState({ w: 1, h: 1 })
  const [uploading, setUploading] = useState(false)

  const containerRef = useRef(null)
  const imgRef = useRef(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const obs = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect
      setContainerSize({ w: width, h: height })
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const handleFileChange = useCallback(async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const dataUrl = await compressImage(file)
      setPhotoDataUrl(dataUrl)
      setPoints([])
    } finally {
      setUploading(false)
    }
  }, [])

  const handleSvgClick = useCallback((e) => {
    if (!photoDataUrl) return
    const svg = e.currentTarget
    const rect = svg.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setPoints(prev => [...prev, { x: parseFloat(px.toFixed(4)), y: parseFloat(py.toFixed(4)) }])
  }, [photoDataUrl])

  const handleUndo = () => setPoints(prev => prev.slice(0, -1))
  const handleClear = () => setPoints([])

  const handleSave = () => {
    updateRoute(id, { photoDataUrl, overlayPoints: points })
    navigate(`/route/${id}`)
  }

  if (!route) return <div className="max-w-5xl mx-auto px-4 py-8 text-slate-400">Route not found.</div>

  const area = getArea(route.areaId)
  const ptsStr = points.map(p => `${p.x * containerSize.w},${p.y * containerSize.h}`).join(' ')

  return (
    <div className="min-h-screen bg-void-900">
      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Header */}
        <button
          onClick={() => navigate(`/route/${id}`)}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-moss-300 transition-colors mb-5 uppercase tracking-wider font-semibold"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to {route.name}
        </button>

        <h1 className="text-2xl font-bold text-earth-100 mb-1">Draw Route</h1>
        <p className="text-slate-500 text-sm mb-6">{area?.name} · {route.name} · {route.grade}</p>

        {/* Instructions */}
        <div className="bg-moss-900/60 border border-moss-800 rounded-xl px-4 py-3 text-sm text-moss-200 mb-5 flex gap-3">
          <svg className="w-4 h-4 mt-0.5 flex-shrink-0 text-moss-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <span>Upload a photo, then click to place points along the route — bottom to top. <span className="text-moss-400 font-semibold">Green = start · Red = finish</span></span>
        </div>

        {/* Upload button */}
        <div className="mb-4 flex items-center gap-3">
          <label className="inline-flex items-center gap-2 cursor-pointer bg-void-800 border border-slate-700 hover:border-slate-500 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-300 hover:text-earth-200 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            {photoDataUrl ? 'Replace Photo' : 'Upload Photo'}
            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </label>
          {uploading && (
            <span className="text-xs text-slate-500 animate-pulse">Compressing...</span>
          )}
        </div>

        {/* Drawing area */}
        <div
          ref={containerRef}
          className="relative w-full rounded-2xl overflow-hidden bg-void-800 border border-slate-700 select-none"
          style={{ cursor: photoDataUrl ? 'crosshair' : 'default' }}
        >
          {photoDataUrl ? (
            <>
              <img
                ref={imgRef}
                src={photoDataUrl}
                alt="Wall"
                className="w-full block"
                draggable={false}
              />
              <svg
                className="absolute inset-0 w-full h-full"
                viewBox={`0 0 ${containerSize.w} ${containerSize.h}`}
                preserveAspectRatio="none"
                onClick={handleSvgClick}
              >
                {points.length > 1 && (
                  <polyline
                    points={ptsStr}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.9"
                  />
                )}
                {points.map((p, i) => (
                  <circle
                    key={i}
                    cx={p.x * containerSize.w}
                    cy={p.y * containerSize.h}
                    r={i === 0 || i === points.length - 1 ? 7 : 5}
                    fill={i === 0 ? '#4ade80' : i === points.length - 1 ? '#ef4444' : '#fbbf24'}
                    stroke="rgba(0,0,0,0.5)"
                    strokeWidth="1.5"
                  />
                ))}
              </svg>
            </>
          ) : (
            <div className="h-72 flex flex-col items-center justify-center text-slate-600 gap-3">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" strokeWidth={1.25} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M13.5 12h.008v.008H13.5V12z" />
              </svg>
              <p className="text-sm text-slate-500">Upload a photo to begin drawing</p>
            </div>
          )}
        </div>

        {/* Point controls */}
        <div className="flex items-center gap-2 mt-3">
          <span className="text-xs text-slate-600 flex-1 font-medium">
            {points.length} point{points.length !== 1 ? 's' : ''} placed
          </span>
          <button
            onClick={handleUndo}
            disabled={points.length === 0}
            className="px-3 py-1.5 text-xs font-semibold border border-slate-700 rounded-lg text-slate-400 hover:text-earth-200 hover:border-slate-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Undo
          </button>
          <button
            onClick={handleClear}
            disabled={points.length === 0}
            className="px-3 py-1.5 text-xs font-semibold border border-slate-700 rounded-lg text-slate-400 hover:text-red-400 hover:border-red-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Clear
          </button>
        </div>

        {/* Save / Cancel */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={() => navigate(`/route/${id}`)}
            className="flex-1 border border-slate-700 text-slate-400 hover:text-earth-200 hover:border-slate-500 rounded-xl py-3 text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!photoDataUrl}
            className="flex-1 bg-moss-700 hover:bg-moss-600 text-white rounded-xl py-3 text-sm font-bold transition-colors shadow-lg shadow-moss-900/50 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Save Route
          </button>
        </div>
      </div>
    </div>
  )
}
