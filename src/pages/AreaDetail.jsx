import { Link, useParams } from 'react-router-dom'
import { useStore } from '../hooks/useStore'
import GradeChip from '../components/GradeChip'

const typeLabel = { sport: 'Sport', trad: 'Trad', boulder: 'Boulder' }
const typeColor = {
  sport:   'text-sky-400 bg-sky-950 border-sky-800',
  trad:    'text-earth-300 bg-earth-950 border-earth-800',
  boulder: 'text-amber-300 bg-amber-950 border-amber-800',
}

function gradeBarColor(grade) {
  const num = parseFloat(grade?.replace('5.', '') ?? 'NaN')
  if (isNaN(num)) return 'bg-slate-600'
  if (num <= 9)  return 'bg-moss-500'
  if (num <= 11) return 'bg-earth-500'
  if (num <= 12) return 'bg-chalk-500'
  return 'bg-chalk-300'
}

export default function AreaDetail() {
  const { id } = useParams()
  const { getArea, getRoutesForArea, getTicksForRoute } = useStore()
  const area = getArea(id)
  const routes = getRoutesForArea(id)

  if (!area) return (
    <div className="max-w-5xl mx-auto px-4 py-8 text-slate-400">Area not found.</div>
  )

  const sentCount = routes.filter(r =>
    getTicksForRoute(r.id).some(t => ['onsight', 'flash', 'redpoint'].includes(t.sendType))
  ).length

  return (
    <div className="min-h-[100dvh] bg-void-900">
      {/* Area header */}
      <div className="bg-void-800 border-b border-void-700">
        <div className="max-w-5xl mx-auto px-4 pt-6 pb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-chalk-300 transition-colors mb-6 uppercase tracking-wider font-semibold"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            All Areas
          </Link>

          <div className="flex items-start justify-between gap-6">
            <div className="flex-1 min-w-0">
              <h1
                className="font-bold text-earth-100 tracking-tight leading-tight"
                style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)' }}
              >
                {area.name}
              </h1>
              <p className="text-slate-400 text-sm mt-1.5 flex items-center gap-1.5 font-medium">
                <svg className="w-3.5 h-3.5 flex-shrink-0 text-chalk-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                {area.location}
              </p>
              <p className="text-slate-400 text-sm mt-3 max-w-2xl leading-relaxed">{area.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-4">
                {area.tags.map(tag => (
                  <span key={tag} className="bg-void-700 text-slate-400 text-[10px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wide border border-void-700">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="hidden sm:flex flex-col gap-1 text-right flex-shrink-0 pt-1">
              <div className="text-3xl font-bold text-earth-100 tracking-tight">{routes.length}</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-semibold">Routes</div>
              {sentCount > 0 && (
                <div className="text-sm font-semibold text-chalk-400 mt-2">{sentCount} sent</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Route list */}
      <div className="max-w-5xl mx-auto px-4 py-6">
        <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-[0.22em] mb-4">
          {routes.length} Route{routes.length !== 1 ? 's' : ''}
        </p>

        <div className="border border-void-700 rounded-2xl overflow-hidden">
          <div className="divide-y divide-void-700">
            {routes.map(route => {
              const ticks = getTicksForRoute(route.id)
              const sent = ticks.some(t => ['onsight', 'flash', 'redpoint'].includes(t.sendType))

              return (
                <Link
                  key={route.id}
                  to={`/route/${route.id}`}
                  className="flex items-center gap-4 px-4 py-4 hover:bg-void-800/60 transition-colors group"
                >
                  <div className={`w-[3px] h-9 rounded-full flex-shrink-0 transition-opacity ${gradeBarColor(route.grade)} ${sent ? 'opacity-100' : 'opacity-30'}`} />

                  <div className="flex-1 min-w-0">
                    <span className="font-semibold text-earth-100 group-hover:text-chalk-200 transition-colors text-sm leading-tight block">{route.name}</span>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1 leading-relaxed">{route.description}</p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${typeColor[route.type]}`}>
                      {typeLabel[route.type]}
                    </span>
                    <GradeChip grade={route.grade} />
                    {sent && (
                      <div className="w-1.5 h-1.5 rounded-full bg-moss-400 flex-shrink-0" title="Sent" />
                    )}
                    <svg className="w-4 h-4 text-slate-700 group-hover:text-chalk-600 transition-colors" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
