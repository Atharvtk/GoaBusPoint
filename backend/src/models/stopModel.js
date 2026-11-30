import db from '../config/db.js';

export async function searchStops(searchTerm = '') {
  const like = `%${searchTerm}%`;
  const [rows] = await db.query(
    `SELECT DISTINCT bs.stop_id, bs.stop_name, bs.area_name,
            bs.latitude, bs.longitude, bs.coordinate_status
     FROM bus_stops bs
     LEFT JOIN local_names ln ON ln.stop_id = bs.stop_id
     LEFT JOIN stop_landmarks sl ON sl.stop_id = bs.stop_id
     LEFT JOIN landmarks lm ON lm.landmark_id = sl.landmark_id
     WHERE bs.stop_name LIKE ?
        OR bs.area_name LIKE ?
        OR (ln.local_name LIKE ? AND ln.verification_status <> 'rejected')
        OR (lm.landmark_name LIKE ? AND lm.verification_status <> 'rejected')
     ORDER BY bs.stop_name`,
    [like, like, like, like]
  );
  return rows;
}

export async function getStopById(stopId) {
  const [stops] = await db.query(
    'SELECT * FROM bus_stops WHERE stop_id = ?',
    [stopId]
  );
  if (!stops.length) return null;

  const [aliases] = await db.query(
    `SELECT local_name, language_or_type, verification_status
     FROM local_names WHERE stop_id = ?`, [stopId]
  );
  const [landmarks] = await db.query(
    `SELECT lm.landmark_name, lm.landmark_type, sl.relationship_note,
            sl.distance_metres, sl.verification_status
     FROM stop_landmarks sl
     JOIN landmarks lm ON lm.landmark_id = sl.landmark_id
     WHERE sl.stop_id = ?`, [stopId]
  );
  const [boarding] = await db.query(
    `SELECT direction, description, road_side, verification_status, field_notes
     FROM boarding_points WHERE stop_id = ?`, [stopId]
  );
  return { ...stops[0], aliases, landmarks, boarding_points: boarding };
}

export async function getRouteStops(direction = 'mapusa_to_casarvarnem') {
  const [rows] = await db.query(
    `SELECT rs.sequence_no, rs.direction, bs.stop_id, bs.stop_name, bs.area_name,
            bs.latitude, bs.longitude, bs.coordinate_status
     FROM route_stops rs
     JOIN routes r ON r.route_id = rs.route_id
     JOIN bus_stops bs ON bs.stop_id = rs.stop_id
     WHERE r.route_code = 'PRV191-SECTION' AND rs.direction = ?
     ORDER BY rs.sequence_no`,
    [direction]
  );
  return rows;
}
