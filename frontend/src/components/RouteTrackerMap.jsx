import { useEffect, useMemo, useState, useRef } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Locate, MapPin, Play, Pause, AlertCircle, Navigation, CheckCheck } from 'lucide-react';
import { useBusTracking } from '../hooks/useBusTracking';
import { analyseRoute, formatDistance } from '../utils/geo';
import { stops } from '../data/stops';
import './RouteTrackerMap.css';

const orderedStops = stops.slice().sort((a, b) => a.sequence - b.sequence);

// User position marker with pulsing animation
const UserPositionMarker = ({ position }) => {
  if (!position) return null;

  const iconHtml = `
    <div class="user-marker-wrapper">
      <div class="pulse-marker">
        <div class="pulse-ring"></div>
        <div class="pulse-ring" style="animation-delay: 0.5s;"></div>
        <div class="pulse-core"></div>
      </div>
      ${position.simulated ? '<span class="sim-badge">DEMO</span>' : ''}
    </div>
  `;

  return (
    <Marker
      position={[position.latitude, position.longitude]}
      icon={L.divIcon({
        className: 'user-position-marker',
        html: iconHtml,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      })}
    >
      <Popup>
        <div className="user-popup">
          <strong>Your Position</strong>
          <br />
          <small>
            {position.simulated ? 'Demo Simulation' : `Accuracy: ~${Math.round(position.accuracy || 0)}m`}
          </small>
        </div>
      </Popup>
    </Marker>
  );
};

// Numbered stop marker
const StopMarker = ({ stop, isPassed, isNext, onClick }) => {
  const numberColor = isPassed ? '#087f62' : isNext ? '#12a47a' : '#64877a';
  const numberBg = isPassed ? '#eaf5ef' : isNext ? '#eaf5ef' : '#f0f5f2';
  const extraClass = isPassed ? 'passed' : isNext ? 'next' : '';

  const iconHtml = `
    <div
      class="stop-marker-inner ${extraClass}"
      style="background: ${numberBg}; border-color: ${numberColor}; color: ${numberColor};"
    >
      ${stop.sequence}
    </div>
  `;

  return (
    <Marker
      position={[stop.latitude, stop.longitude]}
      icon={L.divIcon({
        className: 'stop-marker',
        html: iconHtml,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
      })}
      onClick={onClick}
    >
      <Popup>
        <div className="stop-popup">
          <h4>{stop.name}</h4>
          <p className="stop-sequence">Stop #{stop.sequence} of 26</p>
          {stop.landmarks?.length && (
            <p className="stop-landmarks">
              <MapPin size={12} />
              Nearby: {stop.landmarks.join(', ')}
            </p>
          )}
        </div>
      </Popup>
    </Marker>
  );
};

// Floating Next Stop Card overlay
const NextStopCard = ({ nextStop, distance, arrivingNow, isActive }) => {
  if (!nextStop || !isActive) return null;

  return (
    <div className={`next-stop-card ${arrivingNow ? 'arriving' : ''}`} role="alert">
      <div className="card-header">
        <span className="label">NEXT STOP</span>
        {arrivingNow && (
          <span className="arriving-badge">
            <AlertCircle size={14} />
            Arriving Now!
          </span>
        )}
      </div>
      <h3 className="stop-name">{nextStop.name}</h3>
      <p className="distance">
        <Navigation size={14} />
        {distance} away
      </p>
      {arrivingNow && (
        <div className="arriving-alert">
          <AlertCircle size={14} />
          <span>Please get ready to alight</span>
        </div>
      )}
    </div>
  );
};

// Map recenter control
const RecenterControl = ({ position, isTracking }) => {
  const map = useMap();

  useEffect(() => {
    if (position && isTracking) {
      map.flyTo([position.latitude, position.longitude], 15, { duration: 1 });
    }
  }, [position, map, isTracking]);

  return null;
};

export default function RouteTrackerMap() {
  const {
    userPosition,
    isLiveGps,
    isSimulating,
    gpsError,
    orderedStops,
    startLiveGps,
    startSimulation,
    stopTracking,
    getStatus
  } = useBusTracking();

  const [mapCenter, setMapCenter] = useState([15.666, 73.832]);
  const [mapZoom, setMapZoom] = useState(12);
  const [selectedStop, setSelectedStop] = useState(null);

  const routeAnalysis = useMemo(() =>
    analyseRoute(userPosition, orderedStops),
    [userPosition]
  );

  const { passedStops, nextStop, arrivingNow, distances } = routeAnalysis;

  const status = getStatus();

  const handleMapClick = (e) => {
    setMapCenter(e.latlng);
    setSelectedStop(null);
  };

  const handleStopClick = (stop) => {
    setSelectedStop(stop);
  };

  const routeCoordinates = useMemo(() =>
    orderedStops.map(stop => [stop.latitude, stop.longitude]),
    []
  );

  return (
    <section className="route-tracker-map">
      <div className="map-header">
        <div className="map-title-section">
          <span className="section-eyebrow">LIVE ROUTE TRACKER</span>
          <h2>Mapusa ↔ Casarvarnem</h2>
          <p className="map-subtitle">
            26 stops · {formatDistance(routeAnalysis.totalRouteDistance)} total
          </p>
        </div>
        <div className="tracking-status">
          <span className={`status-indicator ${status.type}`}>
            <span className="status-dot" />
            {status.text}
          </span>
        </div>
      </div>

      <div className="map-container-wrapper">
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          scrollWheelZoom={true}
          className="leaflet-map"
          onClick={handleMapClick}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Route polyline */}
          <Polyline
            positions={routeCoordinates}
            color="#087f62"
            weight={4}
            opacity={0.7}
            className="route-polyline"
          />

          {/* Stop markers */}
          {orderedStops.map(stop => {
            const isPassed = passedStops.some(s => s.id === stop.id);
            const isNext = nextStop?.id === stop.id;
            return (
              <StopMarker
                key={stop.id}
                stop={stop}
                isPassed={isPassed}
                isNext={isNext}
                onClick={() => handleStopClick(stop)}
              />
            );
          })}

          {/* User position marker */}
          <UserPositionMarker position={userPosition} />

          {/* Recenter control */}
          <RecenterControl position={userPosition} isTracking={isLiveGps || isSimulating} />
        </MapContainer>

        {/* Floating Next Stop Card */}
        <NextStopCard
          nextStop={nextStop}
          distance={nextStop ? distances.find(d => d.stopId === nextStop.id)?.formatted : '—'}
          arrivingNow={arrivingNow}
          isActive={isLiveGps || isSimulating}
        />

        {/* GPS Error overlay */}
        {gpsError && (
          <div className="gps-error-overlay">
            <AlertCircle size={20} />
            <span>{gpsError}</span>
            <button className="dismiss-error" onClick={stopTracking}>Dismiss</button>
          </div>
        )}

        {/* Controls Bar */}
        <div className="map-controls-bar">
          <button
            className={`control-btn ${isLiveGps ? 'active' : ''}`}
            onClick={isLiveGps ? stopTracking : startLiveGps}
            disabled={isSimulating}
          >
            <Locate size={18} />
            <span>{isLiveGps ? 'Stop Live GPS' : 'Enable Live GPS'}</span>
          </button>
          <button
            className={`control-btn ${isSimulating ? 'active' : ''}`}
            onClick={isSimulating ? stopTracking : startSimulation}
            disabled={isLiveGps}
          >
            <Play size={18} />
            <span>{isSimulating ? 'Stop Simulation' : 'Simulate Trip'}</span>
          </button>
        </div>
      </div>

      {/* Selected stop info panel */}
      {selectedStop && (
        <div className="selected-stop-panel">
          <div className="panel-header">
            <h3>Stop Details</h3>
            <button className="close-panel" onClick={() => setSelectedStop(null)}>
              ×
            </button>
          </div>
          <div className="panel-content">
            <h4>{selectedStop.name}</h4>
            <p className="sequence">Stop #{selectedStop.sequence} of 26</p>
            {selectedStop.landmarks?.length && (
              <div className="landmarks">
                <MapPin size={14} />
                <span>Landmarks: {selectedStop.landmarks.join(', ')}</span>
              </div>
            )}
            <div className="coordinates">
              <small>Coordinates: {selectedStop.latitude.toFixed(6)}, {selectedStop.longitude.toFixed(6)}</small>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="map-legend">
        <div className="legend-item">
          <div className="legend-color passed" />
          <span>Passed stops</span>
        </div>
        <div className="legend-item">
          <div className="legend-color next" />
          <span>Next stop</span>
        </div>
        <div className="legend-item">
          <div className="legend-color upcoming" />
          <span>Upcoming stops</span>
        </div>
        <div className="legend-item">
          <div className="legend-user" />
          <span>Your position</span>
        </div>
      </div>
    </section>
  );
}