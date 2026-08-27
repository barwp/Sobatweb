-- Match the actual media listing order and the public hidden-section filter.
DROP INDEX idx_media_school_created ON media;

CREATE INDEX idx_media_school_id
  ON media (school_id, id);

CREATE INDEX idx_sections_website_visibility_order
  ON website_sections (website_id, hidden, sort_order);
