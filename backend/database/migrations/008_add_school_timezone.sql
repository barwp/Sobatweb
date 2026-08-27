ALTER TABLE schools
  ADD COLUMN timezone VARCHAR(100) NOT NULL DEFAULT 'Asia/Jakarta' AFTER accreditation;
