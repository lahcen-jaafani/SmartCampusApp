# SmartCampus Backend

Spring Boot 3 REST API providing authentication, role-based academic management (departments, majors, modules, students, professors, grades, absences, announcements, statistics), Excel student import, and file uploads.

## Structure & Responsibilities

Base package: `src/main/java/org/sid/school_managementback/`

| Package / File | Responsibility |
|---|---|
| `SchoolManagementBackApplication.java` | Spring Boot entry point (`@EnableJpaRepositories`, `@EntityScan`). |
| `config/` | `DataInitializer` (seeds default admin & professor accounts), `WebConfig` (CORS including `PATCH` + `/uploads/**` static handler), `ModelMapperConfig`. |
| `security/` | `SecurityConfig`, `JwtUtil`, `JwtAuthenticationFilter`, `LoginRequest`, `JwtResponse` (stateless JWT auth + BCrypt). |
| `controler/` | REST endpoints: `AuthController`, `ForgotPasswordController`, `AdminController`, `ProfController`, `StudentController`, `DepartementController`, `MajorController`, `ModuleController`, `NoteController`, `AbsenceController`, `PostController`, `StatisticsController`, and reusable `GenericController`. |
| `service/` & `serviceImpl/` | Business logic interfaces and implementations (`StudentServiceImpl` with POI Excel import, `NoteServiceImpl` with average/observation calculation, `MajorServiceImpl`, `ModuleServiceImpl`, `FileStorageService`, `EmailService`, `StatisticsService`, etc.). |
| `entity/` | JPA entities (`User`, `Admin`, `Professor`, `Student`, `Departement`, `Major`, `Module`, `Note`, `Absence`, `Post`) and enums (`RoleName`, `ExamType`, `SessionType`, `PostType`). |
| `DTO/` & `mapper/` | Request/response DTOs and MapStruct mappers (`GenericMapper` + domain mappers). |
| `Repository/` | Spring Data JPA repositories with custom JPQL queries. |
| `exception/` | `ResourceNotFoundException`, `EntityNotFoundException`, `ErrorResponse`. |
| `src/main/resources/application.properties` | Server, MySQL/JPA, mail, frontend URL, and upload directory settings. |
| `Dockerfile` | Multi-stage Maven + Temurin 21 Alpine image exposing port `8090`. |

## Key Interactions

- **Frontend (`SmartCampus-frontend`)**: Consumes `/auth/**`, `/api/**`, and `/uploads/**` directly in dev (`http://localhost:8090`) or via Nginx reverse proxy in Docker.
- **Database**: Connects to MySQL (`smartcampus_db`) using `SPRING_DATASOURCE_*` environment variables (overridden in `docker-compose.yml` and `K8S/BACK/backend-deployment.yaml`).
- **Uploads**: `FileStorageService` stores sanitized images (`uploads/posts`) and PDFs (`uploads/pdfs`) under `app.upload.dir`.

## Key Dependencies (`pom.xml`)

- Spring Boot 3.1 (`web`, `data-jpa`, `security`, `validation`, `mail`)
- MySQL Connector/J & H2 (runtime)
- `io.jsonwebtoken` (`jjwt` 0.11.5) for JWT generation/validation
- MapStruct 1.5.5 + ModelMapper 3.1.1 + Lombok
- Apache POI (`poi-ooxml` 5.2.3) for Excel `.xlsx`/`.xls` student import

## Configuration & Environment Variables

| Property | Env Var | Default |
|---|---|---|
| `spring.datasource.url` | `SPRING_DATASOURCE_URL` | `jdbc:mysql://localhost:3306/smartcampus_db?createDatabaseIfNotExist=true` |
| `spring.datasource.username` | `SPRING_DATASOURCE_USERNAME` | `root` |
| `spring.datasource.password` | `SPRING_DATASOURCE_PASSWORD` | *(empty)* |
| `spring.mail.username` | `MAIL_USERNAME` | *(empty)* |
| `spring.mail.password` | `MAIL_PASSWORD` | *(empty)* |
| `app.frontend.url` | `APP_FRONTEND_URL` | `http://localhost:4200` |
| `app.upload.dir` | `APP_UPLOAD_DIR` | `uploads` |

## Build, Run & Test

```bash
# Compile
./mvnw test-compile

# Run unit tests (does not require MySQL)
./mvnw test -Dtest=FileStorageServiceTest

# Package JAR
./mvnw clean package -DskipTests

# Run locally
./mvnw spring-boot:run
```

## Extending the Backend

1. Add a JPA entity in `entity/`, DTO in `DTO/`, MapStruct mapper extending `GenericMapper` in `mapper/`, and repository extending `GenericRepository` in `Repository/`.
2. Extend `GenericServiceImpl` in `serviceImpl/` and `GenericController` in `controler/` to inherit standard CRUD endpoints automatically.
3. For file uploads, inject `FileStorageService` rather than writing raw `Files.copy` calls.
