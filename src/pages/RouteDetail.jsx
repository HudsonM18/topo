import { useState, useRef, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useStore } from '../hooks/useStore'
import GradeChip from '../components/GradeChip'
import AddTickModal from '../components/AddTickModal'

const sendTypeLabel = { onsight: 'Onsight', flash: 'Flash', redpoint: 'Redpoint', hangdog: 'Hangdog', attempt: 'Attempt' }
const sendTypeBadge = {
  onsight: 'bg-sky-950 text-sky-300 border-sky-800',
  flash: 'bg-yellow-950 text-yellow-300 border-yellow-800',
  redpoint: 'bg-red-950 text-red-300 border-red-800',
  hangdog: 'bg-orange-950 text-orange-300 border-orange-800',
  attempt: 'bg-slate-800 text-slate-400 border-slate-700',
}

function RouteOverlay({ photoDataUrl, overlayPoints }) {
  const containerRef = useRef(null)
  const [dims, setDims] = useState({ w: 1, h: 1 })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const obs = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect
      setDims({ w: width, h: height })
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const pts = overlayPoints.map(p => `${p.x * dims.w},${p.y * dims.h}`).join(' ')

  return (
    <div ref={containerRef} className="relative w-full rounded-2xl overflow-hidden bg-void-800 border border-slate-800">
      {photoDataUrl ? (
        <img src={photoDataUrl} alt="Route" className="w-full object-cover" />
      ) : (
        <div className="w-full h-64 flex flex-col items-center justify-center text-slate-600 gap-3">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth={1.25} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M13.5 12h.008v.008H13.5V12z" />
          </svg>
          <span className="text-sm text-slate-500">No photo yet</span>
        </div>
      )}
      {overlayPoints.length > 1 && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox={`0 0 ${dims.w} ${dims.h}`} preserveAspectRatio="none">
          <polyline points={pts} fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
          {overlayPoints.map((p, i) => (
            <circle key={i} cx={p.x * dims.w} cy={p.y * dims.h}
              r={i === 0 || i === overlayPoints.length - 1 ? 6 : 4}
              fill={i === 0 ? '#4ade80' : i === overlayPoints.length - 1 ? '#ef4444' : '#fbbf24'}
              stroke="rgba(0,0,0,0.5)" strokeWidth="1.5"
            />
          ))}
        </svg>
      )}
    </div>
  )
}

export default function RouteDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getRoute, getArea, getTicksForRoute, addTick, deleteTick } = useStore()
  const route = getRoute(id)
  const [showTickModal, setShowTickModal] = useState(false)

  if (!route) return <div className="max-w-5xl mx-auto px-4 py-8 text-slate-400">Route not found.</div>

  const area = getArea(route.areaId)
  const ticks = getTicksForRoute(id)
  const sent = ticks.some(t => ['onsight', 'flash', 'redpoint'].includes(t.sendType))

  return (
    <div className="min-h-screen bg-void-900">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-6">
          <Link to="/" className="hover:text-slate-400 transition-colors">Areas</Link>
          <span>›</span>
          <Link to={`/area/${route.areaId}`} className="hover:text-slate-400 transition-colors">{area?.name}</Link>
          <span>›</span>
          <span className="text-slate-400">{route.name}</span>
        </div>

        {/* Route header */}
        <div className="flex items-start justify-between gap-4 mb-2">
          <div>
            <h1 className="text-2xl font-bold text-earth-100 leading-tight">{route.name}</h1>
            <div className="flex items-center gap-2 mt-2.5 flex-wrap">
              <GradeChip grade={route.grade} />
              <span className="text-xs text-slate-500 uppercase tracking-widest font-semibold">{route.type}</span>
              {sent && (
                <span className="text-xs text-moss-400 font-semibold flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Sent
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => setShowTickModal(true)}
            className="flex-shrink-0 bg-moss-700 hover:bg-moss-600 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-colors shadow-lg shadow-moss-900/50"
          >
            + Log
          </button>
        </div>

        <p className="text-slate-400 text-sm leading-relaxed mb-6">{route.description}</p>

        {/* Photo + overlay */}
        <RouteOverlay photoDataUrl={route.photoDataUrl} overlayPoints={route.overlayPoints} />

        <button
          onClick={() => navigate(`/route/${id}/draw`)}
          className="w-full mt-3 border border-slate-700 text-slate-400 hover:text-earth-200 hover:border-slate-500 text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
        >
          {route.photoDataUrl ? 'Edit Route Line' : 'Upload Photo & Draw Route'}
        </button>

        {/* Tick list */}
        <div className="mt-8">
          <div className="flex items-center gap-2 mb-4">
            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em]">Ascents</p>
            {ticks.length > 0 && (
              <span className="text-xs text-slate-600 bg-slate-800 rounded-full px-2 py-0.5">{ticks.length}</span>
            )}
          </div>

          {ticks.length === 0 ? (
            <div className="bg-void-800 border border-slate-800 rounded-2xl p-8 text-center">
              <p className="text-slate-500 text-sm mb-2">No ascents logged yet.</p>
              <button onClick={() => setShowTickModal(true)} className="text-moss-400 text-sm hover:text-moss-300 transition-colors underline underline-offset-2">
                Log your first one
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {ticks.map(tick => (
                <div key={tick.id} className="bg-void-800 border border-slate-800 rounded-xl px-4 py-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wide ${sendTypeBadge[tick.sendType]}`}>
                        {sendTypeLabel[tick.sendType]}
                      </span>
                      <span className="text-xs text-slate-500">
                        {new Date(tick.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                      {tick.grade && tick.grade !== route.grade && <GradeChip grade={tick.grade} />}
                    </div>
                    <button onClick={() => deleteTick(tick.id)} className="text-slate-700 hover:text-red-500 transition-colors" title="Delete">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  {tick.notes && <p className="text-slate-400 text-sm mt-2 leading-relaxed">{tick.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showTickModal && (
        <AddTickModal route={route} onSave={addTick} onClose={() => setShowTickModal(false)} />
      )}
    </div>
  )
}
