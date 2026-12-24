# Terraform Infrastructure (`infra/terraform/`)

Infrastructure-as-Code configuration using Terraform and the Docker provider (`kreuzwerker/docker`) to provision containerized Nginx web instances for SmartCampus.

## Structure & Responsibilities

| File | Responsibility |
|---|---|
| `versions.tf` | Pins Terraform (`>= 1.10, < 2.0`), Docker provider (`kreuzwerker/docker ~> 4.2.0`), and Docker socket (`unix:///var/run/docker.sock`). |
| `variables.tf` | Input variables: `environment` (default `dev`) and `naming` (default `smartcampus`). |
| `main.tf` | Pulls `nginx:alpine` image and instantiates two web containers (`front` on `127.0.0.1:8081`, `demo` on `127.0.0.1:8082`) via the reusable `web` module. |
| `outputs.tf` | Exports container names (`front_name`, `demo_name`). |
| `modules/web/` | Reusable module (`main.tf`, `variables.tf`, `outputs.tf`, `versions.tf`) creating a `docker_container` with configurable `name`, `image_id`, and `host_port`. |

## Integration with CI/CD

The root [`Jenkinsfile.terraform`](../../Jenkinsfile.terraform) automates the full lifecycle inside `infra/terraform/`:
1. `terraform init -input=false`
2. `terraform fmt -check -recursive` & `terraform validate`
3. `terraform plan -out=tfplan` + manual approval gate
4. `terraform apply tfplan`
5. Verification against `http://127.0.0.1:8081` and `http://127.0.0.1:8082`
6. Optional `terraform destroy` when `DESTROY=true`

## Prerequisites

- Terraform `>= 1.10`
- Running Docker daemon accessible via `/var/run/docker.sock`

## Usage

```bash
cd infra/terraform

terraform init
terraform fmt -check -recursive
terraform validate
terraform plan -var="environment=dev" -var="naming=smartcampus"
terraform apply -var="environment=dev" -var="naming=smartcampus"

# Destroy when finished
terraform destroy -var="environment=dev" -var="naming=smartcampus"
```

## Extending

- Add new containers by declaring another `module "<name>"` block in `main.tf` pointing to `./modules/web` with a free `host_port`.
- Keep state files (`*.tfstate`) and plans (`*.tfplan`) untracked (covered by root `.gitignore`).
