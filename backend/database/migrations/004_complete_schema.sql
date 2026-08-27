ALTER TABLE schools
  ADD COLUMN postal_code VARCHAR(10) NULL AFTER province;

ALTER TABLE pages
  ADD COLUMN title VARCHAR(191) NULL AFTER slug,
  ADD COLUMN seo JSON NULL AFTER sort_order;

ALTER TABLE media
  ADD COLUMN alt_text VARCHAR(255) NULL AFTER mime_type;

ALTER TABLE templates
  ADD COLUMN slug VARCHAR(191) NULL AFTER name;

UPDATE templates
SET slug = CONCAT('template-', id)
WHERE slug IS NULL OR slug = '';

ALTER TABLE templates
  MODIFY slug VARCHAR(191) NOT NULL,
  ADD UNIQUE KEY uq_templates_slug (slug);

CREATE INDEX idx_users_school ON users (school_id);
CREATE INDEX idx_websites_status ON websites (status);
CREATE INDEX idx_pages_order ON pages (website_id, sort_order);
CREATE INDEX idx_sections_order ON website_sections (page_id, sort_order);
CREATE INDEX idx_nav_order ON navigation_items (website_id, sort_order);
CREATE INDEX idx_media_website ON media (website_id);
CREATE INDEX idx_subdomains_website ON subdomains (website_id);
CREATE INDEX idx_logs_user ON activity_logs (user_id);

