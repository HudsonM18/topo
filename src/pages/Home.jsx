import { Link } from 'react-router-dom'
import { useStore } from '../hooks/useStore'

const areaVisual = [
  {
    bg: 'linear-gradient(160deg, #5c1a0a 0%, #8b3a1a 30%, #c46a2a 60%, #e8994a 85%, #f5c878 100%)',
    pattern: 'radial-gradient(ellipse at 70% 40%, rgba(200,100,30,0.4) 0%, transparent 60%), radial-gradient(ellipse at 20% 80%, rgba(80,20,5,0.6) 0%, transparent 50%)',
  },
  {
    bg: 'linear-gradient(150deg, #1a2535 0%, #2d4a6b 35%, #4a7a9b 65%, #8aabb5 100%)',
    pattern: 'radial-gradient(ellipse at 30% 30%, rgba(100,150,180,0.3) 0%, transparent 60%), radial-gradient(ellipse at 80% 70%, rgba(20,40,60,0.5) 0%, transparent 50%)',
  },
  {
    bg: 'linear-gradient(155deg, #1a1f1a 0%, #2e3830 30%, #4a5a48 60%, #7a8e78 85%, #a0b09e 100%)',
    pattern: 'radial-gradient(ellipse at 60% 20%, rgba(160,180,160,0.2) 0%, transparent 55%), radial-gradient(ellipse at 10% 90%, rgba(20,30,20,0.7) 0%, transparent 45%)',
  },
  {
    bg: 'linear-gradient(145deg, #0a1a0d 0%, #142b18 30%, #1e4228 60%, #2d6040 80%, #4a8a5a 100%)',
    pattern: 'radial-gradient(ellipse at 50% 60%, rgba(60,120,70,0.3) 0%, transparent 55%), radial-gradient(ellipse at 85% 15%, rgba(10,30,15,0.6) 0%, transparent 50%)',
  },
]

function AreaCard({ area, visual, routes, featured, wide }) {
  return (
    <Link
      to={`/area/${area.id}`}
      className={`group block rounded-2xl overflow-hidden relative ${
        featured
          ? 'min-h-[220px] sm:min-h-[290px] sm:col-span-2 sm:row-span-2'
          : wide
          ? 'min-h-[220px] sm:min-h-[108px] sm:col-span-3'
          : 'min-h-[220px] sm:min-h-[140px]'
      }`}
    >
      <div
        className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        style={{ background: visual.bg }}
      />
      <div className="absolute inset-0" style={{ background: visual.pattern }} />
      <div className={`absolute inset-0 bg-gradient-to-t ${featured ? 'from-black/85 via-black/30 to-black/10' : 'from-black/80 via-black/25 to-transparent'}`} />
      <div className="absolute inset-0 bg-white/0 group-hover:bg-white/[0.04] transition-colors duration-300" />

      <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5">
        <div className="flex items-start justify-between">
          <div className="flex flex-wrap gap-1.5">
            {area.tags.slice(0, wide ? 4 : 2).map(tag => (
              <span key={tag} className="bg-black/35 backdrop-blur-sm text-white/65 text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide border border-white/10">
                {tag}
              </span>
            ))}
          </div>
          <span className="bg-black/40 backdrop-blur-sm text-white/70 text-xs font-semibold px-2.5 py-1 rounded-full border border-white/10 flex-shrink-0 ml-2">
            {routes.length}
          </span>
        </div>

        {!wide && (
          <div>
            <h2 className={`font-bold text-white leading-tight ${featured ? 'text-2xl sm:text-3xl' : 'text-lg'}`}>{area.name}</h2>
            <p className="text-white/55 text-xs mt-1 flex items-center gap-1 font-medium">
              <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
              {area.location}
            </p>
            {featured && area.description && (
              <p className="text-white/40 text-sm mt-2 leading-relaxed max-w-[36ch] line-clamp-2">{area.description}</p>
            )}
          </div>
        )}

        {wide && (
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-bold text-white text-lg leading-tight">{area.name}</h2>
              <p className="text-white/55 text-xs mt-0.5 flex items-center gap-1 font-medium">
                <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                {area.location}
              </p>
            </div>
          </div>
        )}
      </div>
    </Link>
  )
}

export default function Home() {
  const { areas, getRoutesForArea, ticks } = useStore()
  const totalRoutes = areas.reduce((sum, a) => sum + getRoutesForArea(a.id).length, 0)

  return (
    <div className="min-h-[100dvh] bg-void-900">
      {/* ── Hero ── */}
      <div className="relative overflow-hidden hero-noise" style={{
        background: 'linear-gradient(140deg, #0A0806 0%, #120F0B 35%, #1A1610 65%, #201C14 100%)',
      }}>
        <svg className="absolute bottom-0 left-0 right-0 w-full opacity-[0.07] text-earth-400" viewBox="0 0 1200 240" preserveAspectRatio="none" fill="currentColor">
          <path d="M0 240 L0 140 L70 100 L140 125 L220 60 L320 105 L400 30 L510 85 L600 10 L695 70 L775 40 L870 95 L950 50 L1050 100 L1130 62 L1200 92 L1200 240 Z" />
        </svg>

        <div className="relative max-w-5xl mx-auto px-4 pt-14 pb-16 sm:pt-20 sm:pb-20">
          <div className="flex flex-col sm:flex-row sm:items-end gap-10 sm:gap-16">
            <div className="flex-1">
              <p className="text-chalk-600 text-xs font-semibold uppercase tracking-[0.3em] mb-5">Rock climbing journal</p>
              <h1
                className="font-bold text-earth-50 leading-[1.0] tracking-tight"
                style={{ fontSize: 'clamp(2.5rem, 6vw, 4.25rem)' }}
              >
                Know the<br />
                <span className="text-chalk-300">rock.</span>
              </h1>
              <p className="text-slate-400 mt-5 leading-relaxed max-w-[40ch]" style={{ fontSize: 'clamp(0.875rem, 2vw, 1rem)' }}>
                Trace every line. Log every send. Build your personal archive of the walls you love.
              </p>
            </div>

            <div className="flex sm:flex-col gap-8 sm:gap-4 sm:text-right pb-1">
              {[
                { val: areas.length, label: 'Areas' },
                { val: totalRoutes, label: 'Routes' },
                { val: ticks.length, label: 'Logged' },
              ].map(({ val, label }) => (
                <div key={label}>
                  <div className="text-3xl font-bold text-earth-100 tracking-tight">{val}</div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-[0.22em] mt-0.5 font-semibold">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Area Cards — Bento Grid ── */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-[0.22em] mb-4">Climbing Areas</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {areas.map((area, i) => {
            const visual = areaVisual[i % areaVisual.length]
            const routes = getRoutesForArea(area.id)
            const isFeatured = i === 0
            const isWide = i === 3 && areas.length === 4

            return (
              <AreaCard
                key={area.id}
                area={area}
                visual={visual}
                routes={routes}
                featured={isFeatured}
                wide={isWide}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
