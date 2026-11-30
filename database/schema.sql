CREATE DATABASE IF NOT EXISTS goabuspoint
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE goabuspoint;

CREATE TABLE IF NOT EXISTS routes (
  route_id INT AUTO_INCREMENT PRIMARY KEY,
  route_code VARCHAR(30),
  route_name VARCHAR(150) NOT NULL,
  origin_name VARCHAR(100) NOT NULL,
  destination_name VARCHAR(100) NOT NULL,
  is_prototype BOOLEAN NOT NULL DEFAULT TRUE,
  data_status ENUM('draft','partially_verified','verified') NOT NULL DEFAULT 'draft'
);

CREATE TABLE IF NOT EXISTS bus_stops (
  stop_id INT AUTO_INCREMENT PRIMARY KEY,
  stop_name VARCHAR(150) NOT NULL,
  area_name VARCHAR(100),
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  coordinate_status ENUM('not_collected','approximate','field_verified') NOT NULL DEFAULT 'not_collected',
  source_note VARCHAR(255),
  UNIQUE KEY uq_stop_name_area (stop_name, area_name)
);

CREATE TABLE IF NOT EXISTS route_stops (
  route_id INT NOT NULL,
  stop_id INT NOT NULL,
  sequence_no INT NOT NULL,
  direction ENUM('mapusa_to_casarvarnem','casarvarnem_to_mapusa') NOT NULL,
  PRIMARY KEY (route_id, stop_id, direction),
  UNIQUE KEY uq_route_direction_sequence (route_id, direction, sequence_no),
  FOREIGN KEY (route_id) REFERENCES routes(route_id) ON DELETE CASCADE,
  FOREIGN KEY (stop_id) REFERENCES bus_stops(stop_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS local_names (
  local_name_id INT AUTO_INCREMENT PRIMARY KEY,
  stop_id INT NOT NULL,
  local_name VARCHAR(150) NOT NULL,
  language_or_type VARCHAR(60) DEFAULT 'local_variant',
  verification_status ENUM('candidate','verified','rejected') NOT NULL DEFAULT 'candidate',
  verified_by_note VARCHAR(255),
  FOREIGN KEY (stop_id) REFERENCES bus_stops(stop_id) ON DELETE CASCADE,
  INDEX idx_local_name (local_name)
);

CREATE TABLE IF NOT EXISTS landmarks (
  landmark_id INT AUTO_INCREMENT PRIMARY KEY,
  landmark_name VARCHAR(180) NOT NULL,
  landmark_type VARCHAR(80),
  area_name VARCHAR(100),
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  verification_status ENUM('candidate','verified','rejected') NOT NULL DEFAULT 'candidate',
  source_note VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS stop_landmarks (
  stop_id INT NOT NULL,
  landmark_id INT NOT NULL,
  relationship_note VARCHAR(255),
  distance_metres INT NULL,
  verification_status ENUM('candidate','verified','rejected') NOT NULL DEFAULT 'candidate',
  PRIMARY KEY (stop_id, landmark_id),
  FOREIGN KEY (stop_id) REFERENCES bus_stops(stop_id) ON DELETE CASCADE,
  FOREIGN KEY (landmark_id) REFERENCES landmarks(landmark_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS boarding_points (
  boarding_point_id INT AUTO_INCREMENT PRIMARY KEY,
  stop_id INT NOT NULL,
  direction ENUM('mapusa_to_casarvarnem','casarvarnem_to_mapusa') NOT NULL,
  description VARCHAR(255),
  road_side ENUM('left','right','both','unknown') NOT NULL DEFAULT 'unknown',
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  verification_status ENUM('not_checked','candidate','field_verified') NOT NULL DEFAULT 'not_checked',
  field_notes TEXT,
  FOREIGN KEY (stop_id) REFERENCES bus_stops(stop_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS saved_places (
  saved_place_id INT AUTO_INCREMENT PRIMARY KEY,
  user_label VARCHAR(100) NOT NULL,
  stop_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (stop_id) REFERENCES bus_stops(stop_id) ON DELETE CASCADE
);
