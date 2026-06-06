ALTER TABLE users
  ADD COLUMN IF NOT EXISTS password_hash TEXT;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE users
SET password_hash = CASE
  WHEN role = 'admin' THEN 'plain:Admin123!'
  ELSE 'plain:Resident123!'
END
WHERE password_hash IS NULL;

ALTER TABLE users
  ALTER COLUMN email SET NOT NULL;

ALTER TABLE users
  ALTER COLUMN password_hash SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'users_email_key'
  ) THEN
    ALTER TABLE users ADD CONSTRAINT users_email_key UNIQUE (email);
  END IF;
END $$;

ALTER TABLE collection_schedules
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE TABLE IF NOT EXISTS notification_delivery_logs (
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

ALTER TABLE collection_schedules
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE TABLE IF NOT EXISTS schedule_exceptions (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  zone VARCHAR(80) NOT NULL,
  exception_date DATE NOT NULL,
  exception_type VARCHAR(30) NOT NULL,
  title VARCHAR(150) NOT NULL,
  notes TEXT,
  adjusted_start_time TIME,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE pickup_requests
  ADD COLUMN IF NOT EXISTS photo_name VARCHAR(160);

ALTER TABLE pickup_requests
  ADD COLUMN IF NOT EXISTS photo_type VARCHAR(80);

ALTER TABLE pickup_requests
  ADD COLUMN IF NOT EXISTS photo_data_url TEXT;

CREATE TABLE IF NOT EXISTS missed_pickup_reports (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pickup_request_id INT REFERENCES pickup_requests(id) ON DELETE SET NULL,
  issue_type VARCHAR(40) NOT NULL,
  description TEXT NOT NULL,
  report_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'Open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'missed_pickup_reports_status_check'
  ) THEN
    ALTER TABLE missed_pickup_reports
      ADD CONSTRAINT missed_pickup_reports_status_check
      CHECK (status IN ('Open', 'In Review', 'Resolved'));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'schedule_exceptions_exception_type_check'
  ) THEN
    ALTER TABLE schedule_exceptions
      ADD CONSTRAINT schedule_exceptions_exception_type_check
      CHECK (exception_type IN ('Holiday', 'Delayed', 'Cancelled', 'Special Collection'));
  END IF;
END $$;
