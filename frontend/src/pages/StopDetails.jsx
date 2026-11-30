import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BadgeCheck, BusFront, MapPin, Search, ShieldAlert } from 'lucide-react';
import { stops } from '../data/stops';
import MapView from '../components/MapView';
import { usePageTitle } from '../utils/usePageTitle';
export default function StopDetails() {
  const {id}=useParams();
  const stop=stops.find(s=>s.id===Number(id));
  usePageTitle(stop?stop.name:'Stop not found');
  if(!stop) return <main className="page-width inner-page"><div className="not-found"><h1>Stop not found</h1><p>This stop ID is not in the current route dataset.</p><Link to="/route-stops" className="primary-button">Browse route stops</Link></div></main>;
  const previous=stops.find(s=>s.id===stop.id-1), next=stops.find(s=>s.id===stop.id+1);
  return <main className="page-width inner-page stop-page">
    <Link to="/route-stops" className="back-link"><ArrowLeft size={16}/> Back to route stops</Link>
    <div className="stop-page-grid">
      <div className="stop-main-column">
        <section className="detail-card">
          <div className="detail-topline"><span className="section-eyebrow">ROUTE STOP {stop.id} OF 26</span><span className="candidate-pill"><span/> Research candidate</span></div>
          <h1>{stop.name}</h1><p className="subheading">Mapusa – Casarvarnem route</p>
          <div className="caution-banner"><ShieldAlert size={18}/><span>This is a route-listing record. Candidate names and exact boarding details need local confirmation before being used as passenger guidance.</span></div>
          <div className="detail-section"><div className="section-title"><div><h2>Also known as</h2><p>Searchable names and spelling variations</p></div><span className="small-icon"><Search size={18}/></span></div>
            <div className="alias-chips">{stop.aliases.map((a,i)=><span className="alias-chip" key={a}>{a}<small>candidate</small></span>)}</div>
            <p className="muted-note">These are search candidates from the starter dataset, not confirmed names used by local passengers.</p>
          </div>
          <div className="detail-section"><div className="section-title"><div><h2>Nearby landmarks</h2><p>Places that may help passengers recognise the stop</p></div><span className="small-icon"><MapPin size={18}/></span></div>
            {stop.landmarks.length?<div className="landmark-list">{stop.landmarks.map(l=><div className="landmark-row" key={l}><MapPin size={16}/><span>{l}</span><small>candidate reference</small></div>)}</div>:<div className="empty-info">No landmark records have been added for this stop yet.</div>}
            <p className="muted-note">Landmark relationships must be checked during field visits.</p>
          </div>
          <div className="detail-section"><div className="section-title"><div><h2>Boarding information</h2><p>Details passengers need before waiting for a bus</p></div><span className="small-icon"><BusFront size={18}/></span></div>
            <div className="info-grid"><div><small>Boarding point</small><b>Not yet confirmed</b></div><div><small>Road side</small><b>Not yet confirmed</b></div><div><small>Route direction</small><b>Both directions in prototype</b></div><div><small>Verification</small><b className="warning-text">Needs field check</b></div></div>
          </div>
          <div className="verification-note"><BadgeCheck size={17}/><span>Only verified boarding information should be used to guide passengers.</span></div>
        </section>
        <div className="stop-pagination"><div>{previous?<Link to={`/stops/${previous.id}`}><small>PREVIOUS STOP</small><b><ArrowLeft size={15}/>{previous.name}</b></Link>:<span/>}</div><div>{next?<Link to={`/stops/${next.id}`}><small>NEXT STOP</small><b>{next.name}<ArrowRight size={15}/></b></Link>:<span/>}</div></div>
      </div>
      <div className="stop-side-column"><MapView stop={stop}/><aside className="help-card"><div className="help-icon"><Search size={19}/></div><div><b>Search another local name</b><p>Return to the homepage to search for another stop, landmark or spelling.</p><Link to="/">Go to search <ArrowRight size={14}/></Link></div></aside></div>
    </div>
  </main>;
}
