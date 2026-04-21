import { Link } from 'react-router-dom'
import { useStore } from '../hooks/useStore'
import GradeChip from '../components/GradeChip'

const sendTypeLabel = { onsight: 'Onsight', flash: 'Flash', redpoint: 'Redpoint', hangdog: 'Hangdog', attempt: 'Attempt' }

const sendTypeBadge = {
  onsight:  'bg-teal-950 text-teal-300 border-teal-800',
  flash:    'bg-amber-950 text-amber-300 border-amber-800',
  redpoint: 'bg-rose-950 text-rose-300 border-rose-900',
  hangdog:  'bg-orange-950 text-orange-300 border-orange-900',
  attempt:  'bg-slate-800 text-slate-400 border-slate-700',
}

const sendTypeBar = {
  onsight:  'bg-teal-500',
  flash:    'bg-amber-500',
  redpoint: 'bg-rose-500',
  hangdog:  'bg-orange-500',
  attempt:  'bg-slate-600',
}

export default function TickList() {
  const { getAllTicksWithRoute, deleteTick } = useStore()
  const allTicks = getAllTicksWithRoute()
  const sends = allTicks.filter(t => ['onsight', 'flash', 'redpoint'].includes(t.sendType))

  return (
    <div className="min-h-[100dvh] bg-void-900">
      {/* Header */}
      <div className="bg-void-800 border-b border-void-700">
        <div className="max-w-2xl mx-auto px-4 pt-6 pb-8">
          <p className="text-chalk-600 text-xs font-semibold uppercase tracking-[0.28em] mb-3">Personal log</p>
          <h1
            className="font-bold text-earth-100 tracking-tight"
            style={{ fontSize: 'clamp(1.75rem, 5vw, 2.5rem)' }}
          >
            Tick List
          </h1>
          <p className="text-slate-500 text-sm mt-1.5 font-medium">
            {allTicks.length} ascent{allTicks.length !== 1 ? 's' : ''} · {sends.length} send{sends.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Stats strip */}
        {allTicks.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-8">
            {[
              { label: 'Onsights', types: ['onsight'], accent: 'text-teal-300' },
              { label: 'Flashes',  types: ['flash'],   accent: 'text-amber-300' },
              { label: 'Redpoints', types: ['redpoint'], accent: 'text-rose-300' },
            ].map(({ label, types, accent }) => (
              <div key={label} className="bg-void-800 border border-void-700 rounded-xl p-4 text-center">
                <div className={`text-2xl font-bold tracking-tight ${accent}`}>
                  {allTicks.filter(t => types.includes(t.sendType)).length}
                </div>
                <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.18em] mt-1.5">{label}</div>
              </div>
            ))}
          </div>
        )}

        {allTicks.length === 0 ? (
          <div className="bg-void-800 border border-void-700 rounded-2xl p-12 text-center">
            <div className="w-12 h-12 rounded-xl bg-void-700 border border-void-700 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-chalk-500" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-earth-200 text-sm font-semibold mb-1">No ascents logged</p>
            <p className="text-slate-500 text-xs mb-5 leading-relaxed">Start ticking routes to build your personal log.</p>
            <Link to="/" className="text-chalk-400 hover:text-chalk-300 text-sm font-semibold transition-colors">
              Browse areas
            </Link>
          </div>
        ) : (
          <div>
            <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-[0.22em] mb-4">All Ascents</p>
            <div className="border border-void-700 rounded-2xl overflow-hidden">
              <div className="divide-y divide-void-700">
                {allTicks.map(tick => (
                  <div key={tick.id} className="flex items-stretch hover:bg-void-800/50 transition-colors group">
                    {/* Left: send-type color bar */}
                    <div className={`w-[3px] flex-shrink-0 ${sendTypeBar[tick.sendType] ?? 'bg-slate-600'}`} />

                    <div className="flex-1 min-w-0 px-4 py-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border uppercase tracking-wide ${sendTypeBadge[tick.sendType]}`}>
                              {sendTypeLabel[tick.sendType]}
                            </span>
                            {tick.grade && <GradeChip grade={tick.grade} />}
                            <span className="text-[11px] text-slate-600 font-medium">
                              {new Date(tick.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                            </span>
                          </div>

                          <div>
                            {tick.route ? (
                              <Link to={`/route/${tick.routeId}`} className="font-semibold text-earth-200 hover:text-chalk-300 transition-colors text-sm">
                                {tick.routeName}
                              </Link>
                            ) : (
                              <span className="font-semibold text-earth-200 text-sm">{tick.routeName}</span>
                            )}
                            {tick.area && (
                              <span className="text-slate-600 text-xs ml-1.5 font-medium">{tick.area.name}</span>
                            )}
                          </div>

                          {tick.notes && (
                            <p className="text-slate-500 text-xs mt-1.5 leading-relaxed">{tick.notes}</p>
                          )}
                        </div>

                        <button
                          onClick={() => deleteTick(tick.id)}
                          className="text-slate-700 hover:text-rose-500 transition-colors flex-shrink-0 mt-0.5 w-6 h-6 flex items-center justify-center"
                          title="Delete"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
