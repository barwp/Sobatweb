UPDATE websites AS website
JOIN templates AS template ON template.id = website.template_id
SET website.theme = JSON_SET(
  COALESCE(website.theme, JSON_OBJECT()),
  '$.templateVariant',
  JSON_UNQUOTE(JSON_EXTRACT(template.default_theme, '$.templateVariant'))
)
WHERE JSON_EXTRACT(template.default_theme, '$.templateVariant') IS NOT NULL
  AND JSON_EXTRACT(website.theme, '$.templateVariant') IS NULL;
