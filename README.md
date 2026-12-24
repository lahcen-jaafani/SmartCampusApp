# SmartCampus App

SmartCampus is a full-stack university campus management platform built with **Spring Boot 3 (Java 17+)**, **Angular 19**, and **MySQL 8**, packaged with a complete DevOps toolchain (**Docker Compose**, **Kubernetes**, **Jenkins**, **Terraform**, and **Ansible**).

## Architecture & Module Map

| Module / Directory | Responsibility | Documentation |
|---|---|---|
| `SmartCampus-backend/` | Spring Boot REST API, JWT auth, JPA/MySQL persistence, Excel import, file storage | [SmartCampus-backend/README.md](SmartCampus-backend/README.md) |
| `SmartCampus-frontend/` | Angular 19 SPA with Material UI, role-based routes, dashboards, Excel export, Nginx image | [SmartCampus-frontend/README.md](SmartCampus-frontend/README.md) |
| `K8S/` | Kubernetes manifests for ConfigMap/Secret, MySQL PVC, Backend, and Frontend | [K8S/README.md](K8S/README.md) |
| `infra/terraform/` | Terraform configuration and reusable `web` module provisioning Docker containers | [infra/terraform/README.md](infra/terraform/README.md) |
| `tp-ansible/` | Terraform SSH-enabled Docker nodes + Ansible Nginx role + Jenkins pipeline | [tp-ansible/README.md](tp-ansible/README.md) |
| `docker-compose.yml` | Local multi-container stack (MySQL + Backend + Frontend) | See below |
| `Jenkinsfile` / `Jenkinsfile.terraform` | CI/CD pipelines for application build/deploy and Terraform provisioning | See module READMEs |
| `uploads/` | Sample/runtime uploaded media files | Served via `/uploads/**` |

## Default Accounts

Seeded automatically on first backend startup by `DataInitializer`:

| Role | Email | Password |
|---|---|---|
| `ADMINISTRATOR` | `admin@school.com` | `admin123` |
| `PROFESSOR` | `prof@school.com` | `prof@123` |

## Quick Start (Docker Compose)

Prerequisites: **Docker** and **Docker Compose**.

```bash
# Build and launch MySQL, Backend (8090), and Frontend (80)
docker compose up --build -d

# Inspect logs
docker compose logs -f

# Stop services (add -v to wipe database volume)
docker compose down
```

| Service | URL |
|---|---|
| Frontend (Angular + Nginx reverse proxy) | `http://localhost` |
| Backend REST API (Spring Boot) | `http://localhost:8090` |
| MySQL 8 | `localhost:3306` (`smartcampus_db`) |

## Local Development (Without Docker)

1. Start a local MySQL 8 instance (database `smartcampus_db` is auto-created).
2. Run the backend:
   ```bash
   cd SmartCampus-backend
   ./mvnw spring-boot:run
   ```
3. Run the frontend:
   ```bash
   cd SmartCampus-frontend
   npm install --legacy-peer-deps
   npm start
   ```
   Open `http://localhost:4200`.

## Deployment & Automation

- **Kubernetes**: See [K8S/README.md](K8S/README.md) (`NodePort` 30090 backend, 30091 frontend).
- **Terraform (Docker provider)**: See [infra/terraform/README.md](infra/terraform/README.md) and `Jenkinsfile.terraform`.
- **Terraform + Ansible**: See [tp-ansible/README.md](tp-ansible/README.md) and `tp-ansible/Jenkinsfile`.
- **Application CI/CD**: Root `Jenkinsfile` builds the JAR and Angular bundle, deploys both services, and verifies health.
