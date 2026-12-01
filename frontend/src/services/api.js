import { stops, searchStops } from '../data/stops.js';
import { haversineMeters } from '../utils/geo.js';

const API_BASE = 'http://localhost:5000/api';

// Transform MySQL response field names to frontend names
function transformStop(stop) {
  return {
    id: stop.stop_id,
    name: stop.stop_name,
    aliases: stop.local_names?.map(a => a.local_name) || [],
    landmarks: stop.landmarks?.map(l => ({
      name: l.landmark_name,
      type: l.landmark_type,
      relationship: l.relationship_note
    })) || [],
    boarding_points: stop.boarding_points || [],
    latitude: stop.latitude,
    longitude: stop.longitude,
    sequence: stop.sequence_no,
    coordinate_status: stop.coordinate_status
  };
}

function transformRouteStops(rows) {
  return rows.map(row => {
    const id = row.stop_id || row.id;
    const localStop = stops.find(s => s.id === id);
    return {
      id,
      name: row.stop_name || row.name,
      aliases: row.aliases?.length ? row.aliases : (localStop?.aliases || []),
      landmarks: row.landmarks?.length ? row.landmarks : (localStop?.landmarks || []),
      latitude: row.latitude ?? localStop?.latitude,
      longitude: row.longitude ?? localStop?.longitude,
      sequence: row.sequence_no || row.sequence || localStop?.sequence,
      coordinate_status: row.coordinate_status || (localStop?.latitude ? 'field_verified' : 'not_collected')
    };
  });
}

// Helper for fetching with offline fallback
async function fetchWithFallback(url, fallbackFn, options = {}) {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.warn(`API request failed, using local fallback: ${error.message}`);
    return await fallbackFn();
  }
}

/**
 * Get all route stops with live database data.
 * Falls back to local stops.js on network error.
 * @param {string} direction - 'mapusa_to_casarvarnem' or 'casarvarnem_to_mapusa'
 * @returns {Promise<Array>} Array of stop objects
 */
export async function getRouteStops(direction = 'mapusa_to_casarvarnem') {
  const fallback = () => {
    const ordered = direction === 'casarvarnem_to_mapusa'
      ? [...stops].reverse()
      : [...stops];
    return ordered.map((s, i) => ({
      id: s.id,
      name: s.name,
      aliases: s.aliases || [],
      landmarks: s.landmarks || [],
      latitude: s.latitude,
      longitude: s.longitude,
      sequence: s.sequence,
      coordinate_status: s.latitude && s.longitude ? 'field_verified' : 'not_collected'
    }));
  };

  const url = `${API_BASE}/stops/route?direction=${direction}`;
  const rows = await fetchWithFallback(url, fallback);
  return transformRouteStops(rows);
}

/**
 * Search stops via live API.
 * Falls back to local searchStops() on network error.
 * @param {string} query - Search query
 * @returns {Promise<Array>} Array of matching stop objects
 */
export async function searchStopsApi(query) {
  const fallback = () => searchStops(query);

  if (!query || query.trim().length === 0) return fallback();

  const url = `${API_BASE}/stops/search?q=${encodeURIComponent(query.trim())}`;
  const results = await fetchWithFallback(url, fallback);

  const normalized = results.map(r => {
    const id = r.stop_id || r.id;
    const localStop = stops.find(s => s.id === id);
    return {
      id,
      name: r.stop_name || r.name,
      aliases: r.aliases?.length ? r.aliases : (localStop?.aliases || []),
      landmarks: r.landmarks?.length ? r.landmarks : (localStop?.landmarks || []),
      latitude: r.latitude ?? localStop?.latitude,
      longitude: r.longitude ?? localStop?.longitude,
      sequence: r.sequence_no || r.sequence || localStop?.sequence,
      coordinate_status: r.coordinate_status || (localStop?.latitude ? 'field_verified' : 'not_collected')
    };
  });

  // Merge fuzzy/alias matches from local starter dataset if backend tables lack aliases
  for (const localMatch of searchStops(query)) {
    if (!normalized.some(s => s.id === localMatch.id)) {
      normalized.push({
        ...localMatch,
        coordinate_status: localMatch.latitude && localMatch.longitude ? 'field_verified' : 'not_collected'
      });
    }
  }

  return normalized;
}

/**
 * Get detailed stop info by ID via live API.
 * Falls back to local find on network error.
 * @param {number} id - Stop ID
 * @returns {Promise<Object|null>} Stop object or null
 */
export async function getStopById(id) {
  const fallback = () => {
    const stop = stops.find(s => s.id === id);
    return stop
      ? {
          ...stop,
          aliases: stop.aliases || [],
          landmarks: stop.landmarks || [],
          coordinate_status: stop.latitude && stop.longitude ? 'field_verified' : 'not_collected'
        }
      : null;
  };

  const url = `${API_BASE}/stops/${id}`;
  const result = await fetchWithFallback(url, () => Promise.resolve(fallback()));

  if (!result) return null;

  const idNum = Number(result.stop_id || result.id);
  const localStop = stops.find(s => s.id === idNum);

  const apiAliases = result.aliases?.length
    ? result.aliases.map(a =>
        typeof a === 'string'
          ? a
          : {
              local_name: a.local_name,
              language_or_type: a.language_or_type,
              verification_status: a.verification_status
            }
      )
    : (localStop?.aliases || []);

  const apiLandmarks = result.landmarks?.length
    ? result.landmarks.map(l =>
        typeof l === 'string'
          ? l
          : {
              landmark_name: l.landmark_name,
              landmark_type: l.landmark_type,
              relationship_note: l.relationship_note,
              distance_metres: l.distance_metres,
              verification_status: l.verification_status
            }
      )
    : (localStop?.landmarks || []);

  // Transform MySQL or local fallback response to frontend format
  return {
    id: idNum,
    name: result.stop_name || result.name,
    aliases: apiAliases,
    landmarks: apiLandmarks,
    boarding_points: result.boarding_points?.map(b => ({
      direction: b.direction,
      description: b.description,
      road_side: b.road_side,
      verification_status: b.verification_status,
      field_notes: b.field_notes
    })) || [],
    latitude: result.latitude,
    longitude: result.longitude,
    coordinate_status: result.coordinate_status
  };
}

/**
 * Check API health status
 * @returns {Promise<boolean>} True if backend is responding
 */
export async function checkApiHealth() {
  try {
    const response = await fetch(`${API_BASE}/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Calculate distance between two stops (live coordinate-aware)
 * @param {Object} stop1 - First stop
 * @param {Object} stop2 - Second stop
 * @returns {number} Distance in meters
 */
export function calculateDistance(stop1, stop2) {
  if (!stop1.latitude || !stop1.longitude || !stop2.latitude || !stop2.longitude) {
    return null;
  }
  return haversineMeters(
    [stop1.latitude, stop1.longitude],
    [stop2.latitude, stop2.longitude]
  );
}