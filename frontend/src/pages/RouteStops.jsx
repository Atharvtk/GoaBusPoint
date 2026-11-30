import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDownUp, MapPin, Search } from 'lucide-react';
import { stops } from '../data/stops';
import { usePageTitle } from '../utils/usePageTitle';
import RouteTrackerMap from '../components/RouteTrackerMap';

export default function RouteStops() {
  usePageTitle('Route stops');
  const [direction, setDirection] = useState('forward');
  const [filter, setFilter] = useState('');

  const ordered = useMemo(() => {
    const list = direction === 'forward' ? [...stops] : [...stops].reverse();
    const q = filter.trim().toLowerCase();
    return q
      ? list.filter(s => [s.name, ...s.aliases].some(v => v.toLowerCase().includes(q)))
      : list;
  }, [direction, filter]);

  return (
    <main className="page-width inner-page">
      <div className="page-heading">
        <span className="section-eyebrow">MAPUSA ↔ CASARVARNEM</span>
        <h1>Route stops</h1>
        <p>Track your journey live on the map or browse the complete route directory below.</p>
      </div>

      {/* Live Route Tracker Map */}
      <RouteTrackerMap />

      <div className="route-controls">
        <div className="direction-switch">
          <button className={direction === 'forward' ? 'selected' : ''} onClick={() => setDirection('forward')}>
            Mapusa → Casarvarnem
          </button>
          <button className={direction === 'reverse' ? 'selected' : ''} onClick={() => setDirection('reverse')}>
            Casarvarnem → Mapusa
          </button>
        </div>
        <label className="route-filter">
          <Search size={17} />
          <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Filter route stops" />
        </label>
      </div>

      <div className="route-list-card">
        <div className="route-list-head">
          <div>
            <span className="section-eyebrow">ROUTE DIRECTORY</span>
            <h2>{ordered.length} stops shown</h2>
          </div>
          <span className="count-pill">26 route entries</span>
        </div>
        {ordered.map((stop, index) => (
          <Link to={`/stops/${stop.id}`} className="route-list-row" key={stop.id}>
            <span className="route-index">{index + 1}</span>
            <span className="route-stop-copy">
              <b>{stop.name}</b>
              <small>{stop.aliases.length} searchable name candidates · original sequence stop {stop.id}</small>
            </span>
            <ArrowRight size={18} />
          </Link>
        ))}
        {!ordered.length && <p className="empty-filter">No route stops match that filter.</p>}
      </div>

      <p className="data-footnote">
        <ArrowDownUp size={15} />
        Reverse direction changes the display order of the same route list. It does not confirm service frequency or actual bus stopping practice.
      </p>
    </main>
  );
}