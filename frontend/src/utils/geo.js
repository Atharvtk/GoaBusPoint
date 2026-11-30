/**
 * Geographic utility functions for GoaBusPoint route tracking.
 * Includes Haversine distance calculation and route analysis.
 */

const EARTH_RADIUS_METERS = 6371000;

/**
 * Calculate the great-circle distance between two coordinates using the Haversine formula.
 * Handles both object { latitude, longitude } and array [lat, lon] inputs.
 * @param {Object|Array} coord1 - { latitude, longitude } or [lat, lon]
 * @param {Object|Array} coord2 - { latitude, longitude } or [lat, lon]
 * @returns {number} Distance in meters
 */
export function haversineMeters(coord1, coord2) {
  const getLat = c => Array.isArray(c) ? c[0] : (c?.latitude ?? c?.lat ?? 0);
  const getLng = c => Array.isArray(c) ? c[1] : (c?.longitude ?? c?.lng ?? c?.lon ?? 0);

  const lat1 = getLat(coord1) * Math.PI / 180;
  const lat2 = getLat(coord2) * Math.PI / 180;
  const deltaLat = (getLat(coord2) - getLat(coord1)) * Math.PI / 180;
  const deltaLon = (getLng(coord2) - getLng(coord1)) * Math.PI / 180;

  const a = Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_METERS * c;
}

/**
 * Format distance in meters to human-readable string.
 * @param {number} meters - Distance in meters
 * @returns {string} Formatted distance (e.g., "350 m" or "1.25 km")
 */
export function formatDistance(meters) {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
}

/**
 * Find the closest point on a line segment to a given point.
 * Returns the distance along the segment and the projected point.
 */
function projectPointToSegment(point, segStart, segEnd) {
  const getLat = c => Array.isArray(c) ? c[0] : (c?.latitude ?? c?.lat ?? 0);
  const getLng = c => Array.isArray(c) ? c[1] : (c?.longitude ?? c?.lng ?? c?.lon ?? 0);

  const lat1 = getLat(segStart);
  const lon1 = getLng(segStart);
  const lat2 = getLat(segEnd);
  const lon2 = getLng(segEnd);
  const latP = getLat(point);
  const lonP = getLng(point);

  // Convert to local flat approximation (works for small distances)
  const R = 111320; // meters per degree latitude
  const x1 = lon1 * R * Math.cos(lat1 * Math.PI / 180);
  const y1 = lat1 * R;
  const x2 = lon2 * R * Math.cos(lat2 * Math.PI / 180);
  const y2 = lat2 * R;
  const xP = lonP * R * Math.cos(latP * Math.PI / 180);
  const yP = latP * R;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;

  if (lenSq === 0) return { t: 0, point: segStart, distance: haversineMeters(point, segStart) };

  const t = Math.max(0, Math.min(1, ((xP - x1) * dx + (yP - y1) * dy) / lenSq));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;

  // Convert back to lat/lon
  const projLat = projY / R;
  const projLon = projX / (R * Math.cos(projLat * Math.PI / 180));

  return {
    t,
    point: { latitude: projLat, longitude: projLon },
    distance: haversineMeters(point, { latitude: projLat, longitude: projLon })
  };
}

/**
 * Analyze the route given user position and ordered stops.
 * Determines passed stops, next stop, remaining stops, distances, and arriving status.
 * @param {Object|null} userPosition - { latitude, longitude } or null
 * @param {Array} orderedStops - Array of stop objects with latitude, longitude, sequence
 * @returns {Object} Route analysis result
 */
export function analyseRoute(userPosition, orderedStops) {
  if (!userPosition || !orderedStops.length) {
    return {
      passedStops: [],
      nextStop: orderedStops[0] || null,
      remainingStops: orderedStops.slice(),
      distances: [],
      arrivingNow: false,
      totalRouteDistance: 0
    };
  }

  // Calculate total route distance and segment distances
  const segments = [];
  let totalRouteDistance = 0;
  for (let i = 0; i < orderedStops.length - 1; i++) {
    const dist = haversineMeters(orderedStops[i], orderedStops[i + 1]);
    segments.push({
      from: orderedStops[i],
      to: orderedStops[i + 1],
      distance: dist
    });
    totalRouteDistance += dist;
  }

  // Find which segment the user is on (or closest to)
  let minDist = Infinity;
  let closestSegmentIndex = 0;
  let closestProjection = null;

  for (let i = 0; i < segments.length; i++) {
    const proj = projectPointToSegment(userPosition, segments[i].from, segments[i].to);
    if (proj.distance < minDist) {
      minDist = proj.distance;
      closestSegmentIndex = i;
      closestProjection = proj;
    }
  }

  // Determine progress along the route
  const passedStops = orderedStops.slice(0, closestSegmentIndex + 1);
  const nextStop = orderedStops[closestSegmentIndex + 1] || null;
  const remainingStops = orderedStops.slice(closestSegmentIndex + 1);

  // Calculate distances from user to each upcoming stop
  const distances = remainingStops.map(stop => ({
    stopId: stop.id,
    stopName: stop.name,
    distance: haversineMeters(userPosition, stop),
    formatted: formatDistance(haversineMeters(userPosition, stop))
  }));

  // Check if arriving at next stop (within 100m)
  const arrivingNow = nextStop && haversineMeters(userPosition, nextStop) <= 100;

  return {
    passedStops,
    nextStop,
    remainingStops,
    distances,
    arrivingNow,
    totalRouteDistance,
    closestSegment: closestSegmentIndex,
    distanceToRoute: minDist
  };
}

/**
 * Get the coordinate for a specific stop by ID.
 * @param {Array} stops - Array of stop objects
 * @param {number} stopId - Stop ID to find
 * @returns {Object|null} Coordinate { latitude, longitude } or null
 */
export function getStopCoordinate(stops, stopId) {
  const stop = stops.find(s => s.id === stopId);
  return stop ? { latitude: stop.latitude, longitude: stop.longitude } : null;
}