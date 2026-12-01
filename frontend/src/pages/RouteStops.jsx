import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDownUp, MapPin, Search, Map, Bus, Navigation } from 'lucide-react';
import { stops } from '../data/stops';
import { bambolimRoutes, allBambolimStops } from '../data/bambolimRoutes';
import { usePageTitle } from '../utils/usePageTitle';
import { getRouteStops } from '../services/api';
import RouteTrackerMap from '../components/RouteTrackerMap';

const ROUTE_OPTIONS = [
  {
    key: 'mapusa_casarvarnem',
    label: 'Mapusa ↔ Casarvarnem',
    shortLabel: 'Mapusa ↔ Casarvarnem',
    icon: Map,
    color: '#087f62',
    stops: stops,
    isMapusa: true
  },
  {
    key: 'indigo',
    label: 'Panaji ↔ Bambolim (GMC / Cujira - Indigo I1/I2)',
    shortLabel: 'Indigo I1/I2',
    icon: Bus,
    color: '#6b2d8c',
    stops: [...bambolimRoutes.I1.stops, ...bambolimRoutes.I2.stops],
    routes: { forward: bambolimRoutes.I1, reverse: bambolimRoutes.I2 },
    isMapusa: false
  },
  {
    key: 'yellow',
    label: 'Panaji ↔ Old Bambolim / Dona Paula (Yellow Y1/Y2)',
    shortLabel: 'Yellow Y1/Y2',
    icon: Navigation,
    color: '#e8a000',
    stops: [...bambolimRoutes.Y1.stops, ...bambolimRoutes.Y2.stops],
    routes: { forward: bambolimRoutes.Y1, reverse: bambolimRoutes.Y2 },
    isMapusa: false
  }
];

export default function RouteStops() {
  usePageTitle('Route stops');
  const [selectedRoute, setSelectedRoute] = useState('mapusa_casarvarnem');
  const [direction, setDirection] = useState('forward');
  const [filter, setFilter] = useState('');
  const [apiStops, setApiStops] = useState(null);
  const [loading, setLoading] = useState(true);

  const routeConfig = ROUTE_OPTIONS.find(r => r.key === selectedRoute) || ROUTE_OPTIONS[0];
  const isMapusaRoute = routeConfig.isMapusa;

  // Fetch stops from API for Mapusa route only
  useEffect(() => {
    if (!isMapusaRoute) {
      setApiStops(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const dir = direction === 'forward' ? 'mapusa_to_casarvarnem' : 'casarvarnem_to_mapusa';

    getRouteStops(dir)
      .then(data => {
        setApiStops(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load stops from API:', err);
        setLoading(false);
      });
  }, [direction, isMapusaRoute]);

  // Determine active stops and route data
  const activeStops = isMapusaRoute ? (apiStops || stops) : routeConfig.stops;
  const routeData = routeConfig.routes ? (direction === 'forward' ? routeConfig.routes.forward : routeConfig.routes.reverse) : null;

  const ordered = useMemo(() => {
    const list = direction === 'forward' ? [...activeStops] : [...activeStops].reverse();
    const q = filter.trim().toLowerCase();
    return q
      ? list.filter(s => [s.name, ...(s.aliases || [])].some(v => v.toLowerCase().includes(q)))
      : list;
  }, [direction, filter, activeStops]);

  const handleRouteChange = (key) => {
    setSelectedRoute(key);
    setDirection('forward');
    setFilter('');
  };

  return (
    <main className="page-width inner-page">
      {/* Route Selector */}
      <div className="route-selector">
        <div className="route-selector-label">SELECT ROUTE</div>
        <div className="route-selector-tabs">
          {ROUTE_OPTIONS.map(opt => (
            <button
              key={opt.key}
              className={`route-tab ${selectedRoute === opt.key ? 'active' : ''}`}
              onClick={() => handleRouteChange(opt.key)}
              style={{ borderColor: opt.color, color: selectedRoute === opt.key ? opt.color : '#536f65' }}
              disabled={loading}
            >
              <opt.icon size={16} style={{ marginRight: 6 }} />
              {opt.shortLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="page-heading">
        <span className="section-eyebrow" style={{ color: routeConfig.color }}>
          {routeConfig.label}
        </span>
        <h1>Route stops</h1>
        <p>
          {loading
            ? 'Loading route data...'
            : `Showing ${activeStops.length} stops in route sequence`
          }
        </p>
      </div>

      {/* Live Route Tracker Map - passes route-specific data */}
      <RouteTrackerMap routeData={routeData} stops={activeStops} routeColor={routeConfig.color} />

      <div className="route-controls">
        <div className="direction-switch">
          <button
            className={direction === 'forward' ? 'selected' : ''}
            onClick={() => setDirection('forward')}
            disabled={loading}
          >
            {direction === 'forward' ? routeConfig.routes?.forward?.origin || 'Forward' : routeConfig.routes?.reverse?.origin || 'Forward'}
          </button>
          <button
            className={direction === 'reverse' ? 'selected' : ''}
            onClick={() => setDirection('reverse')}
            disabled={loading}
          >
            {direction === 'reverse' ? routeConfig.routes?.reverse?.origin || 'Reverse' : routeConfig.routes?.forward?.origin || 'Reverse'}
          </button>
        </div>
        <label className="route-filter">
          <Search size={17} />
          <input
            value={filter}
            onChange={e => setFilter(e.target.value)}
            placeholder="Filter route stops"
            disabled={loading}
          />
        </label>
      </div>

      {/* Timings Display for Bambolim routes */}
      {routeData && routeData.timings && routeData.timings.length > 0 && (
        <div className="timings-card">
          <div className="timings-header">
            <span className="section-eyebrow">DEPARTURE TIMINGS</span>
            <h3>{routeData.name} - {routeData.timings.length} departures</h3>
          </div>
          <div className="timings-grid">
            {routeData.timings.map((t, i) => (
              <div key={i} className="timing-item">
                <span className="timing-start">{t.start_time.slice(0,5)}</span>
                <span className="timing-separator">→</span>
                <span className="timing-end">{t.end_time.slice(0,5)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="route-list-card">
        <div className="route-list-head">
          <div>
            <span className="section-eyebrow">ROUTE DIRECTORY</span>
            <h2>{ordered.length} stops shown</h2>
          </div>
          {loading && <span className="count-pill">Loading...</span>}
          {!loading && !apiStops && isMapusaRoute && <span className="count-pill">Local mode</span>}
          {!loading && apiStops && isMapusaRoute && <span className="count-pill">{apiStops.length} route entries</span>}
          {!loading && !isMapusaRoute && <span className="count-pill" style={{ background: routeConfig.color + '20', color: routeConfig.color }}>{activeStops.length} stops</span>}
        </div>

        {loading && (
          <div className="loading-stops">
            <div className="loading-row" style={{ animationDelay: '0ms' }}></div>
            <div className="loading-row" style={{ animationDelay: '100ms' }}></div>
            <div className="loading-row" style={{ animationDelay: '200ms' }}></div>
            <div className="loading-row" style={{ animationDelay: '300ms' }}></div>
            <div className="loading-row" style={{ animationDelay: '400ms' }}></div>
          </div>
        )}

        {!loading && ordered.map((stop, index) => (
          <Link to={`/stops/${stop.id}`} className="route-list-row" key={stop.id}>
            <span className="route-index">{index + 1}</span>
            <span className="route-stop-copy">
              <b>{stop.name}</b>
              <small>
                {stop.aliases?.length ? `${stop.aliases.length} searchable` : 'no alias'}
                {stop.coordinate_status === 'field_verified' && ' · verified'}
              </small>
            </span>
            <ArrowRight size={18} />
          </Link>
        ))}

        {!loading && !ordered.length && <p className="empty-filter">No route stops match that filter.</p>}
      </div>

      <p className="data-footnote">
        <ArrowDownUp size={15} />
        Reverse direction changes the display order of the same route list. It does not confirm service frequency or actual bus stopping practice.
      </p>
    </main>
  );
}