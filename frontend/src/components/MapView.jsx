import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { LocateFixed, ExternalLink, MapPin } from 'lucide-react';

const markerIcon = new L.Icon({
  iconUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize:[25,41], iconAnchor:[12,41], popupAnchor:[1,-34], shadowSize:[41,41]
});
function Recenter({position}) { const map=useMap(); useEffect(()=>{if(position) map.flyTo(position,15,{duration:1.1});},[position,map]); return null; }

export default function MapView({stop}) {
  const [position,setPosition]=useState(null);
  const [status,setStatus]=useState('idle');
  const [message,setMessage]=useState('Select “Locate this stop” to look up its approximate place location.');
  const defaultCenter=useMemo(()=>[15.5937,73.8141],[ ]);

  async function locate() {
    setStatus('loading'); setMessage('Looking up the place name…'); setPosition(null);
    try {
      const q=encodeURIComponent(`${stop.name}, Goa, India`);
      const response=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${q}`,{headers:{'Accept':'application/json'}});
      if(!response.ok) throw new Error('Place lookup is temporarily unavailable.');
      const data=await response.json();
      if(!data.length) { setStatus('not-found'); setMessage('No reliable place match was returned. The map is available, but this stop needs a confirmed location.'); return; }
      const p=[Number(data[0].lat),Number(data[0].lon)];
      setPosition(p); setStatus('found');
      setMessage('Approximate place-name match. This is not a verified bus boarding coordinate.');
    } catch(e) { setStatus('error'); setMessage('Could not contact the map place-search service. Check your internet connection and try again.'); }
  }

  return <section className="map-card">
    <div className="section-eyebrow">EXPLORE THE LOCATION</div>
    <div className="map-heading"><div><h2>Find it on the map</h2><p>{stop.name}</p></div><span className="map-icon"><MapPin size={21}/></span></div>
    <div className="map-frame">
      <MapContainer center={defaultCenter} zoom={10} scrollWheelZoom={true} className="leaflet-map">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {position && <><Recenter position={position}/><Marker position={position} icon={markerIcon}><Popup><strong>{stop.name}</strong><br/>Approximate place-name match</Popup></Marker></>}
      </MapContainer>
      {!position && (status==='idle' || status==='loading') && <div className="map-empty"><span><MapPin size={24}/></span><strong>{status==='loading'?'Locating place…':'Map ready'}</strong><small>Use the button below to look up this stop.</small></div>}
    </div>
    <div className="map-actions"><button className="primary-button" onClick={locate} disabled={status==='loading'}><LocateFixed size={17}/>{status==='loading'?'Locating…':'Locate this stop'}</button>{position&&<a className="text-link" href={`https://www.openstreetmap.org/?mlat=${position[0]}&mlon=${position[1]}#map=16/${position[0]}/${position[1]}`} target="_blank" rel="noreferrer">Open map <ExternalLink size={14}/></a>}</div>
    <p className={`map-note ${status==='found'?'note-success':''}`} role="status">{message}</p>
  </section>;
}
