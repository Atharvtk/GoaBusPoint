import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BadgeCheck, BusFront, MapPin, Search, ShieldAlert } from 'lucide-react';
import { stops } from '../data/stops';
import MapView from '../components/MapView';
import { usePageTitle } from '../utils/usePageTitle';
import { getStopById } from '../services/api';
import { useEffect, useState } from 'react';

export default function StopDetails() {
  const { id } = useParams();
  const stopId = Number(id);
  const [stop, setStop] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch stop details from API
  useEffect(() => {
    setLoading(true);
    getStopById(stopId)
      .then(data => {
        setStop(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load stop from API:', err);
        setLoading(false);
      });
  }, [stopId]);

  // Fallback to local data if API fails or not loaded
  const activeStop = stop || stops.find(s => s.id === stopId);

  usePageTitle(activeStop ? activeStop.name : 'Stop not found');

  if (!activeStop) {
    return (
      <main className="page-width inner-page">
        <div className="not-found">
          <h1>Stop not found</h1>
          <p>This stop ID is not in the current route dataset.</p>
          <Link to="/route-stops" className="primary-button">Browse route stops</Link>
        </div>
      </main>
    );
  }

  const previous = stops.find(s => s.id === activeStop.id - 1);
  const next = stops.find(s => s.id === activeStop.id + 1);

  // Calculate boarding info from API data
  const boardingPoints = activeStop.boarding_points || [];
  const isBoardedVerified = boardingPoints.some(b => b.verification_status === 'field_verified');
  const roadSide = boardingPoints.length > 0
    ? boardingPoints.reduce((best, curr) =>
        curr.verification_status === 'field_verified' ? curr : best
      , boardingPoints.find(b => b.verification_status === 'field_verified') || boardingPoints[0])
    : null;

  return (
    <main className="page-width inner-page stop-page">
      <Link to="/route-stops" className="back-link">
        <ArrowLeft size={16} /> Back to route stops
      </Link>

      <div className="stop-page-grid">
        <div className="stop-main-column">
          <section className="detail-card">
            <div className="detail-topline">
              <span className="section-eyebrow">
                ROUTE STOP {activeStop.id} OF 26
                {loading && <span className="loading-dots">…</span>}
              </span>
              <span className="candidate-pill">
                <span />
                {loading ? 'Loading...' : activeStop.coordinate_status === 'field_verified' ? 'Verified' : 'Research needed'}
              </span>
            </div>

            <h1>{activeStop.name}</h1>
            <p className="subheading">Mapusa – Casarvarnem route</p>

            {activeStop.coordinate_status === 'field_verified' ? (
              <div className="verification-note">
                <BadgeCheck size={17} />
                <span>Coordinates verified from field work. Please confirm boarding details during your visit.</span>
              </div>
            ) : (
              <div className="caution-banner">
                <ShieldAlert size={18} />
                <span>
                  This is a route-listing record. Candidate names and exact boarding details need local confirmation.
                </span>
              </div>
            )}

            {/* Aliases Section */}
            <div className="detail-section">
              <div className="section-title">
                <div>
                  <h2>Also known as</h2>
                  <p>Searchable names and spelling variations</p>
                </div>
                <span className="small-icon"><Search size={18} /></span>
              </div>
              <div className="alias-chips">
                {(activeStop.aliases || []).map(a => (
                  <span className="alias-chip" key={typeof a === 'object' ? a.local_name : a}>
                    {typeof a === 'object' ? a.local_name : a}
                    {(typeof a === 'string' || a.verification_status !== 'verified') && (
                      <small>candidate</small>
                    )}
                  </span>
                ))}
                {!activeStop.aliases && activeStop.name && (
                  <span className="alias-chip">{activeStop.name}</span>
                )}
              </div>
              <p className="muted-note">
                These are search candidates from the starter dataset, not confirmed names used by local passengers.
              </p>
            </div>

            {/* Landmarks Section */}
            <div className="detail-section">
              <div className="section-title">
                <div>
                  <h2>Nearby landmarks</h2>
                  <p>Places that may help passengers recognise the stop</p>
                </div>
                <span className="small-icon"><MapPin size={18} /></span>
              </div>
              {(activeStop.landmarks || []).length ? (
                <div className="landmark-list">
                  {(activeStop.landmarks || []).map((l, i) => (
                    <div className="landmark-row" key={i}>
                      <MapPin size={16} />
                      <span>{l.landmark_name || l.name || l}</span>
                      {l.verification_status !== 'verified' && (
                        <small>candidate reference</small>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-info">
                  No landmark records have been added for this stop yet.
                </div>
              )}
              <p className="muted-note">Landmark relationships must be checked during field visits.</p>
            </div>

            {/* Boarding Information Section */}
            <div className="detail-section">
              <div className="section-title">
                <div>
                  <h2>Boarding information</h2>
                  <p>Details passengers need before waiting for a bus</p>
                </div>
                <span className="small-icon"><BusFront size={18} /></span>
              </div>

              <div className="info-grid">
                <div>
                  <small>Boarding point</small>
                  <b>
                    {isBoardedVerified
                      ? 'Verified'
                      : !activeStop.landmarks?.length ? 'Not yet confirmed'
                      : 'Research needed'}
                  </b>
                </div>

                <div>
                  <small>Road side</small>
                  <b>
                    {roadSide?.road_side
                      ? `${roadSide.road_side.replace('_', ' ')}${roadSide.verification_status === 'field_verified' ? ' (verified)' : ''}`
                      : 'Not yet confirmed'}
                  </b>
                </div>

                <div>
                  <small>Route direction</small>
                  <b>Both directions in prototype</b>
                </div>

                <div>
                  <small>Verification</small>
                  <b className="warning-text">
                    {isBoardedVerified ? 'Field verified' : 'Needs field check'}
                  </b>
                </div>
              </div>
            </div>

            <div className="verification-note">
              <BadgeCheck size={17} />
              <span>
                Only verified boarding information should be used to guide passengers.
              </span>
            </div>
          </section>

          {/* Pagination */}
          <div className="stop-pagination">
            <div>
              {previous ? (
                <Link to={`/stops/${previous.id}`}>
                  <small>PREVIOUS STOP</small>
                  <b>
                    <ArrowLeft size={15} />
                    {previous.name}
                  </b>
                </Link>
              ) : <span />}
            </div>
            <div>
              {next ? (
                <Link to={`/stops/${next.id}`}>
                  <small>NEXT STOP</small>
                  <b>
                    {next.name}
                    <ArrowRight size={15} />
                  </b>
                </Link>
              ) : <span />}
            </div>
          </div>
        </div>

        {/* Map and Help */}
        <div className="stop-side-column">
          <MapView stop={activeStop} />
          <aside className="help-card">
            <div className="help-icon"><Search size={19} /></div>
            <div>
              <b>Search another local name</b>
              <p>Return to the homepage to search for another stop, landmark or spelling.</p>
              <Link to="/">Go to search <ArrowRight size={14} /></Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}