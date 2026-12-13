[🇮🇷 فارسی](/projects/18-portfolio/README.fa.md)

# Portfolio — Full-Stack Docker Deployment (Manual + CI/CD)

> A real-world portfolio that goes **from zero to a live server**: React + Django + PostgreSQL, all in Docker, with **two deployment paths** — manual on a VPS and automatic with **GitHub Actions**.

---

## Why is this lesson different?

Until Lesson 17, everything stopped at the **build stage**. We built images, pushed them to Docker Hub, and… that was it. But **does the image sitting in Docker Hub actually run on a server?**

This lesson picks up exactly there: **from Registry to Production**.

We practice **two deployment paths**:

| Path | Tools | Scenario |
|------|-------|----------|
| **Manual** | SSH + `docker compose` + Certbot | Full-control VPS, good starting point |
| **Automatic** | GitHub Actions → Docker Hub → VPS | Real teams, zero-touch deploys |

This is the reference project for **Lesson 18** of the Docker Zero to Hero course.

---

## Features

- **Personal portfolio** with Hero, Skills, Projects, and Contact sections
- **Full admin** via Django Admin (add skills, projects, images)
- **Contact form** persisted to the database
- **Project image upload** (persistent volume)
- **JWT** ready for future APIs
- **Two compose files:** one for dev, one for production
- **Multi-stage Nginx** with an `envsubst` template and `${BACKEND_HOST}`
- **Non-root backend** (`appuser`) for security
- **Manual deployment** to any VPS + **free SSL** with Let's Encrypt ⭐
- **Automatic deployment** via GitHub Actions (CI/CD) ⭐
- **Runs on port `8093`**

---

## Architecture

Three main services + one one-shot service:

```text
┌──────────────────────────────────────────────────┐
│                      User                        │
└───────────────────────┬──────────────────────────┘
                        │
                        ▼
┌──────────────────────────────────────────────────┐
│              frontend (Nginx, port 8093)         │
│                                                  │
│  /            ──►  React static files            │
│  /api/        ──►  backend:8000                  │
│  /admin/      ──►  backend:8000                  │
│  /health/     ──►  backend:8000                  │
│  /static/     ──►  static_files volume           │
│  /media/      ──►  media_files volume ⭐         │
└───────────────────────┬──────────────────────────┘
                        │
                        ▼
┌──────────────────────────────────────────────────┐
│       backend (Django + Gunicorn, non-root)      │
└───────────────────────┬──────────────────────────┘
                        │
                        ▼
┌──────────────────────────────────────────────────┐
│              db (PostgreSQL 16)                  │
└──────────────────────────────────────────────────┘
```

| Service | Role | Port | Image pushed |
|---------|------|------|--------------|
| `backend` | Django API | internal 8000 | `<username>/portfolio-backend` ⭐ |
| `frontend` | React + Nginx | **8093** | `<username>/portfolio-frontend` ⭐ |
| `db` | PostgreSQL 16 | internal | `postgres:16` (not pushed) |
| `migrate` | One-shot (dev) | — | same as backend |

---

## ⭐ Why nginx with `${BACKEND_HOST}`?

In nginx, hardcoding `proxy_pass http://backend:8000` doesn't always work. If we bake that name into the image, it only works in our Compose. On a PaaS, or anywhere the service name is different, it breaks.

Standard solution: **template** + `envsubst`.

```text
frontend-react/
├── nginx.conf.template         ← contains ${BACKEND_HOST}
└── Dockerfile                  ← COPY to /etc/nginx/templates/
```

```nginx
location /api/ {
    proxy_pass http://${BACKEND_HOST}:8000;
    ...
}
```

In `compose.yaml`, we inject that variable:

```yaml
frontend:
  environment:
    - BACKEND_HOST=backend
```

The official `nginx:alpine` image processes the template with `envsubst` and writes the final `default.conf`. **The same image works in any environment.** ⭐

---

## 🔐 Why create the superuser manually instead of via env vars?

Using `DJANGO_SUPERUSER_PASSWORD` in `environment` is tempting but insecure:

| Problem | Why it matters |
|---------|----------------|
| Password visible in `docker inspect` | Anyone on the server can read it |
| Password visible in `/proc/<pid>/environ` | Other processes can read it |
| Re-created on every restart | Continuous exposure |
| Not used in professional templates (e.g. cookiecutter-django) | Non-standard |

**Correct way:** after deployment, do it once, consciously:

```bash
docker compose exec backend python manage.py createsuperuser
```

In production too, just with `-f compose.prod.yaml`.

---

## The two compose files

| Section | `compose.yaml` (dev) | `compose.prod.yaml` (prod) |
|---------|----------------------|----------------------------|
| `migrate` | `build: ./backend-django` | Removed — migrate runs in `entrypoint.sh` |
| `backend` | `build: ./backend-django` | `image: <username>/portfolio-backend:latest` |
| `frontend` | `build: ./frontend-react` | `image: <username>/portfolio-frontend:latest` |
| `db` | `image: postgres:16` | `image: postgres:16` (same) |

**`compose.prod.yaml` has no source code.** Only Docker + `.env` is required.

---

## Quick Start (development)

```bash
git clone https://github.com/QUANTORIS01/docker-zero-to-hero.git
cd docker-zero-to-hero/projects/18-portfolio

# .env for backend
cp backend-django/.env.example backend-django/.env

# .env for prod (optional, only if you want to test prod locally)
cp .env.example .env.prod.example

# Build and run
docker compose up --build
```

Open: <http://127.0.0.1:8093/>

### Create admin user (required, once)

```bash
docker compose exec backend python manage.py createsuperuser
```

Then <http://127.0.0.1:8093/admin/> → log in and add data.

---

## 🌐 Manual Deployment on a VPS (Path 1)

This is the **traditional, educational** method that works on any VPS (Hetzner, DigitalOcean, Contabo, ArvanCloud, Liara, etc.).

### 1. Prepare the images

```bash
docker build -t <DOCKERHUB_USERNAME>/portfolio-backend:latest ./backend-django
docker build -t <DOCKERHUB_USERNAME>/portfolio-frontend:latest ./frontend-react
docker login
docker push <DOCKERHUB_USERNAME>/portfolio-backend:latest
docker push <DOCKERHUB_USERNAME>/portfolio-frontend:latest
```

> 💡 If CI/CD is enabled, this step is automatic.

### 2. Prepare the server

```bash
# Install Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER && newgrp docker

# Install git
sudo apt update && sudo apt install -y git

# Open ports 80 and 443
sudo ufw allow 80/tcp && sudo ufw allow 443/tcp && sudo ufw enable
```

> ⚠️ **Don't forget** to open ports 80 and 443 in your cloud provider's **Security Group**.

### 3. Deploy

```bash
git clone https://github.com/QUANTORIS01/docker-zero-to-hero.git
cd docker-zero-to-hero/projects/18-portfolio

cp .env.example .env
nano .env
```

Required values in `.env`:

| Variable | Value |
|----------|-------|
| `DOCKERHUB_USERNAME` | Your Docker Hub username |
| `SECRET_KEY` | A long random string |
| `DEBUG` | `False` |
| `ALLOWED_HOSTS` | `your-domain.com,www.your-domain.com` |
| `CORS_ALLOWED_ORIGINS` | `https://your-domain.com` |
| `CSRF_TRUSTED_ORIGINS` | `https://your-domain.com` |
| `POSTGRES_PASSWORD` | A strong password |

```bash
docker compose -f compose.prod.yaml up -d

# Create superuser
docker compose -f compose.prod.yaml exec backend python manage.py createsuperuser
```

### 4. Free SSL with Let's Encrypt

```bash
# Temporarily stop frontend to free port 80
docker compose -f compose.prod.yaml stop frontend

# Get the certificate
sudo apt install -y certbot
sudo certbot certonly --standalone -d your-domain.com -d www.your-domain.com

# Bring it back up
docker compose -f compose.prod.yaml start frontend
```

Then put a host nginx (or an extra nginx container) in front of the frontend that loads the certificate. Auto-renewal is installed via cron — no manual work needed.

---

## 🤖 Automatic Deployment with CI/CD (Path 2)

When you `git push`, the **robot** does everything:

```text
┌─────────────┐
│  Developer  │
└──────┬──────┘
       │ git push
       ▼
┌─────────────┐
│   GitHub    │
└──────┬──────┘
       │ trigger
       ▼
┌─────────────────────────────────────────┐
│       GitHub Actions (robot)            │
│                                         │
│  1. test    → Django checks ✅          │
│  2. build   → Docker image (matrix)     │
│  3. push    → Docker Hub                │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────┐
│ Docker Hub  │
└──────┬──────┘
       │ pull
       ▼
┌─────────────┐
│  Production │  ← docker compose -f compose.prod.yaml pull && up -d
└─────────────┘
```

### Pipeline at a glance

| Trigger | Jobs | Result |
|---------|------|--------|
| Push to `main` | `test` → `build` (backend) + `build` (frontend) | image tags `main`, `latest`, `sha-*` |
| Pull Request | `test` (only) | tests without push |
| Tag `v1.0.0` | `test` → `build` | image tags `1.0.0`, `1.0` |

---

## Configuring GitHub Actions

### 1. Docker Hub account

If you don't have one: <https://hub.docker.com/signup>

### 2. Personal Access Token

- Docker Hub → Account Settings → **Personal access tokens**
- **Generate new token** named `github-actions`
- Permissions: **Read, Write, Delete**
- **Copy the token** (shown only once)

### 3. GitHub Secrets

In the repo → Settings → Secrets and variables → Actions:

| Secret | Value |
|--------|-------|
| `DOCKERHUB_USERNAME` | your Docker Hub username |
| `DOCKERHUB_TOKEN` | the token from step 2 |

> 💡 To enable automatic deploy to a VPS, also add: `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`.

### 4. Test

```bash
git add .github/workflows/ci-portfolio.yml
git commit -m "ci: add GitHub Actions workflow for portfolio"
git push
```

Open the Actions tab. You should see:

```text
✅ CI — Portfolio / Test backend
✅ CI — Portfolio / Build backend
✅ CI — Portfolio / Build frontend
```

**🎉 From now on, every `git push` produces a new image on Docker Hub.**

---

## Project Structure

```text
docker-zero-to-hero/                 ← repo root
├── .github/
│   └── workflows/
│       └── ci-portfolio.yml         ← CI/CD pipeline (at repo root!)
└── projects/
    ├── ...
    └── 18-portfolio/
        ├── .env.example             ← committed (prod template)
        ├── compose.yaml             ← local dev
        ├── compose.prod.yaml        ← production (no build)
        ├── README.md
        ├── README.fa.md
        ├── backend-django/
        │   ├── Dockerfile
        │   ├── entrypoint.sh        ← chown → migrate → collectstatic → gunicorn
        │   ├── requirements.txt
        │   ├── config/
        │   │   ├── settings.py
        │   │   └── urls.py          ← includes /health/
        │   ├── portfolio/
        │   └── .env.example
        └── frontend-react/
            ├── Dockerfile           ← multi-stage (node → nginx)
            ├── nginx.conf.template  ← with ${BACKEND_HOST}
            └── src/
```

**Note:** the CI/CD file (`.github/workflows/ci-portfolio.yml`) lives at the **repo root**, not inside `18-portfolio/`.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/skills/` | List skills |
| GET | `/api/projects/` | List projects |
| GET | `/api/projects/{slug}/` | Project detail |
| POST | `/api/contact/` | Submit contact form |
| GET | `/admin/` | Django admin panel |
| GET | `/health/` | Health check |

---

## 🧠 Practical Lessons (bugs we hit ourselves)

This project was born from a real set of bugs. **Each one is a lesson:**

### 1. PostgreSQL password only applies on first init

If the `postgres_data` volume already exists, changing `POSTGRES_PASSWORD` in `.env` has no effect. PostgreSQL only uses the env vars **the first time** (when the volume is empty).

| Symptom | Fix |
|---------|-----|
| `FATAL: password authentication failed` | `docker compose down -v` (dev) or `ALTER USER ... WITH PASSWORD '...';` (prod) |

### 2. Media volume is created as root

Docker creates volumes owned by `root`. If the backend runs as `USER appuser`, it cannot write to `/app/media` → `PermissionError` on image upload.

**Fix:** `chown -R appuser:appuser /app/media` in `entrypoint.sh` **before** `exec gosu appuser` (only root can chown). Order is critical.

```sh
if [ "$(id -u)" = "0" ]; then
    chown -R appuser:appuser /app/staticfiles
    chown -R appuser:appuser /app/media
    exec gosu appuser "$0" "$@"
fi
```

### 3. migrate must run before createsuperuser

If you run `createsuperuser` before `migrate`, the `auth_user` table doesn't exist yet → `ProgrammingError`.

**Correct order in `entrypoint.sh`:**

```sh
chown → migrate → collectstatic → gunicorn
```

### 4. The root `.env` is read in both dev and prod

If you put production values (`ALLOWED_HOSTS=your-domain.com`) in `.env` and use it in dev, healthcheck (which sends `Host: localhost`) gets **400 Bad Request** and the backend becomes `unhealthy`.

**Fix:** For dev, don't keep a root `.env` (the defaults inside `compose.yaml` are enough), or rename it to `.env.prod.example`.

### 5. nginx doesn't read env vars directly

`proxy_pass http://$BACKEND_HOST:8000` in nginx **does not work**, because nginx treats it as its own internal variable and needs a `resolver`.

**Fix:** Use a **template** + `envsubst` (see the "Why nginx with `${BACKEND_HOST}`" section).

---

## Production Notes

- [ ] `DEBUG=False`
- [ ] Real `SECRET_KEY`
- [ ] `ALLOWED_HOSTS` set to the real domain
- [ ] `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` set to `https://yourdomain.com`
- [ ] HTTPS with `Let's Encrypt`
- [ ] `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` only in GitHub Secrets
- [ ] Use exact versions in `compose.prod.yaml` (not `latest`)
- [ ] Backups for `postgres_data` and `media_files`
- [ ] Create the superuser **manually** with `createsuperuser` (not via env vars)

---

## Related Lessons

- [**Lesson 18 — Portfolio: Full-Stack Docker Deployment**](/en/18-portfolio/README.md)

---

## License

MIT
