import { useLocalStorage } from './useLocalStorage'
import { seedAreas, seedRoutes } from '../data/seed'

export function useStore() {
  const [areas, setAreas] = useLocalStorage('topo_areas', seedAreas)
  const [routes, setRoutes] = useLocalStorage('topo_routes', seedRoutes)
  const [ticks, setTicks] = useLocalStorage('topo_ticks', [])

  function getArea(id) {
    return areas.find(a => a.id === id)
  }

  function getRoute(id) {
    return routes.find(r => r.id === id)
  }

  function getRoutesForArea(areaId) {
    return routes.filter(r => r.areaId === areaId)
  }

  function getTicksForRoute(routeId) {
    return ticks.filter(t => t.routeId === routeId)
  }

  function updateRoute(id, updates) {
    setRoutes(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r))
  }

  function addTick(tick) {
    const newTick = { ...tick, id: `tick-${Date.now()}-${Math.random().toString(36).slice(2)}` }
    setTicks(prev => [newTick, ...prev])
    return newTick
  }

  function deleteTick(tickId) {
    setTicks(prev => prev.filter(t => t.id !== tickId))
  }

  function getAllTicksWithRoute() {
    return ticks.map(tick => ({
      ...tick,
      route: routes.find(r => r.id === tick.routeId),
      area: areas.find(a => a.id === routes.find(r => r.id === tick.routeId)?.areaId),
    }))
  }

  return {
    areas, routes, ticks,
    getArea, getRoute, getRoutesForArea, getTicksForRoute,
    updateRoute, addTick, deleteTick, getAllTicksWithRoute,
  }
}
