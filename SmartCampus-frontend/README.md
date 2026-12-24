# SmartCampus Frontend

Angular 19 single-page application providing role-based dashboards and academic workflows for Administrators, Professors, and Students.

## Structure & Responsibilities

| Path | Responsibility |
|---|---|
| `src/app/app.config.ts` | Application providers: router, `provideHttpClient(withInterceptorsFromDi())`, `AuthInterceptor`, French locale (`fr`), Material & Tabler icons. |
| `src/app/app.routes.ts` | Top-level routes (`FullComponent` shell, `/tableauBord`, `/ui-components/*`, `/authentication/login`). |
| `src/app/guards/` | `AuthGuard` (verifies non-expired JWT via `AuthService.isAuthenticated()`) and `RoleGuard` (enforces route `data.roles`). |
| `src/app/layouts/` | `FullComponent` (top strip, responsive sidebar, main content outlet) and `BlankComponent` (standalone auth layout). |
| `src/app/services/` | Consolidated HTTP & state services: `AuthService`, `AuthInterceptor`, `GenericService`, `StudentService`, `ProfService`, `UserService`, `DepartementService`, `MajorService`, `ModuleService`, `NotesService`, `AbsenceService`, `AnounceService`, `CoreService`, `NavService`. |
| `src/app/models/` | TypeScript interfaces matching backend DTOs (`User`, `Student`, `Prof`, `Departement`, `Major`, `Module`, `Note`, `Absence`, `Anounce`, etc.). |
| `src/app/shared/academic-options.ts` | Shared constants (`ACCESS_TOKEN_KEY`, `SEMESTERS`, `NIVEAUX`, `SESSION_TYPES`), `generateAcademicYears()`, and `escapeHtml()`. |
| `src/app/pages/authentication/login/` | Login form authenticating against `/auth/login`. |
| `src/app/pages/ui-components/` | Feature pages: `dashboard`, `anounces` & `announces-detaille`, `departments` & `departement-details` & `departments-managment`, `majors` & `add-major` & `major-managmaent`, `modules` & `add-module`, `tables` (student filter/edit/Excel export), `add-student` (with Excel bulk import), `add-prof`, `add-admin`, `notes`, `notes-for-prof`, `note-for-admin`, `note-for-student`, `absences`, `absences-for-prof`, `mes-absences`, `forget-password`, `reset-password`, and base `GenericCrudComponent`. |
| `src/assets/scss/` | Angular Material theme overrides, layout styles, and design system variables loaded via `src/styles.scss`. |
| `src/environments/` | `environment.ts` (`http://localhost:8090` for local dev) and `environment.prod.ts` (`''` relative URL for Nginx reverse proxy). |
| `Dockerfile` & `nginx.conf` | Multi-stage Node 22 build + Nginx server with SPA fallback and `/api/`, `/auth/`, `/uploads/` reverse proxy to `backend:8090`. |

## Key Interactions

- **Authentication**: `AuthService` persists the JWT under `access_token` and user profile under `user`. `AuthInterceptor` automatically attaches `Authorization: Bearer <token>` to every `HttpClient` call.
- **API Routing**: In development, requests go directly to `http://localhost:8090`. In Docker/production (`environment.prod.ts`), relative `/api/...`, `/auth/...`, and `/uploads/...` paths are proxied by `nginx.conf` to the backend container.

## Key Dependencies (`package.json`)

- Angular 19 (`@angular/*`, `@angular/material`, `@angular/cdk`)
- `apexcharts` & `ng-apexcharts` (dashboard visualizations)
- `xlsx` & `file-saver` (Excel export)
- `sweetalert2` (confirmation/status dialogs)
- `jwt-decode` (JWT expiration & payload inspection)
- `angular-tabler-icons` & `ngx-scrollbar`

## Development & Build

```bash
npm install --legacy-peer-deps

# Local dev server (http://localhost:4200)
npm start

# Production build (dist/Modernize)
npm run build -- --configuration production

# Unit tests
npm test
```

## Extending the Frontend

1. Create standalone feature components under `src/app/pages/ui-components/` — **do not** import `HttpClientModule` in standalone components (root `provideHttpClient` ensures `AuthInterceptor` runs).
2. Add routes in `src/app/pages/ui-components/ui-components.routes.ts` with `AuthGuard` and `RoleGuard` (`data: { roles: [...] }`).
3. Put API calls in `src/app/services/` extending `GenericService<T, number>` and reuse constants/helpers from `src/app/shared/academic-options.ts`.
