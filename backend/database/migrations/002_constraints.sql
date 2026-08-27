ALTER TABLE templates ADD UNIQUE KEY uq_templates_name (name);
ALTER TABLE schools MODIFY description TEXT NULL, MODIFY address TEXT NULL;
ALTER TABLE website_sections MODIFY title VARCHAR(255) NULL;
