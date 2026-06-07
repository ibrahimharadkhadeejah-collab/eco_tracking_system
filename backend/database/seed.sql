INSERT INTO users (full_name, phone, email, address, zone, password_hash, role)
VALUES
  ('Maria Santos', '09171234567', 'maria@example.com', 'Block 6, Green Park Homes', 'North Zone', 'scrypt$a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6$65b49779ca96b3afeb9f5b9a9db2bcca9378407cc18adbb23be2f0aa39296f64cff8a70736b4438aafc97795ce3a9dd8db9e2a1252b2897f2129f78fcae695a9', 'resident'),
  ('Jose Rivera', '09179876543', 'jose@example.com', 'Purok 2, Riverside', 'South Zone', 'scrypt$a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6$65b49779ca96b3afeb9f5b9a9db2bcca9378407cc18adbb23be2f0aa39296f64cff8a70736b4438aafc97795ce3a9dd8db9e2a1252b2897f2129f78fcae695a9', 'resident'),
  ('Admin User', '09990000000', 'admin@eco.local', 'Municipal Environment Office', 'Central Office', 'scrypt$a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6$ab10d0ac6f3f7b24f958ee7d56580f55c543edf632f744f0c609e63908ac57d66f94863effc2a814d7ef640dd46ff1c35387bf2f33638ff81e4a8cfce261db57', 'admin')
ON CONFLICT (phone) DO NOTHING;

INSERT INTO waste_types (name, description, preparation_notes)
VALUES
  ('Biodegradable', 'Food scraps, leaves, and compostable waste.', 'Use tightly sealed biodegradable bags.'),
  ('Recyclable', 'Plastic bottles, paper, cans, and cardboard.', 'Clean and dry items before pickup.'),
  ('Residual', 'Non-recyclable household waste.', 'Seal properly to avoid spills.'),
  ('Bulky Waste', 'Furniture, large broken items, and oversized trash.', 'Requires a pickup request before collection.')
ON CONFLICT (name) DO NOTHING;

INSERT INTO collection_schedules (zone, day_of_week, start_time, notes)
VALUES
  ('North Zone', 'Monday', '06:00', 'Place bins outside before 6:00 AM.'),
  ('North Zone', 'Thursday', '07:00', 'Clean and separate recyclable materials.'),
  ('South Zone', 'Tuesday', '06:30', 'Secure bags before pickup.'),
  ('South Zone', 'Friday', '07:00', 'Bulky waste requires prior request approval.'),
  ('East Zone', 'Wednesday', '06:00', 'Only sealed containers allowed.'),
  ('West Zone', 'Saturday', '08:00', 'Community collection point beside barangay hall.')
ON CONFLICT (zone, day_of_week, start_time) DO NOTHING;

INSERT INTO schedule_waste_types (schedule_id, waste_type_id)
SELECT cs.id, wt.id
FROM collection_schedules cs
JOIN waste_types wt ON
  (cs.zone = 'North Zone' AND cs.day_of_week = 'Monday' AND wt.name IN ('Biodegradable', 'Residual')) OR
  (cs.zone = 'North Zone' AND cs.day_of_week = 'Thursday' AND wt.name IN ('Recyclable')) OR
  (cs.zone = 'South Zone' AND cs.day_of_week = 'Tuesday' AND wt.name IN ('Biodegradable', 'Residual')) OR
  (cs.zone = 'South Zone' AND cs.day_of_week = 'Friday' AND wt.name IN ('Recyclable', 'Bulky Waste')) OR
  (cs.zone = 'East Zone' AND cs.day_of_week = 'Wednesday' AND wt.name IN ('Biodegradable', 'Residual')) OR
  (cs.zone = 'West Zone' AND cs.day_of_week = 'Saturday' AND wt.name IN ('Recyclable', 'Residual'))
ON CONFLICT DO NOTHING;

INSERT INTO pickup_requests (user_id, waste_type_id, preferred_pickup_date, notes, status)
SELECT u.id, wt.id, DATE '2026-04-27', 'Old chair and broken plastic cabinet', 'Pending'
FROM users u
JOIN waste_types wt ON wt.name = 'Bulky Waste'
WHERE u.phone = '09171234567'
  AND NOT EXISTS (
    SELECT 1
    FROM pickup_requests pr
    WHERE pr.user_id = u.id
      AND pr.waste_type_id = wt.id
      AND pr.preferred_pickup_date = DATE '2026-04-27'
  );

INSERT INTO pickup_requests (user_id, waste_type_id, preferred_pickup_date, notes, status)
SELECT u.id, wt.id, DATE '2026-04-26', 'Separated bottles and cardboard', 'Approved'
FROM users u
JOIN waste_types wt ON wt.name = 'Recyclable'
WHERE u.phone = '09179876543'
  AND NOT EXISTS (
    SELECT 1
    FROM pickup_requests pr
    WHERE pr.user_id = u.id
      AND pr.waste_type_id = wt.id
      AND pr.preferred_pickup_date = DATE '2026-04-26'
  );

INSERT INTO schedule_exceptions (
   zone,
   exception_date,
   exception_type,
   title,
   notes,
   adjusted_start_time,
   is_active
)
SELECT
   'North Zone',
   (CURRENT_DATE + INTERVAL '5 days')::date,
   'Holiday',
   'Barangay holiday collection adjustment',
   'Collection trucks will arrive later than usual because of the barangay holiday program.',
   '08:30',
   TRUE
WHERE NOT EXISTS (
   SELECT 1
   FROM schedule_exceptions se
   WHERE se.zone = 'North Zone'
     AND se.exception_date = (CURRENT_DATE + INTERVAL '5 days')::date
     AND se.title = 'Barangay holiday collection adjustment'
);

-- Phase 2: Sample Trucks
INSERT INTO trucks (license_plate, vehicle_type, capacity_kg, assigned_zone)
VALUES
   ('ECO-001', 'Garbage Truck', 5000, 'North Zone'),
   ('ECO-002', 'Recycling Truck', 3000, 'South Zone'),
   ('ECO-003', 'Garbage Truck', 5000, 'East Zone'),
   ('ECO-004', 'Garbage Truck', 5000, 'West Zone')
ON CONFLICT (license_plate) DO NOTHING;

-- Phase 2: Sample Truck Assignments
INSERT INTO truck_assignments (truck_id, schedule_id, assigned_date, is_active)
SELECT
   t.id,
   cs.id,
   CURRENT_DATE,
   TRUE
FROM trucks t
JOIN collection_schedules cs ON (
   (t.assigned_zone = cs.zone) OR
   (t.assigned_zone IS NULL AND cs.zone IN ('North Zone', 'South Zone', 'East Zone', 'West Zone'))
)
WHERE t.license_plate IN ('ECO-001', 'ECO-002', 'ECO-003', 'ECO-004')
  AND NOT EXISTS (
    SELECT 1 FROM truck_assignments ta 
    WHERE ta.truck_id = t.id 
      AND ta.schedule_id = cs.id 
      AND ta.assigned_date = CURRENT_DATE
  );

-- Phase 2: Sample Announcements
INSERT INTO announcements (title, message, type, target_zone, created_by)
SELECT
   'System Maintenance Notice',
   'The EcoTracking system will undergo maintenance tonight from 2AM to 4AM. Service may be temporarily unavailable.',
   'Maintenance',
   NULL, -- All zones
   u.id
FROM users u
WHERE u.role = 'admin'
  AND NOT EXISTS (
    SELECT 1 FROM announcements a 
    WHERE a.title = 'System Maintenance Notice'
  );

INSERT INTO announcements (title, message, type, target_zone, created_by)
SELECT
   'Holiday Schedule Update',
   'Please note adjusted pickup times for the upcoming barangay holiday. Check the schedule page for details.',
   'General',
   'North Zone',
   u.id
FROM users u
WHERE u.role = 'admin'
  AND NOT EXISTS (
    SELECT 1 FROM announcements a 
    WHERE a.title = 'Holiday Schedule Update'
  );
