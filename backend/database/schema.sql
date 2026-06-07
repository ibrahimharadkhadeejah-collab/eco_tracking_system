DROP TABLE IF EXISTS notification_delivery_logs;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS missed_pickup_reports;
DROP TABLE IF EXISTS schedule_exceptions;
DROP TABLE IF EXISTS pickup_requests;
DROP TABLE IF EXISTS schedule_waste_types;
DROP TABLE IF EXISTS collection_schedules;
DROP TABLE IF EXISTS waste_types;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) UNIQUE,
  email VARCHAR(120) NOT NULL UNIQUE,
  address TEXT NOT NULL,
  zone VARCHAR(80) NOT NULL,
  password_hash TEXT,
  google_id VARCHAR(255) UNIQUE,
  role VARCHAR(20) NOT NULL DEFAULT 'resident',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE waste_types (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  description TEXT,
  preparation_notes TEXT
);

CREATE TABLE collection_schedules (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  zone VARCHAR(80) NOT NULL,
  day_of_week VARCHAR(20) NOT NULL,
  start_time TIME NOT NULL,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (zone, day_of_week, start_time)
);

CREATE TABLE schedule_exceptions (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  zone VARCHAR(80) NOT NULL,
  exception_date DATE NOT NULL,
  exception_type VARCHAR(30) NOT NULL,
  title VARCHAR(150) NOT NULL,
  notes TEXT,
  adjusted_start_time TIME,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (exception_type IN ('Holiday', 'Delayed', 'Cancelled', 'Special Collection'))
);

CREATE TABLE schedule_waste_types (
  schedule_id INT NOT NULL REFERENCES collection_schedules(id) ON DELETE CASCADE,
  waste_type_id INT NOT NULL REFERENCES waste_types(id) ON DELETE CASCADE,
  PRIMARY KEY (schedule_id, waste_type_id)
);

CREATE TABLE pickup_requests (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  waste_type_id INT NOT NULL REFERENCES waste_types(id),
  preferred_pickup_date DATE NOT NULL,
  notes TEXT,
  photo_name VARCHAR(160),
  photo_type VARCHAR(80),
  photo_data_url TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (status IN ('Pending', 'Approved', 'Completed', 'Cancelled'))
);

CREATE TABLE missed_pickup_reports (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pickup_request_id INT REFERENCES pickup_requests(id) ON DELETE SET NULL,
  issue_type VARCHAR(40) NOT NULL,
  description TEXT NOT NULL,
  report_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'Open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (status IN ('Open', 'In Review', 'Resolved'))
);

CREATE TABLE notifications (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(30) NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE notification_delivery_logs (
   id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   notification_id INT REFERENCES notifications(id) ON DELETE CASCADE,
   channel VARCHAR(20) NOT NULL,
   provider VARCHAR(40) NOT NULL,
   recipient VARCHAR(160) NOT NULL,
   status VARCHAR(20) NOT NULL,
   external_id VARCHAR(120),
   error_message TEXT,
   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Phase 2: Truck Management
CREATE TABLE trucks (
   id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   license_plate VARCHAR(20) NOT NULL UNIQUE,
   vehicle_type VARCHAR(50) NOT NULL, -- e.g., 'Garbage Truck', 'Recycling Truck'
   capacity_kg INTEGER,
   is_active BOOLEAN NOT NULL DEFAULT TRUE,
   assigned_zone VARCHAR(80),
   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
   updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE truck_assignments (
   id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   truck_id INT NOT NULL REFERENCES trucks(id) ON DELETE CASCADE,
   schedule_id INT NOT NULL REFERENCES collection_schedules(id) ON DELETE CASCADE,
   assigned_date DATE NOT NULL DEFAULT CURRENT_DATE,
   is_active BOOLEAN NOT NULL DEFAULT TRUE,
   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
   updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
   UNIQUE(truck_id, schedule_id, assigned_date)
);

-- Phase 2: Announcements
CREATE TABLE announcements (
   id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   title VARCHAR(200) NOT NULL,
   message TEXT NOT NULL,
   type VARCHAR(30) NOT NULL DEFAULT 'General', -- General, Emergency, Maintenance, etc.
   target_zone VARCHAR(80), -- NULL for all zones
   is_active BOOLEAN NOT NULL DEFAULT TRUE,
   starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
   ends_at TIMESTAMPTZ,
   created_by INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
   updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_trucks_zone ON trucks(assigned_zone);
CREATE INDEX idx_truck_assignments_schedule ON truck_assignments(schedule_id);
CREATE INDEX idx_announcements_zone ON announcements(target_zone);
CREATE INDEX idx_announcements_active ON announcements(is_active) WHERE is_active = TRUE;

-- Phase 3: Weather Alerts
CREATE TABLE weather_alerts (
   id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   title VARCHAR(200) NOT NULL,
   description TEXT NOT NULL,
   severity VARCHAR(20) NOT NULL, -- 'Info', 'Warning', 'Severe', 'Extreme'
   zone VARCHAR(80), -- NULL for all zones
   alert_start TIMESTAMPTZ NOT NULL,
   alert_end TIMESTAMPTZ,
   source VARCHAR(100), -- e.g., 'Weather Service', 'Admin Manual'
   external_alert_id VARCHAR(100),
   is_active BOOLEAN NOT NULL DEFAULT TRUE,
   is_dismissed BOOLEAN NOT NULL DEFAULT FALSE,
   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
   updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
   CHECK (severity IN ('Info', 'Warning', 'Severe', 'Extreme'))
);

CREATE INDEX idx_weather_alerts_zone ON weather_alerts(zone);
CREATE INDEX idx_weather_alerts_active ON weather_alerts(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_weather_alerts_start ON weather_alerts(alert_start);

CREATE INDEX idx_users_zone ON users(zone);
CREATE INDEX idx_pickup_requests_status ON pickup_requests(status);
CREATE INDEX idx_pickup_requests_date ON pickup_requests(preferred_pickup_date);
CREATE INDEX idx_collection_schedules_zone ON collection_schedules(zone);
CREATE INDEX idx_schedule_exceptions_date ON schedule_exceptions(exception_date);
CREATE INDEX idx_missed_pickup_reports_status ON missed_pickup_reports(status);
