import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowUpRight, MapPin } from 'lucide-react';
import { searchStopsApi } from '../services/api';
import { stops } from '../data/stops';
import { searchBambolimStops, allBambolimStops } from '../data/bambolimRoutes';

export default function StopSearch({ initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Debounce API calls
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        // Search both Mapusa route (via API) and Bambolim routes (local)
        const [apiResults, bambolimResults] = await Promise.all([
          searchStopsApi(query),
          Promise.resolve(searchBambolimStops(query))
        ]);

        // Combine and deduplicate by ID
        const combined = [...apiResults];
        for (const bStop of bambolimResults) {
          if (!combined.some(s => s.id === bStop.id)) {
            combined.push(bStop);
          }
        }
        setResults(combined);
      } catch (e) {
        console.error('Search failed:', e);
        // Fallback to local search
        const localResults = stops
          .filter(s => [s.name, ...(s.aliases || [])].some(v => v.toLowerCase().includes(query.toLowerCase())))
          .concat(searchBambolimStops(query));
        setResults(localResults);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleClear = () => {
    setQuery('');
    setResults([]);
  };

  const handleResultClick = (stopId) => {
    navigate(`/stops/${stopId}`);
    setQuery('');
  };

  return (
    <div className="search-wrap">
      <label className="search-label" htmlFor="local-search">SEARCH A LOCAL NAME, LANDMARK OR JUNCTION</label>
      <div className="search-input-wrap">
        <Search size={21} />
        <input
          id="local-search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="e.g. Mopa, Purva, Colvale junction, Bambolim, GMC, Miramar"
          autoComplete="off"
        />
        <button
          className="clear-search"
          onClick={handleClear}
          aria-label="Clear search"
        >
          {query ? <X size={19} /> : null}
        </button>
      </div>

      {query.trim() && (
        <div className="search-results" role="listbox">
          <div className="results-heading">
            {loading
              ? 'Searching...'
              : `${results.length} matching ${results.length === 1 ? 'stop' : 'stops'}`
            }
          </div>

          {results.length > 0 ? (
            results.map(stop => (
              <button
                key={stop.id}
                className="result-row"
                onClick={() => handleResultClick(stop.id)}
                role="option"
              >
                <span className="result-pin"><MapPin size={18} /></span>
                <span className="result-copy">
                  <strong>{stop.name}</strong>
                  <small>
                    {stop.id <= 26 ? 'Stop ' + stop.id + ' of 26 (Mapusa)' : 'Stop ' + stop.id + ' (Bambolim)'}
                    {stop.coordinate_status === 'field_verified' && ' · verified'}
                  </small>
                </span>
                <ArrowUpRight size={18} />
              </button>
            ))
          ) : (
            <p className="no-results">No matching stops found. Try another spelling.</p>
          )}
        </div>
      )}
    </div>
  );
}