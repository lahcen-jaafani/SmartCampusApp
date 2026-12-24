# Automated Provisioning & Configuration (`tp-ansible/`)

End-to-end Infrastructure-as-Code + Configuration Management lab combining **Terraform** (creates SSH-accessible Ubuntu Docker nodes and generates an Ansible inventory) with **Ansible** (installs and configures Nginx + encrypted application secrets) and a **Jenkins** pipeline.

## Structure & Responsibilities

| Path | Responsibility |
|---|---|
| `terraform/main.tf` | Builds the `smartcampus-noeud:1.0` Ubuntu 24.04 SSH image and provisions two containers: `web1` (SSH `2221`, HTTP `8091`) and `web2` (SSH `2222`, HTTP `8092`). |
| `terraform/noeud/Dockerfile` & `cle.pub` | Ubuntu 24.04 node with `openssh-server`, `python3`, passwordless sudo user `deploy`, and SSH public key. |
| `terraform/hosts.tftpl` & `outputs.tf` | Renders the Ansible INI inventory (`[web]`) dynamically from `local.noeuds`. |
| `ansible/ansible.cfg` | Configures default inventory (`inventaire/hosts.ini`), `remote_user = deploy`, SSH private key, and vault password file. |
| `ansible/site.yml` | Main playbook applying the `nginx` role to the `web` host group with privilege escalation (`become: true`). |
| `ansible/group_vars/web/` | Group variables (`vars.yml`) and Ansible Vault encrypted secrets (`vault.yml`). |
| `ansible/roles/nginx/` | Role installing/starting Nginx, deploying templated `index.html.j2`, `smartcampus.conf.j2`, and `/etc/smartcampus/app.env` (`app.env.j2`, `no_log: true`), with a reload handler. |
| `Jenkinsfile` | Pipeline running Terraform apply -> generating `ansible/inventaire/hosts.ini` -> syntax/lint check -> `ansible-playbook site.yml` using Jenkins credentials (`smartcampus-ssh`, `vault-pass`). |

## How Components Interact

```
terraform apply ──► Docker nodes (web1:2221/8091, web2:2222/8092)
       │
       └── terraform output -raw inventaire ──► ansible/inventaire/hosts.ini
                                                        │
                                                        ▼
                                            ansible-playbook site.yml
                                            (role: nginx + vault secrets)
```

## Prerequisites

- Docker, Terraform (`kreuzwerker/docker ~> 3.0`), Ansible, and `ansible-lint`
- Matching SSH key pair (`~/.ssh/smartcampus_tp` + public key in `terraform/noeud/cle.pub`)
- Ansible Vault password file (`ansible/.vault_pass`, gitignored)

## Running Locally

```bash
# 1. Provision nodes & export inventory
cd tp-ansible/terraform
terraform init
terraform apply -auto-approve
mkdir -p ../ansible/inventaire
terraform output -raw inventaire > ../ansible/inventaire/hosts.ini

# 2. Configure nodes with Ansible
cd ../ansible
ansible-playbook site.yml --syntax-check
ansible-playbook site.yml

# 3. Verify HTTP endpoints
curl -i http://127.0.0.1:8091
curl -i http://127.0.0.1:8092

# 4. Tear down
cd ../terraform && terraform destroy -auto-approve
```

## Extending

- **Add nodes**: Add entries to `local.noeuds` in `terraform/main.tf` with unique `ssh` and `http` ports; inventory generation updates automatically.
- **Add roles/config**: Add roles under `ansible/roles/` and reference them in `ansible/site.yml`. Store sensitive variables in `ansible/group_vars/web/vault.yml` via `ansible-vault edit`.
