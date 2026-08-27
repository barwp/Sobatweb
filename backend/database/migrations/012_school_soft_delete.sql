ALTER TABLE schools
  MODIFY status ENUM('active','suspended','pending','deleted') NOT NULL DEFAULT 'active';
