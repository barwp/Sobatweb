ALTER TABLE website_sections
  ADD COLUMN anchor VARCHAR(191) NULL AFTER type;

UPDATE website_sections
SET anchor = CONCAT(REPLACE(type, '_', '-'), '-', id)
WHERE anchor IS NULL OR anchor = '';

ALTER TABLE website_sections
  MODIFY anchor VARCHAR(191) NOT NULL,
  ADD UNIQUE KEY uq_section_anchor (page_id, anchor);

ALTER TABLE navigation_items
  ADD COLUMN link_target JSON NULL AFTER url;

UPDATE navigation_items
SET link_target = CASE
  WHEN url REGEXP '^https?://' THEN JSON_OBJECT('type', 'external', 'url', url, 'newTab', target = '_blank')
  WHEN url LIKE '#%' THEN JSON_OBJECT('type', 'section', 'sectionId', '')
  ELSE JSON_OBJECT('type', 'none')
END
WHERE link_target IS NULL;
