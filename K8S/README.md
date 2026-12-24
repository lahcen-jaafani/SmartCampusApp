# Kubernetes Manifests (`K8S/`)

Declarative Kubernetes deployment manifests for running the full SmartCampus stack (MySQL, Spring Boot backend, Angular frontend) on a cluster such as Minikube, Kind, or Docker Desktop.

## Structure & Responsibilities

| Path | Kind | Responsibility |
|---|---|---|
| `config/configmap.yaml` | `ConfigMap` (`app-config`) | Shared non-sensitive config: `mysql-host` (`mysql`), `mysql-db` (`smartcampus_db`), `backend-url` (`http://smartcampus`). |
| `config/secret.yaml` | `Secret` (`db-secret`) | Base64-encoded MySQL credentials (`username`, `password`). |
| `MYSQL/mysql-pvc.yaml` | `PersistentVolumeClaim` (`mysql-pvc`) | 5Gi persistent volume for `/var/lib/mysql`. |
| `MYSQL/mysql-deployment.yaml` | `Deployment` (`mysql`) | Single-replica MySQL 8.0 (`Recreate` strategy) with TCP readiness probe on port `3306`. |
| `MYSQL/mysql-service.yaml` | `Service` (`mysql`) | Headless service (`clusterIP: None`) exposing port `3306` internally. |
| `BACK/backend-deployment.yaml` | `Deployment` (`smartcampus`) | 3 replicas of `SmartCampus-backend`, wired to `app-config` and `db-secret` with readiness/liveness probes on `8090`. |
| `BACK/backend-service.yaml` | `Service` (`smartcampus`) | `NodePort` service mapping port `80` -> `8090` (NodePort `30090`). |
| `FRONT/frontend-deployment.yaml` | `Deployment` (`smartcampus-frontend`) | Nginx container serving the Angular production bundle on port `80`. |
| `FRONT/frontend-service.yaml` | `Service` (`smartcampus-frontend`) | `NodePort` service exposing port `80` on NodePort `30091`. |

## Component Interactions

```
Browser ──► smartcampus-frontend (NodePort 30091)
        ──► smartcampus backend  (NodePort 30090 / ClusterIP :80 -> :8090)
                    │
                    ▼
              mysql service (:3306) ──► mysql-pvc (5Gi)
```

All deployments read shared coordinates from `app-config` and credentials from `db-secret`.

## Prerequisites

- Running Kubernetes cluster (`minikube`, `kind`, or managed cluster) with a default `StorageClass`.
- `kubectl` configured against the target cluster.

## Deploy, Verify & Teardown

```bash
# Apply in dependency order
kubectl apply -f K8S/config/
kubectl apply -f K8S/MYSQL/
kubectl apply -f K8S/BACK/
kubectl apply -f K8S/FRONT/

# Inspect status and logs
kubectl get pods,svc,pvc
kubectl logs -l app=smartcampus

# Access via cluster node IP (e.g. minikube ip)
# Backend:  http://<NODE_IP>:30090
# Frontend: http://<NODE_IP>:30091

# Remove all resources
kubectl delete -f K8S/FRONT/ -f K8S/BACK/ -f K8S/MYSQL/ -f K8S/config/
```

## Modifying & Extending

- **Image updates**: Change `spec.template.spec.containers[0].image` in `BACK/backend-deployment.yaml` or `FRONT/frontend-deployment.yaml` and re-apply.
- **Credentials**: Replace base64 values in `config/secret.yaml` before deploying to shared or production clusters (never commit real production secrets).
- **Ingress**: To replace NodePorts with domain-based routing, add an `Ingress` manifest targeting services `smartcampus-frontend:80` and `smartcampus:80`.
