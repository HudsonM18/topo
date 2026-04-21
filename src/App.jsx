import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import AreaDetail from './pages/AreaDetail'
import RouteDetail from './pages/RouteDetail'
import DrawRoute from './pages/DrawRoute'
import TickList from './pages/TickList'
import Profile from './pages/Profile'

const MapView = lazy(() => import('./pages/MapView'))

function MapFallback() {
  return (
    <div className="flex items-center justify-center bg-void-900" style={{ height: 'calc(100dvh - 64px)' }}>
      <div className="text-center">
        <div className="w-12 h-12 rounded-xl bg-void-800 border border-void-700 flex items-center justify-center mx-auto mb-3">
          <svg className="w-6 h-6 text-chalk-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
          </svg>
        </div>
        <p className="text-slate-500 text-sm font-medium">Loading terrain</p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-[100dvh] bg-void-900">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/area/:id" element={<AreaDetail />} />
          <Route path="/route/:id" element={<RouteDetail />} />
          <Route path="/route/:id/draw" element={<DrawRoute />} />
          <Route path="/ticks" element={<TickList />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/map" element={
            <Suspense fallback={<MapFallback />}>
              <MapView />
            </Suspense>
          } />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
