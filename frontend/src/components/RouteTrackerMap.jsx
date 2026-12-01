import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Locate, MapPin, Play, Square, Navigation, Crosshair } from 'lucide-react';
import { useBusTracking } from '../hooks/useBusTracking';
import { analyseRoute, formatDistance } from '../utils/geo';
import './RouteTrackerMap.css';

// High-visibility Royal Blue user position marker
const UserPositionMarker = ({ position }) => {
  if (!position) return null;

  const isSim = Boolean(position.simulated);
  const iconHtml = `
    <div class="user-beacon">
      <div class="beacon-pulse"></div>
      <div class="beacon-dot"></div>
      <span class="beacon-label">${isSim ? 'BUS' : 'YOU'}</span>
    </div>
  `;

  return (
    <Marker
      position={[position.latitude, position.longitude]}
      zIndexOffset={1000}
      icon={L.divIcon({
        className: 'user-beacon-wrapper',
        html: iconHtml,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -18]
      })}
    >
      <Popup>
        <div className="user-popup">
          <strong>{isSim ? 'Demo Passenger / Bus' : 'Your Live Location'}</strong>
          <br />
          <small>{isSim ? 'Simulating trip along route' : `GPS Accuracy: ~${Math.round(position.accuracy || 10)}m`}</small>
        </div>
      </Popup>
    </Marker>
  );
};

// Numbered stop marker
const StopMarker = ({ stop, isPassed, isNext, onClick }) => {
  const markerClass = isPassed ? 'passed' : isNext ? 'next' : '';

  const iconHtml = `
    <div class="stop-pin ${markerClass}">
      <span class="stop-num">${stop.sequence}</span>
    </div>
  `;

  return (
    <Marker
      position={[stop.latitude, stop.longitude]}
      icon={L.divIcon({
        className: 'stop-pin-wrapper',
        html: iconHtml,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14]
      })}
      eventHandlers={{ click: onClick }}
    >
      <Popup>
        <div className="stop-popup">
          <h4>{stop.name}</h4>
          <p className="stop-sequence">Stop #{stop.sequence} of {stop.totalStops || '?'}</p>
          {stop.landmarks?.length ? (
            <p className="stop-landmarks">
              <MapPin size={12} />
              Nearby: {stop.landmarks.join(', ')}
            </p>
          ) : null}
        </div>
      </Popup>
    </Marker>
  );
};

// Floating Next Stop Card overlay
const NextStopCard = ({ nextStop, distance, arrivingNow, isActive, routeColor }) => {
  if (!nextStop || !isActive) return null;

  return (
    <div className={`next-stop-card ${arrivingNow ? 'arriving' : ''}`} role="alert" style={{ borderColor: routeColor }}>
      <div className="card-header" style={{ color: routeColor }}>
        <span className="label">NEXT STOP</span>
        {arrivingNow && (
          <span className="arriving-badge" style={{ background: routeColor }}>
            🚨 Arriving Now!
          </span>
        )}
      </div>
      <h3 className="stop-name">{nextStop.name}</h3>
      <p className="distance" style={{ color: routeColor }}>
        <Navigation size={14} />
        {distance ? `${distance} away` : 'Approaching...'}
      </p>
      {arrivingNow && (
        <div className="arriving-alert" style={{ background: routeColor + '20', color: routeColor }}>
          <span>Please get ready to alight</span>
        </div>
      )}
    </div>
  );
};

// Map Pan Controller - DOES NOT CHANGE ZOOM LEVEL
const RecenterControl = ({ position, isTracking, autoFollow }) => {
  const map = useMap();

  useEffect(() => {
    if (position && isTracking && autoFollow) {
      map.panTo([position.latitude, position.longitude], { animate: true, duration: 0.6 });
    }
  }, [position, isTracking, autoFollow, map]);

  return null;
};

// Calculate map center from stops
function calculateMapCenter(stops) {
  if (!stops || !stops.length) return [15.655, 73.851];

  const validStops = stops.filter(s => s.latitude && s.longitude);
  if (!validStops.length) return [15.655, 73.851];

  let minLat = validStops[0].latitude, maxLat = validStops[0].latitude;
  let minLng = validStops[0].longitude, maxLng = validStops[0].longitude;

  for (const stop of validStops) {
    minLat = Math.min(minLat, stop.latitude);
    maxLat = Math.max(maxLat, stop.latitude);
    minLng = Math.min(minLng, stop.longitude);
    maxLng = Math.max(maxLng, stop.longitude);
  }

  return [(minLat + maxLat) / 2, (minLng + maxLng) / 2];
}

export default function RouteTrackerMap({ routeData, stops, routeColor = '#087f62' }) {
  const {
    userPosition,
    isLiveGps,
    isSimulating,
    gpsError,
    startLiveGps,
    startSimulation,
    stopTracking,
    getStatus
  } = useBusTracking();

  // Order stops by sequence
  const orderedStops = useMemo(() => {
    return stops
      .filter(s => s.latitude && s.longitude)
      .slice()
      .sort((a, b) => (a.sequence || 0) - (b.sequence || 0));
  }, [stops]);

  // Calculate map center and initial zoom
  const mapCenter = useMemo(() => calculateMapCenter(orderedStops), [orderedStops]);
  const mapZoom = useMemo(() => {
    if (!orderedStops.length) return 11;
    const validStops = orderedStops.filter(s => s.latitude && s.longitude);
    if (validStops.length < 2) return 15;
    const lats = validStops.map(s => s.latitude);
    const lngs = validStops.map(s => s.longitude);
    const latSpan = Math.max(...lats) - Math.min(...lats);
    const lngSpan = Math.max(...lngs) - Math.min(...lngs);
    const maxSpan = Math.max(latSpan, lngSpan);
    if (maxSpan > 0.5) return 11;
    if (maxSpan > 0.2) return 12;
    if (maxSpan > 0.1) return 13;
    return 14;
  }, [orderedStops]);

  const [selectedStop, setSelectedStop] = useState(null);
  const [autoFollow, setAutoFollow] = useState(true);

  const routeAnalysis = useMemo(() =>
    analyseRoute(userPosition, orderedStops),
    [userPosition]
  );

  const { passedStops, nextStop, arrivingNow, distances } = routeAnalysis;
  const status = getStatus();

  const handleStopClick = (stop) => {
    setSelectedStop(stop);
  };

  const routeCoordinates = useMemo(() =>
    orderedStops.map(stop => [stop.latitude, stop.longitude]),
    [orderedStops]
  );

  const routeName = routeData?.name || 'Mapusa ↔ Casarvarnem';
  const totalStops = orderedStops.length;

  return (
    <section className="route-tracker-map">
      <div className="map-header" style={{ borderColor: routeColor }}>
        <div className="map-title-section">
          <span className="section-eyebrow">LIVE ROUTE TRACKER</span>
          <h2>{routeName}</h2>
          <p className="map-subtitle">
            {totalStops} stops · {formatDistance(routeAnalysis.totalRouteDistance)} along road
          </p>
        </div>
        <div className="tracking-status">
          <span className={`status-indicator ${status.type}`} style={{
            background: status.type === 'live' ? routeColor + '20' : status.type === 'demo' ? routeColor + '20' : '#f0f5f2',
            color: routeColor
          }}>
            <span className="status-dot" style={{ background: status.type === 'idle' ? '#78958a' : routeColor }} />
            {status.text}
          </span>
        </div>
      </div>

      <div className="map-container-wrapper">
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          zoomControl={false}
          scrollWheelZoom={true}
          className="leaflet-map"
        >
          <ZoomControl position="topright" />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png"
            subdomains="abc"
            maxZoom={20}
          />

          {/* Route polyline */}
          <Polyline
            positions={routeCoordinates}
            color={routeColor}
            weight={5}
            opacity={0.85}
          />

          {/* Stop markers */}
          {orderedStops.map(stop => {
            const isPassed = passedStops?.some(s => s.id === stop.id);
            const isNext = nextStop?.id === stop.id;
            return (
              <StopMarker
                key={stop.id}
                stop={{ ...stop, totalStops }}
                isPassed={isPassed}
                isNext={isNext}
                onClick={() => handleStopClick(stop)}
              />
            );
          })}

          {/* User / Simulated Bus Position Marker */}
          <UserPositionMarker position={userPosition} />

          {/* Smooth pan controller that DOES NOT reset zoom */}
          <RecenterControl
            position={userPosition}
            isTracking={isLiveGps || isSimulating}
            autoFollow={autoFollow}
          />
        </MapContainer>

        {/* Floating Next Stop Card */}
        <NextStopCard
          nextStop={nextStop}
          distance={nextStop ? distances.find(d => d.stopId === nextStop.id)?.formatted : ''}
          arrivingNow={arrivingNow}
          isActive={isLiveGps || isSimulating}
          routeColor={routeColor}
        />

        {/* Controls Bar */}
        <div className="map-controls-bar">
          <button
            className={`control-btn ${isLiveGps ? 'active' : ''}`}
            onClick={isLiveGps ? stopTracking : startLiveGps}
            disabled={isSimulating}
            style={isLiveGps ? { background: routeColor, borderColor: routeColor, color: 'white' } : {}}
          >
            <Locate size={16} />
            <span>{isLiveGps ? 'Stop Live GPS' : 'Enable Live GPS'}</span>
          </button>

          <button
            className={`control-btn ${isSimulating ? 'active' : ''}`}
            onClick={isSimulating ? stopTracking : startSimulation}
            disabled={isLiveGps}
            style={isSimulating ? { background: routeColor, borderColor: routeColor, color: 'white' } : {}}
          >
            {isSimulating ? <Square size={16} /> : <Play size={16} />}
            <span>{isSimulating ? 'Stop Demo' : 'Simulate Trip'}</span>
          </button>

          {(isLiveGps || isSimulating) && (
            <button
              className={`control-btn auto-follow-btn ${autoFollow ? 'active' : ''}`}
              onClick={() => setAutoFollow(prev => !prev)}
              title={autoFollow ? 'Auto-follow is ON (click to freeze view)' : 'Auto-follow is OFF (click to follow bus)'}
              style={autoFollow ? { background: routeColor, borderColor: routeColor, color: 'white' } : {}}
            >
              <Crosshair size={16} />
              <span>{autoFollow ? 'Auto-pan: ON' : 'Auto-pan: OFF'}</span>
            </button>
          )}
        </div>

        {/* GPS Error Notification */}
        {gpsError && (
          <div className="gps-error-overlay">
            <span>{gpsError}</span>
            <button className="dismiss-error" onClick={stopTracking}>Dismiss</button>
          </div>
        )}
      </div>

      {/* Selected stop info panel */}
      {selectedStop && (
        <div className="selected-stop-panel">
          <div className="panel-header">
            <h3>Stop Details</h3>
            <button className="close-panel" onClick={() => setSelectedStop(null)}>×</button>
          </div>
          <div className="panel-content">
            <h4>{selectedStop.name}</h4>
            <p className="sequence">Stop #{selectedStop.sequence} of {totalStops}</p>
            {selectedStop.landmarks?.length ? (
              <div className="landmarks">
                <MapPin size={14} />
                <span>Nearby: {selectedStop.landmarks.join(', ')}</span>
              </div>
            ) : null}
            <div className="coordinates">
              <small>Verified Road Coordinates: {selectedStop.latitude.toFixed(4)}, {selectedStop.longitude.toFixed(4)}</small>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="map-legend" style={{ borderColor: routeColor }}>
        <div className="legend-item">
          <div className="legend-color passed" style={{ borderColor: routeColor }} />
          <span>Passed stops</span>
        </div>
        <div className="legend-item">
          <div className="legend-color next" style={{ background: routeColor, borderColor: 'white', boxShadow: `0 0 4px ${routeColor}` }} />
          <span>Next stop</span>
        </div>
        <div className="legend-item">
          <div className="legend-color upcoming" style={{ borderColor: routeColor }} />
          <span>Upcoming stops</span>
        </div>
        <div className="legend-item">
          <div className="legend-beacon" style={{ background: routeColor, boxShadow: `0 0 6px ${routeColor}` }} />
          <span>Your / Bus position</span>
        </div>
      </div>
    </section>
  );
}