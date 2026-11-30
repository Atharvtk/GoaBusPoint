import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MapPin, Search, Route, BookOpen, Navigation } from 'lucide-react';
import StopSearch from '../components/StopSearch';
import { stops } from '../data/stops';
import { usePageTitle } from '../utils/usePageTitle';
export default function Home() {
  usePageTitle('Find a local bus stop');
  return <main>
    <section className="hero page-width">
      <div className="hero-copy">
        <div className="eyebrow"><span className="live-dot"/> LOCAL BUS STOP FINDER · GOA</div>
        <h1>Find your bus stop,<br/><em>the local way.</em></h1>
        <p className="hero-lead">Don't know the official stop name? Search using the name people say, a nearby landmark, a junction, or an approximate spelling.</p>
        <StopSearch/>
        <div className="hero-links"><Link to="/how-it-works">How to use GoaBusPoint <ArrowRight size={15}/></Link><Link to="/route-stops">Explore all 26 route stops <ArrowRight size={15}/></Link></div>
      </div>
      <div className="hero-visual">
        <div className="route-preview-card">
          <div className="preview-top"><span>YOUR ROUTE</span><b>MAPUSA ↔ CASARVARNEM</b></div>
          <div className="route-line"><i/><i/><i/><i/><i/></div>
          <div className="route-endpoints"><strong>Mapusa</strong><span>26 route stops</span><strong>Casarvarnem</strong></div>
          <div className="preview-divider"/>
          <div className="preview-feature"><span><Search size={20}/></span><div><b>Search like a local</b><small>Common names · landmarks · junctions · spelling variations</small></div></div>
        </div>
        <div className="floating-note"><span><MapPin size={17}/></span> Find the stop you know</div>
        <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
      </div>
    </section>
    <section className="how-strip page-width">
      <div className="strip-intro"><span className="section-eyebrow">SIMPLE TO USE</span><h2>From a familiar name<br/>to the right stop.</h2><Link to="/how-it-works" className="inline-link">See how it works <ArrowUpRight size={15}/></Link></div>
      <div className="mini-step"><span>01</span><Search/><b>Search naturally</b><p>Type a local name, landmark, junction or approximate spelling.</p></div>
      <div className="mini-step"><span>02</span><MapPin/><b>Choose a match</b><p>Open the matching route-stop record and review its details.</p></div>
      <div className="mini-step"><span>03</span><Navigation/><b>Explore the location</b><p>Use the map to explore an approximate place location.</p></div>
    </section>
    <section className="route-teaser page-width"><div><span className="section-eyebrow">THE PILOT ROUTE</span><h2>Mapusa to Casarvarnem</h2><p>A focused route prototype with {stops.length} route entries and search across candidate name variations.</p></div><Link to="/route-stops" className="secondary-button">View route stops <ArrowRight size={16}/></Link></section>
  </main>;
}
