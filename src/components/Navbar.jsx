import { Link, useLocation } from 'react-router-dom'

function IconMap() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z" />
    </svg>
  )
}

function IconCheck() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}

function IconGlobe() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
    </svg>
  )
}

function IconUser() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  )
}

export default function Navbar() {
  const { pathname } = useLocation()

  const navItem = (to, label, Icon) => {
    const active = pathname === to || (to !== '/' && pathname.startsWith(to))
    return (
      <Link
        to={to}
        className={`relative flex flex-col items-center gap-1 px-4 sm:px-5 py-2 transition-all duration-200 min-w-[44px] min-h-[44px] justify-center ${
          active ? 'text-chalk-300' : 'text-slate-400 hover:text-earth-200'
        }`}
      >
        <Icon />
        <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-widest">{label}</span>
        <span
          className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] rounded-full bg-chalk-400 transition-all duration-300 ease-out ${
            active ? 'w-6 opacity-100' : 'w-0 opacity-0'
          }`}
        />
      </Link>
    )
  }

  return (
    <nav className="bg-void-900/96 backdrop-blur-md border-b border-void-700/70 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 flex items-center h-16">
        <Link to="/" className="flex items-center gap-2.5 mr-auto group">
          <svg className="w-6 h-6 text-chalk-400 transition-transform duration-200 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l4-8 4 5 3-3 4 6" />
            <circle cx="19" cy="7" r="2" fill="currentColor" stroke="none" />
          </svg>
          <span className="font-bold text-xl tracking-tight text-earth-100">topo</span>
        </Link>

        <div className="flex items-center">
          {navItem('/', 'Areas', IconMap)}
          {navItem('/map', 'Map', IconGlobe)}
          {navItem('/ticks', 'Log', IconCheck)}
          {navItem('/profile', 'Profile', IconUser)}
        </div>
      </div>
    </nav>
  )
}
