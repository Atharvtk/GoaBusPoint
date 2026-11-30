import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDownUp, MapPin, Search } from 'lucide-react';
import { stops } from '../data/stops';
import { usePageTitle } from '../utils/usePageTitle';
import { getRouteStops } from '../services/api';
import RouteTrackerMap from '../components/RouteTrackerMap';

export default function RouteStops() {
  usePageTitle('Route stops');
  const [direction, setDirection] = useState('forward');
  const [filter, setFilter] = useState('');
  const [apiStops, setApiStops] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch stops from API on mount and direction change
  useEffect(() => {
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
  }, [direction]);

  // Use API data if available, otherwise fall back to local
  const activeStops = apiStops || stops;

  const ordered = useMemo(() => {
    const list = direction === 'forward' ? [...activeStops] : [...activeStops].reverse();
    const q = filter.trim().toLowerCase();
    return q
      ? list.filter(s => [s.name, ...(s.aliases || [])].some(v => v.toLowerCase().includes(q)))
      : list;
  }, [direction, filter, activeStops]);

  return (
    <main className="page-width inner-page">
      <div className="page-heading">
        <span className="section-eyebrow">MAPUSA ↔ CASARVARNEM</span>
        <h1>Route stops</h1>
        <p>
          {loading
            ? 'Loading route data...'
            : `Showing ${activeStops.length} stops in route sequence`
          }
        </p>
      </div>

      {/* Live Route Tracker Map */}
      <RouteTrackerMap />

      <div className="route-controls">
        <div className="direction-switch">
          <button
            className={direction === 'forward' ? 'selected' : ''}
            onClick={() => setDirection('forward')}
            disabled={loading}
          >
            Mapusa → Casarvarnem
          </button>
          <button
            className={direction === 'reverse' ? 'selected' : ''}
            onClick={() => setDirection('reverse')}
            disabled={loading}
          >
            Casarvarnem → Mapusa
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

      <div className="route-list-card">
        <div className="route-list-head">
          <div>
            <span className="section-eyebrow">ROUTE DIRECTORY</span>
            <h2>{ordered.length} stops shown</h2>
          </div>
          {loading && <span className="count-pill">Loading...</span>}
          {!loading && !apiStops && <span className="count-pill">Local mode</span>}
          {!loading && apiStops && <span className="count-pill">{apiStops.length} route entries</span>}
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