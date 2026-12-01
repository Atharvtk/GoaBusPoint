import { useEffect, useMemo, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { ExternalLink, MapPin, CheckCheck, LocateFixed } from 'lucide-react';
import { stops } from '../data/stops';
import { allBambolimStops, getStopById as getBambolimStopById } from '../data/bambolimRoutes';
import { haversineMeters, formatDistance } from '../utils/geo';

const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Royal blue pulsing user position marker
const createUserMarkerIcon = () => L.divIcon({
  className: 'user-pulse-marker-wrapper',
  html: `
    <div class="user-pulse-marker">
      <div class="beacon-dot"></div>
      <div class="beacon-pulse"></div>
    </div>
  `,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  popupAnchor: [0, -18]
});

// Green stop marker icon
const createStopMarkerIcon = () => L.divIcon({
  className: 'stop-location-marker',
  html: `<div class="stop-location-pin"><MapPin /></div>`,
  iconSize: [32, 41],
  iconAnchor: [16, 41],
  popupAnchor: [0, -34]
});

function MapBoundsAdjuster({ position, stopCoord }) {
  const map = useMap();
  const hasFittedRef = useRef(false);

  useEffect(() => {
    if (!position || !stopCoord || hasFittedRef.current) return;

    const uLat = position.latitude;
    const uLng = position.longitude;
    const [sLat, sLng] = stopCoord;

    if (typeof uLat === 'number' && typeof sLat === 'number') {
      const bounds = L.latLngBounds([uLat, uLng], [sLat, sLng]).pad(0.25);
      map.fitBounds(bounds, { animate: true, maxZoom: 15 });
      hasFittedRef.current = true;
    }
  }, [position, stopCoord, map]);

  return null;
}

export default function MapView({ stop }) {
  const [userPosition, setUserPosition] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('asking');
  const [watchId, setWatchId] = useState(null);

  // Get verified coordinates from our stops data (Mapusa or Bambolim)
  const isBambolimStop = stop.id >= 100;
  const stopData = useMemo(() => {
    if (isBambolimStop) {
      return getBambolimStopById(stop.id);
    }
    return stops.find(s => s.id === stop.id);
  }, [stop.id, isBambolimStop]);

  const hasVerifiedCoords = stopData && stopData.latitude && stopData.longitude;
  const stopPosition = hasVerifiedCoords
    ? [stopData.latitude, stopData.longitude]
    : null;
  const defaultCenter = isBambolimStop ? [15.4909, 73.8278] : [15.5937, 73.8141];

  const distanceAway = useMemo(() => {
    if (!userPosition || !hasVerifiedCoords) return null;
    return haversineMeters(
      [userPosition.latitude, userPosition.longitude],
      [stopData.latitude, stopData.longitude]
    );
  }, [userPosition, hasVerifiedCoords, stopData]);

  // Request user location on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      setGpsStatus('unavailable');
      return;
    }

    const handleSuccess = (pos) => {
      setUserPosition({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy
      });
      setGpsStatus('active');
    };

    const handleError = (err) => {
      setGpsStatus('denied');
    };

    // Use watchPosition for live updates
    const id = navigator.geolocation.watchPosition(handleSuccess, handleError, {
      enableHighAccuracy: true,
      maximumAge: 30000,
      timeout: 10000
    });
    setWatchId(id);

    return () => {
      if (id) navigator.geolocation.clearWatch(id);
    };
  }, []);

  return (
    <section className="map-card">
      <div className="section-eyebrow">EXPLORE THE LOCATION</div>
      <div className="map-heading">
        <div>
          <h2>Find it on the map</h2>
          <p>{stop.name}</p>
          {hasVerifiedCoords && userPosition && typeof distanceAway === 'number' && !isNaN(distanceAway) && (
            <p className="distance-note">
              You are {formatDistance(distanceAway)} from this stop
            </p>
          )}
        </div>
        <span className="map-icon"><MapPin size={21} /></span>
      </div>

      {hasVerifiedCoords && (
        <div className="verified-badge">
          <CheckCheck size={14} />
          <span>Using verified route coordinate</span>
        </div>
      )}

      {gpsStatus === 'active' && userPosition && !hasVerifiedCoords && (
        <div className="user-location-badge">
          <LocateFixed size={14} />
          <span>Your live location enabled</span>
        </div>
      )}

      {gpsStatus === 'denied' && (
        <div className="gps-denied-note">
          <p>Location access denied. Enable GPS in your browser settings to see your position.</p>
        </div>
      )}

      {gpsStatus === 'unavailable' && (
        <div className="gps-unavailable-note">
          <p>Your browser does not support geolocation.</p>
        </div>
      )}

      <div className="map-frame">
        <MapContainer
          center={stopPosition || defaultCenter}
          zoom={stopPosition ? 16 : 10}
          scrollWheelZoom={true}
          className="leaflet-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png"
            subdomains="abc"
            maxZoom={20}
          />

          {/* Stop Pin - Green pin at verified stop coordinates */}
          {stopPosition && (
            <Marker position={stopPosition} icon={markerIcon}>
              <Popup>
                <strong>{stop.name}</strong>
                <br />
                <span className="verified-popup">Verified route coordinate</span>
              </Popup>
            </Marker>
          )}

          {/* User Position Pin - Royal Blue pulsing marker */}
          {userPosition && (
            <>
              <Marker
                position={[userPosition.latitude, userPosition.longitude]}
                icon={createUserMarkerIcon()}
              >
                <Popup>
                  <div className="user-popup">
                    <strong>{gpsStatus === 'active' ? 'Your Live Location' : 'Your Approximate Location'}</strong>
                    <br />
                    <small>{userPosition.accuracy ? `~${Math.round(userPosition.accuracy)}m accuracy` : 'GPS tracking'}</small>
                  </div>
                </Popup>
              </Marker>
              <MapBoundsAdjuster position={userPosition} stopPosition={stopPosition} />
            </>
          )}
        </MapContainer>
      </div>

      {stopPosition && (
        <div className="map-actions">
          <a
            className="primary-button"
            href={`https://www.google.com/maps/search/?api=1&query=${stopPosition[0]},${stopPosition[1]}`}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={17} />
            Open in Google Maps
          </a>
          <a
            className="text-link"
            href={`https://www.openstreetmap.org/?mlat=${stopPosition[0]}&mlon=${stopPosition[1]}#map=16/${stopPosition[0]}/${stopPosition[1]}`}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={14} />
            OpenStreetMap
          </a>
        </div>
      )}

      <p className="map-note note-success" role="status">
        {hasVerifiedCoords
          ? 'Using verified route coordinate from field data.'
          : 'This stop needs a confirmed location.'}
      </p>
    </section>
  );
}