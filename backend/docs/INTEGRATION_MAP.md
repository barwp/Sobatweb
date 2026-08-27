# Sobatweb Integration Map

| Feature | Frontend | API | Database | Status |
| --- | --- | --- | --- | --- |
| Login/session | `LoginView.vue`, `auth.store.ts` | `/auth/login`, `/auth/me`, `/auth/refresh`, `/auth/logout` | `users`, `refresh_tokens`, `login_attempts` | Connected |
| Register | `RegisterView.vue`, `auth.store.ts` | `/auth/register` | `schools`, `users`, `refresh_tokens` | Connected |
| School profile | dashboard settings | `/school/profile` | `schools` | API exists; FE pending |
| Website/theme/SEO | `website.store.ts`, editor | `/website`, `/website/theme`, `/website/seo` | `websites` | API exists; FE pending |
| Pages | dashboard pages | `/website/pages/*` | `pages` | API exists; FE pending |
| Sections | editor | `/pages/:pageId/sections`, `/sections/*` | `website_sections` | API exists; FE pending |
| Navigation | dashboard navigation | `/website/navigation/*` | `navigation_items` | API exists; FE pending |
| Media | dashboard media | `/media/*` | `media`, filesystem uploads | API exists; FE pending |
| Templates | dashboard/admin templates | `/templates/*`, `/admin/templates/*` | `templates` | API exists; FE pending |
| Subdomain | dashboard/onboarding | `/subdomains/check`, `/school/subdomain` | `subdomains`, `websites` | API exists; FE pending |
| Publish/public site | editor/public views | `/website/publish`, `/public/sites/*` | website-related tables | API exists; FE pending |
| Admin | admin views | `/admin/*` | multiple | API exists; FE pending |

The remaining legacy routes need incremental extraction into domain controllers, services, and repositories without changing their existing response contracts.
