import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowUpRight, MapPin } from 'lucide-react';
import { searchStops } from '../data/stops';
export default function StopSearch({initialQuery=''}) {
  const [query,setQuery]=useState(initialQuery);
  const navigate=useNavigate();
  const results=useMemo(()=>searchStops(query),[query]);
  return <div className="search-wrap">
    <label className="search-label" htmlFor="local-search">SEARCH A LOCAL NAME, LANDMARK OR JUNCTION</label>
    <div className="search-input-wrap"><Search size={21}/><input id="local-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. Mopa, Purva, Colvale junction" autoComplete="off"/><button className="clear-search" onClick={()=>setQuery('')} aria-label="Clear search">{query?<X size={19}/>:null}</button></div>
    {query.trim() && <div className="search-results" role="listbox">
      <div className="results-heading">{results.length ? `${results.length} matching route stops` : 'No matching stop found'}</div>
      {results.length ? results.map(stop=><button key={stop.id} className="result-row" onClick={()=>navigate(`/stops/${stop.id}`)} role="option">
        <span className="result-pin"><MapPin size={18}/></span><span className="result-copy"><strong>{stop.name}</strong><small>Route stop {stop.id} of 26 · name match candidate</small></span><ArrowUpRight size={18}/>
      </button>) : <p className="no-results">Try another spelling or a shorter part of the name.</p>}
    </div>}
  </div>;
}
