import { Link } from 'react-router-dom'
import { useStore } from '../hooks/useStore'

const SEND_TYPES = ['onsight', 'flash', 'redpoint']

function hardestGrade(ticks, sendTypes) {
  const yds = ticks
    .filter(t => sendTypes.includes(t.sendType) && t.grade?.startsWith('5.'))
    .map(t => {
      const raw = t.grade.replace('5.', '')
      const num = parseFloat(raw)
      const letter = raw.replace(/[\d.]/g, '').toLowerCase()
      const offset = { a: 0, b: 0.25, c: 0.5, d: 0.75 }[letter] ?? 0
      return { grade: t.grade, sort: num + offset }
    })
    .sort((a, b) => b.sort - a.sort)
  return yds[0]?.grade ?? null
}

function gradeDistribution(ticks, routes) {
  const sends = ticks.filter(t => SEND_TYPES.includes(t.sendType))
  const bins = { '≤5.8': 0, '5.9-10': 0, '5.11': 0, '5.12': 0, '5.13+': 0 }
  sends.forEach(t => {
    const g = t.grade ?? routes.find(r => r.id === t.routeId)?.grade ?? ''
    const num = parseFloat(g.replace('5.', ''))
    if (isNaN(num)) return
    if (num <= 8) bins['≤5.8']++
    else if (num <= 10) bins['5.9-10']++
    else if (num <= 11) bins['5.11']++
    else if (num <= 12) bins['5.12']++
    else bins['5.13+']++
  })
  return bins
}

function topAreas(ticks, routes, areas) {
  const counts = {}
  ticks.filter(t => SEND_TYPES.includes(t.sendType)).forEach(t => {
    const route = routes.find(r => r.id === t.routeId)
    if (!route) return
    counts[route.areaId] = (counts[route.areaId] ?? 0) + 1
  })
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([areaId, count]) => ({ area: areas.find(a => a.id === areaId), count }))
    .filter(x => x.area)
}

function StatCard({ label, value, accent }) {
  return (
    <div className="bg-void-800 border border-void-700 rounded-2xl p-5">
      <div className={`text-3xl font-bold tracking-tight ${accent ?? 'text-earth-100'}`}>{value ?? '—'}</div>
      <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.18em] mt-2">{label}</div>
    </div>
  )
}

function SectionLabel({ children }) {
  return <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-[0.22em] mb-4">{children}</p>
}

const sendTypeConfig = {
  onsight:  { bar: 'bg-teal-500',   text: 'text-teal-300',   label: 'Onsights' },
  flash:    { bar: 'bg-amber-400',  text: 'text-amber-300',  label: 'Flashes' },
  redpoint: { bar: 'bg-rose-500',   text: 'text-rose-300',   label: 'Redpoints' },
  hangdog:  { bar: 'bg-orange-500', text: 'text-orange-300', label: 'Hangdogs' },
  attempt:  { bar: 'bg-slate-600',  text: 'text-slate-400',  label: 'Attempts' },
}

export default function Profile() {
  const { ticks, routes, areas } = useStore()

  const sends = ticks.filter(t => SEND_TYPES.includes(t.sendType))
  const uniqueRoutes = new Set(sends.map(t => t.routeId)).size
  const uniqueAreas = new Set(
    sends.map(t => routes.find(r => r.id === t.routeId)?.areaId).filter(Boolean)
  ).size

  const hardestOS = hardestGrade(ticks, ['onsight'])
  const hardestFL = hardestGrade(ticks, ['flash'])
  const hardestRP = hardestGrade(ticks, ['redpoint', 'flash', 'onsight'])

  const typeBreakdown = ['sport', 'trad', 'boulder'].map(type => {
    const count = sends.filter(t => routes.find(r => r.id === t.routeId)?.type === type).length
    return { type, count }
  })
  const maxType = Math.max(...typeBreakdown.map(b => b.count), 1)

  const gradeDist = gradeDistribution(ticks, routes)
  const maxGrade = Math.max(...Object.values(gradeDist), 1)

  const sendBreakdown = Object.entries(sendTypeConfig).map(([key, cfg]) => ({
    key, ...cfg,
    count: ticks.filter(t => t.sendType === key).length,
  })).filter(b => b.count > 0)
  const maxSend = Math.max(...sendBreakdown.map(b => b.count), 1)

  const topAreasList = topAreas(ticks, routes, areas)
  const recentTicks = ticks.slice(0, 5)

  const sendTypeBar = {
    onsight: 'bg-teal-500', flash: 'bg-amber-400', redpoint: 'bg-rose-500',
    hangdog: 'bg-orange-500', attempt: 'bg-slate-600',
  }

  return (
    <div className="min-h-[100dvh] bg-void-900">
      {/* Header */}
      <div className="bg-void-800 border-b border-void-700">
        <div className="max-w-2xl mx-auto px-4 pt-6 pb-8">
          <p className="text-chalk-600 text-xs font-semibold uppercase tracking-[0.28em] mb-4">Climber</p>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-void-700 border border-void-700 flex items-center justify-center flex-shrink-0">
              <svg className="w-7 h-7 text-chalk-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-earth-100 tracking-tight">My Profile</h1>
              <p className="text-slate-500 text-sm mt-0.5 font-medium">
                {sends.length} send{sends.length !== 1 ? 's' : ''} across {uniqueAreas} area{uniqueAreas !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-8">

        {/* Overview stats */}
        <div>
          <SectionLabel>Overview</SectionLabel>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Total Ascents" value={ticks.length} />
            <StatCard label="Routes Sent" value={uniqueRoutes} accent="text-chalk-300" />
            <StatCard label="Areas Visited" value={uniqueAreas} />
            <StatCard label="Total Sends" value={sends.length} accent="text-chalk-300" />
          </div>
        </div>

        {/* Hardest grades */}
        <div>
          <SectionLabel>Hardest Grades</SectionLabel>
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="Onsight" value={hardestOS} accent="text-teal-300" />
            <StatCard label="Flash" value={hardestFL} accent="text-amber-300" />
            <StatCard label="Redpoint" value={hardestRP} accent="text-rose-300" />
          </div>
        </div>

        {/* Send type breakdown */}
        {sendBreakdown.length > 0 && (
          <div>
            <SectionLabel>Ascent Breakdown</SectionLabel>
            <div className="bg-void-800 border border-void-700 rounded-2xl p-5 space-y-4">
              {sendBreakdown.map(({ key, label, bar, text, count }) => (
                <div key={key}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-xs font-semibold ${text}`}>{label}</span>
                    <span className="text-xs text-slate-500 font-mono">{count}</span>
                  </div>
                  <div className="h-1.5 bg-void-900 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${bar} transition-all duration-700 ease-out`}
                      style={{ width: `${(count / maxSend) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Grade distribution */}
        {sends.length > 0 && (
          <div>
            <SectionLabel>Grade Distribution</SectionLabel>
            <div className="bg-void-800 border border-void-700 rounded-2xl p-5">
              <div className="flex items-end gap-2" style={{ height: '120px' }}>
                {Object.entries(gradeDist).map(([range, count]) => (
                  <div key={range} className="flex-1 flex flex-col items-center gap-1.5">
                    <span className="text-[10px] text-slate-600 font-mono">{count > 0 ? count : ''}</span>
                    <div className="w-full flex flex-col justify-end" style={{ height: '80px' }}>
                      <div
                        className="w-full bg-chalk-700 rounded-t-sm transition-all duration-700 ease-out"
                        style={{ height: `${Math.max((count / maxGrade) * 80, count > 0 ? 4 : 0)}px` }}
                      />
                    </div>
                    <span className="text-[9px] text-slate-600 text-center leading-tight">{range}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Route type breakdown */}
        {sends.length > 0 && (
          <div>
            <SectionLabel>By Style</SectionLabel>
            <div className="bg-void-800 border border-void-700 rounded-2xl p-5 space-y-4">
              {typeBreakdown.map(({ type, count }) => (
                <div key={type}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-earth-300 capitalize">{type}</span>
                    <span className="text-xs text-slate-500 font-mono">{count}</span>
                  </div>
                  <div className="h-1.5 bg-void-900 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-earth-600 transition-all duration-700 ease-out"
                      style={{ width: `${(count / maxType) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top areas */}
        {topAreasList.length > 0 && (
          <div>
            <SectionLabel>Top Areas</SectionLabel>
            <div className="border border-void-700 rounded-2xl overflow-hidden">
              <div className="divide-y divide-void-700">
                {topAreasList.map(({ area, count }, i) => (
                  <Link
                    key={area.id}
                    to={`/area/${area.id}`}
                    className="flex items-center gap-4 px-4 py-4 hover:bg-void-800/60 transition-colors group"
                  >
                    <span className="text-sm font-bold text-void-700 w-5 text-center font-mono">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-earth-200 group-hover:text-chalk-300 transition-colors text-sm">{area.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{area.location}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-sm font-bold text-chalk-400">{count}</div>
                      <div className="text-[10px] text-slate-600 font-semibold uppercase tracking-wide">sends</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Recent activity */}
        {recentTicks.length > 0 && (
          <div>
            <SectionLabel>Recent Activity</SectionLabel>
            <div className="border border-void-700 rounded-2xl overflow-hidden">
              <div className="divide-y divide-void-700">
                {recentTicks.map(tick => {
                  const route = routes.find(r => r.id === tick.routeId)
                  const area = areas.find(a => a.id === route?.areaId)
                  return (
                    <Link
                      key={tick.id}
                      to={`/route/${tick.routeId}`}
                      className="flex items-stretch hover:bg-void-800/50 transition-colors group"
                    >
                      <div className={`w-[3px] flex-shrink-0 ${sendTypeBar[tick.sendType] ?? 'bg-slate-600'}`} />
                      <div className="flex-1 flex items-center gap-3 px-4 py-3.5 min-w-0">
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-earth-200 group-hover:text-chalk-300 transition-colors truncate">{tick.routeName}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{area?.name ?? '—'}</div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-xs font-bold text-slate-400 font-mono">{tick.grade}</div>
                          <div className="text-[10px] text-slate-600 mt-0.5">
                            {new Date(tick.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </div>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {ticks.length === 0 && (
          <div className="bg-void-800 border border-void-700 rounded-2xl p-12 text-center">
            <div className="w-12 h-12 rounded-xl bg-void-700 border border-void-700 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-chalk-500" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l4-8 4 5 3-3 4 6" />
              </svg>
            </div>
            <p className="text-earth-200 text-sm font-semibold mb-1">No ascents yet</p>
            <p className="text-slate-500 text-xs mb-5">Start logging climbs to see your stats here.</p>
            <Link to="/" className="text-chalk-400 hover:text-chalk-300 text-sm font-semibold transition-colors">
              Browse areas
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
