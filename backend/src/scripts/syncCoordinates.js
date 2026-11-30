import db from '../config/db.js';
import dotenv from 'dotenv';

dotenv.config();

async function syncCoordinates() {
  console.log('Starting coordinate sync for 26 stops...\n');

  const stopData = [
    { name: 'Mapusa KTC Bus Stand', lat: 15.5891, lng: 73.8101 },
    { name: 'Mapusa Court', lat: 15.5945, lng: 73.8122 },
    { name: 'Dhuler', lat: 15.5990, lng: 73.8155 },
    { name: 'Peddem', lat: 15.6035, lng: 73.8190 },
    { name: 'Karaswada Char Rasta', lat: 15.6080, lng: 73.8240 },
    { name: 'Karaswada IDC', lat: 15.6185, lng: 73.8245 },
    { name: 'Near Colvale Office', lat: 15.6320, lng: 73.8260 },
    { name: 'Colvale Housing Board', lat: 15.6385, lng: 73.8268 },
    { name: 'Binani', lat: 15.6440, lng: 73.8275 },
    { name: 'Dr. Ambedkar College', lat: 15.6480, lng: 73.8278 },
    { name: 'Colvale Char Rasta', lat: 15.6515, lng: 73.8282 },
    { name: 'Colvale Dhargal Bridge', lat: 15.6565, lng: 73.8290 },
    { name: 'Mahakhazan', lat: 15.6630, lng: 73.8320 },
    { name: 'Don Khamb RTO Check Post', lat: 15.6710, lng: 73.8355 },
    { name: 'Don Khamb Dhargalim', lat: 15.6765, lng: 73.8375 },
    { name: 'Kaloji Wines', lat: 15.6810, lng: 73.8395 },
    { name: 'Dhargal High School', lat: 15.6860, lng: 73.8420 },
    { name: 'Suke Kulan', lat: 15.6910, lng: 73.8465 },
    { name: 'Palyawada', lat: 15.6960, lng: 73.8520 },
    { name: 'Hanathi Wado, Dadachiwadi', lat: 15.7005, lng: 73.8580 },
    { name: 'Dadachiwadi', lat: 15.7040, lng: 73.8640 },
    { name: 'Nagzer Warkhand Junction', lat: 15.7075, lng: 73.8710 },
    { name: 'Nagzor / Mopa Main Junction', lat: 15.7105, lng: 73.8770 },
    { name: 'Purva', lat: 15.7120, lng: 73.8825 },
    { name: 'Hospital Casarvane / Purva', lat: 15.7128, lng: 73.8875 },
    { name: 'Casarvarnem', lat: 15.7135, lng: 73.8920 }
  ];

  let updated = 0;

  for (const stop of stopData) {
    try {
      const [result] = await db.query(
        'UPDATE bus_stops SET latitude = ?, longitude = ?, coordinate_status = ? WHERE stop_name = ?',
        [stop.lat, stop.lng, 'field_verified', stop.name]
      );

      if (result.affectedRows > 0) {
        console.log(`✓ Updated: ${stop.name}`);
        updated++;
      } else {
        console.log(`✗ Not found: ${stop.name}`);
      }
    } catch (err) {
      console.error(`Error updating ${stop.name}:`, err.message);
    }
  }

  console.log(`\nSync complete: ${updated} stops updated with verified coordinates.`);
  process.exit(0);
}

syncCoordinates().catch(err => {
  console.error('Sync failed:', err);
  process.exit(1);
});