# SobatBE API

Base URL: `http://localhost:8000/api`. Endpoint protected memakai `Authorization: Bearer <token>`. Semua respons memiliki `success`, `message`, dan `data` atau `errors`.

## Endpoints

| Method                    | URL                                       | Auth/role | Kegunaan                                  |
| ------------------------- | ----------------------------------------- | --------- | ----------------------------------------- |
| POST                      | `/auth/register`                          | Public    | Register school + user dalam transaction  |
| POST                      | `/auth/login`                             | Public    | Login dan memperoleh JWT                  |
| GET                       | `/auth/me`                                | JWT       | Session user                              |
| POST                      | `/auth/logout`                            | JWT       | Logout client-side token                  |
| GET/PUT                   | `/school/profile`                         | School    | Profil tenant                             |
| GET                       | `/onboarding`                             | School    | Status onboarding                         |
| PUT                       | `/onboarding/school`                      | School    | Data sekolah                              |
| POST                      | `/onboarding/check-subdomain`             | School    | Cek nama                                  |
| PUT                       | `/onboarding/template`                    | School    | Pilih template                            |
| PUT                       | `/onboarding/subdomain`                   | School    | Pilih domain                              |
| POST                      | `/onboarding/complete`                    | School    | Generate dan publish secara transactional |
| GET/PUT                   | `/website`                                | School    | Website aktif                             |
| PUT                       | `/website/theme`, `/website/seo`          | School    | JSON theme/SEO                            |
| POST                      | `/website/publish`                        | School    | Publish                                   |
| GET                       | `/website/preview`                        | School    | Preview URL                               |
| GET/POST                  | `/website/pages`                          | School    | List/create pages                         |
| GET/PUT/DELETE            | `/website/pages/:id`                      | School    | Page tenant                               |
| PUT                       | `/website/pages/reorder`                  | School    | Reorder pages                             |
| GET/POST                  | `/pages/:pageId/sections`                 | School    | List/create sections                      |
| GET/PUT/DELETE            | `/sections/:id`                           | School    | Section tenant                            |
| POST                      | `/sections/:id/duplicate`                 | School    | Duplicate                                 |
| PUT                       | `/sections/reorder`, `/sections/:id/move` | School    | Reorder/move                              |
| GET/POST                  | `/website/navigation`                     | School    | List/create navigation                    |
| PUT/DELETE                | `/website/navigation/:id`                 | School    | Update/delete navigation                  |
| PUT                       | `/website/navigation/reorder`             | School    | Reorder navigation                        |
| GET/POST/DELETE           | `/media[/:id]`                            | School    | Paginated upload library                  |
| GET                       | `/templates[/:id]`                        | School    | Active templates                          |
| POST                      | `/website/template/:templateId`           | School    | Switch without deleting content           |
| GET                       | `/subdomains/check?name=sobat`            | Public    | Availability                              |
| GET/PUT                   | `/school/subdomain`                       | School    | Tenant subdomain                          |
| GET                       | `/activity-logs`                          | School    | Tenant logs                               |
| GET                       | `/admin/dashboard`                        | Admin     | Metrics                                   |
| GET/POST/PUT/PATCH/DELETE | `/admin/schools...`                       | Admin     | School management                         |
| GET                       | `/admin/websites[/:id]`                   | Admin     | Website management                        |
| GET/POST/PUT/PATCH/DELETE | `/admin/templates...`                     | Admin     | Template management                       |
| GET/PATCH                 | `/admin/subdomains...`                    | Admin     | Domain management                         |
| GET                       | `/admin/activity-logs`                    | Admin     | All logs                                  |
| GET                       | `/public/sites/:subdomain`                | Public    | Published site                            |
| GET                       | `/public/sites/:subdomain/pages/:slug`    | Public    | Published page                            |

## Examples

```bash
curl -X POST http://localhost:8000/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin@smksobat.sch.id","password":"password123"}'
curl http://localhost:8000/api/auth/me -H "Authorization: Bearer TOKEN"
curl -X PUT http://localhost:8000/api/sections/1 -H "Authorization: Bearer TOKEN" -H "Content-Type: application/json" -d '{"title":"Judul baru","content":{"text":"Isi"}}'
curl -X POST http://localhost:8000/api/media -H "Authorization: Bearer TOKEN" -F "file=@logo.png" -F "category=logo"
curl http://localhost:8000/api/subdomains/check?name=sobat
curl http://localhost:8000/api/admin/dashboard -H "Authorization: Bearer ADMIN_TOKEN"
curl http://localhost:8000/api/public/sites/sobat
```

Register memakai JSON `schoolName`, `npsn`, `personInCharge`, `email`, `password`. Validation mengembalikan 400; conflict email/NPSN mengembalikan 409; auth 401; role/tenant 403; resource hilang 404.
