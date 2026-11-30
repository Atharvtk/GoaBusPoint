USE goabuspoint;

INSERT INTO routes
(route_code, route_name, origin_name, destination_name, is_prototype, data_status)
SELECT 'PRV191-SECTION', 'Mapusa to Casarvarnem (prototype section)', 'Mapusa', 'Casarvarnem', TRUE, 'draft'
WHERE NOT EXISTS (
  SELECT 1 FROM routes WHERE route_code = 'PRV191-SECTION'
);

-- Starter stop sequence. Verify against the latest operator route information
-- and local field observations before treating it as final.
INSERT IGNORE INTO bus_stops (stop_name, area_name, source_note) VALUES
('Mapusa KTC Bus Stand', 'Mapusa', 'Starter route-list entry; verify'),
('Mapusa Court', 'Mapusa', 'Starter route-list entry; verify'),
('Dhuler', 'Mapusa', 'Starter route-list entry; verify'),
('Peddem', 'Mapusa', 'Starter route-list entry; verify'),
('Karaswada Char Rasta', 'Karaswada', 'Starter route-list entry; verify'),
('Karaswada IDC', 'Karaswada', 'Starter route-list entry; verify'),
('Near Colvale Office', 'Colvale', 'Starter route-list entry; verify'),
('Colvale Housing Board', 'Colvale', 'Starter route-list entry; verify'),
('Binani', 'Colvale', 'Starter route-list entry; verify'),
('Dr. Ambedkar College', 'Colvale', 'Starter route-list entry; verify'),
('Colvale Char Rasta', 'Colvale', 'Starter route-list entry; verify'),
('Colvale Dhargal Bridge', 'Colvale/Dhargal', 'Starter route-list entry; verify'),
('Mahakhazan', 'Mahakhazan', 'Starter route-list entry; verify'),
('Don Khamb RTO Check Post', 'Don Khamb', 'Starter route-list entry; verify'),
('Don Khamb Dhargalim', 'Dhargalim', 'Starter route-list entry; verify'),
('Kaloji Wines', 'Dhargal', 'Starter route-list entry; verify'),
('Dhargal High School', 'Dhargal', 'Starter route-list entry; verify'),
('Suke Kulan', 'Suke Kulan', 'Starter route-list entry; verify'),
('Palyawada', 'Palyawada', 'Starter route-list entry; verify'),
('Hanathi Wado, Dadachiwadi', 'Dadachiwadi', 'Starter route-list entry; verify'),
('Dadachiwadi', 'Dadachiwadi', 'Starter route-list entry; verify'),
('Nagzer Warkhand Junction', 'Nagzer/Warkhand', 'Starter route-list entry; verify'),
('Nagzor / Mopa Main Junction', 'Nagzor/Mopa', 'Starter route-list entry; verify'),
('Purva', 'Purva', 'Starter route-list entry; verify'),
('Hospital Casarvane / Purva', 'Purva/Casarvarnem', 'Starter route-list entry; verify'),
('Casarvarnem', 'Casarvarnem', 'Starter route-list entry; verify');

-- Create forward and reverse route sequence records.
SET @route_id = (SELECT route_id FROM routes WHERE route_code = 'PRV191-SECTION' LIMIT 1);

INSERT IGNORE INTO route_stops (route_id, stop_id, sequence_no, direction)
SELECT @route_id, bs.stop_id,
       CASE bs.stop_name
         WHEN 'Mapusa KTC Bus Stand' THEN 1
         WHEN 'Mapusa Court' THEN 2
         WHEN 'Dhuler' THEN 3
         WHEN 'Peddem' THEN 4
         WHEN 'Karaswada Char Rasta' THEN 5
         WHEN 'Karaswada IDC' THEN 6
         WHEN 'Near Colvale Office' THEN 7
         WHEN 'Colvale Housing Board' THEN 8
         WHEN 'Binani' THEN 9
         WHEN 'Dr. Ambedkar College' THEN 10
         WHEN 'Colvale Char Rasta' THEN 11
         WHEN 'Colvale Dhargal Bridge' THEN 12
         WHEN 'Mahakhazan' THEN 13
         WHEN 'Don Khamb RTO Check Post' THEN 14
         WHEN 'Don Khamb Dhargalim' THEN 15
         WHEN 'Kaloji Wines' THEN 16
         WHEN 'Dhargal High School' THEN 17
         WHEN 'Suke Kulan' THEN 18
         WHEN 'Palyawada' THEN 19
         WHEN 'Hanathi Wado, Dadachiwadi' THEN 20
         WHEN 'Dadachiwadi' THEN 21
         WHEN 'Nagzer Warkhand Junction' THEN 22
         WHEN 'Nagzor / Mopa Main Junction' THEN 23
         WHEN 'Purva' THEN 24
         WHEN 'Hospital Casarvane / Purva' THEN 25
         WHEN 'Casarvarnem' THEN 26
       END,
       'mapusa_to_casarvarnem'
FROM bus_stops bs
WHERE bs.stop_name IN (
'Mapusa KTC Bus Stand','Mapusa Court','Dhuler','Peddem','Karaswada Char Rasta',
'Karaswada IDC','Near Colvale Office','Colvale Housing Board','Binani',
'Dr. Ambedkar College','Colvale Char Rasta','Colvale Dhargal Bridge','Mahakhazan',
'Don Khamb RTO Check Post','Don Khamb Dhargalim','Kaloji Wines','Dhargal High School',
'Suke Kulan','Palyawada','Hanathi Wado, Dadachiwadi','Dadachiwadi',
'Nagzer Warkhand Junction','Nagzor / Mopa Main Junction','Purva',
'Hospital Casarvane / Purva','Casarvarnem'
);

INSERT IGNORE INTO route_stops (route_id, stop_id, sequence_no, direction)
SELECT route_id, stop_id, 27 - sequence_no, 'casarvarnem_to_mapusa'
FROM route_stops
WHERE route_id = @route_id AND direction = 'mapusa_to_casarvarnem';

-- Do not seed guessed local aliases, landmark proximity, coordinates or road sides.
-- Add only after local verification.
