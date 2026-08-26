-- Composite indexes aligned with tenant-scoped list and ordering queries.
CREATE INDEX idx_sections_website_order
  ON website_sections (website_id, sort_order);

CREATE INDEX idx_media_school_created
  ON media (school_id, created_at);

CREATE INDEX idx_logs_school_created
  ON activity_logs (school_id, created_at);

CREATE INDEX idx_subdomains_school
  ON subdomains (school_id);
