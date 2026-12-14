[🇮🇷 فارسی](/fa/18-portfolio/README.md)

# Lesson 18 — Portfolio: Deploying a Full-Stack Docker Project (Manual + Automatic)

## Introduction

So far, we've completed 17 lessons. We learned how to build images, push them to Docker Hub, and even automate that with GitHub Actions. But one very important question remains:

**"Okay, our images are in Docker Hub — how do we actually put them on a real server so anyone can see the website?"**

This lesson answers exactly that.

Imagine you're a skilled painter. You've painted a masterpiece. But as long as your painting is leaning against a wall in your house, no one will see it. You need to take it to an **art gallery** so everyone can see it.

**Deployment** is exactly that: moving your project from your own computer to a **real server** on the internet, so that anyone with a browser can see your website.

In this lesson, we'll learn **two ways** to do that:

| Method | What it's like |
|--------|---------------|
| **Manual** | You carry the painting to the gallery yourself, frame it, hang it on the wall |
| **Automatic** | You have a robot that, every time you paint something new, takes it to the gallery and installs it for you |

**Main goal of this lesson:** by the end, you'll be able to take any Dockerized project and put it on a real server with a domain and a green HTTPS padlock. **Both manually and automatically.**

---

## What You'll Learn

By the end of this lesson you'll be able to:

- Explain what **deployment (Deploy)** is and why it matters
- Understand the **Docker files of this project** line by line (Dockerfile, entrypoint.sh, nginx, compose)
- Buy a **VPS (virtual server)** and prepare it
- Connect to the server with **SSH**
- Bring the project up **manually** on the server
- Buy a **domain** and point it to the server
- Get a **free SSL certificate** with Let's Encrypt
- Build a **CI/CD pipeline** so every `git push` deploys to the server automatically
- Have a **Docker mindset**: know what each file does

---

## 1. First, What Is Deployment? (Very Simply)

Picture yourself as a master chef who just cooked the best dish in the world in your own kitchen.

**If you stay in your own house:**
- Only you and your family get to eat it
- No one else will ever taste it
- You won't make any money

**But if you open a restaurant (i.e., deploy):**
- Anyone in the city can come eat your food
- Your name becomes known
- You can earn money

**Deployment = opening a restaurant for your project.**

| Term | Simple meaning | Kitchen equivalent |
|------|---------------|-------------------|
| **Development** | Project on your own computer | Your own kitchen |
| **Production** | Project on a real server | A real restaurant |
| **Deploy** | Moving project from computer to server | Opening the restaurant |
| **VPS** | A rented computer on the internet | A shop you rented |
| **Domain** | Website address (like `google.com`) | Your restaurant's name |
| **SSL / HTTPS** | The green padlock in the browser | Health and safety permit |

---

## 2. Meet the Project

The project for this lesson is a **personal portfolio**. In other words, a website where you introduce yourself. It has three main sections:

- **Skills:** things you know (Python, Django, Docker, …)
- **Projects:** things you've built, with images and descriptions
- **Contact form:** so people can message you

**The project has three services:**

| Service | Role | Kitchen equivalent |
|---------|------|-------------------|
| `frontend` | Shows the site to users | Restaurant waiter |
| `backend` | The project's brain (logic) | The chef |
| `db` | Data warehouse | Pantry of ingredients |

### 2.1. Overall Architecture

```text
┌──────────────────────────────────────────────────┐
│                      User                        │
│           (browser on phone or laptop)           │
└───────────────────────┬──────────────────────────┘
                        │
                        ▼
┌──────────────────────────────────────────────────┐
│           frontend (Nginx, port 8093)            │
│                                                  │
│  /            ──►  React static files            │
│  /api/        ──►  backend:8000                  │
│  /admin/      ──►  backend:8000                  │
│  /health/     ──►  backend:8000                  │
│  /media/      ──►  uploaded images               │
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

**Look at this diagram.** When a user opens your site, this happens:

1. The user types your site's address into their browser
2. The request arrives at **frontend** (Nginx)
3. If the request is for a normal page, Nginx returns the HTML file
4. If the request is for data (e.g., `/api/projects/`), Nginx forwards it to **backend**
5. backend asks **db** and returns the answer
6. Nginx sends the response back to the user

**Key point:** the user never talks to backend directly. Everything goes through frontend (Nginx). This keeps things secure and organized.

---

## 3. The Project's Docker Files (Very Important!)

In earlier lessons, you saw Docker files. But this project has several **important differences** from the previous ones. You need to understand these well. Once you do, you can deploy any project.

### 3.1. Backend Dockerfile

File: `backend-django/Dockerfile`

```dockerfile
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq5 gosu \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN mkdir -p /app/staticfiles /app/media \
    && useradd --create-home --shell /bin/bash appuser \
    && chown -R appuser:appuser /app \
    && chmod +x /app/entrypoint.sh

EXPOSE 8000

ENTRYPOINT ["/app/entrypoint.sh"]
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "--workers", "3", "config.wsgi:application"]
```

**Line by line, in plain language:**

- **`FROM python:3.12-slim`:** Start from a base image that has Python. `slim` means the small version (~150 MB instead of ~900 MB).
- **`ENV ...`:** Some settings for Python. For example, `PYTHONUNBUFFERED=1` makes logs appear immediately.
- **`WORKDIR /app`:** All following commands happen inside `/app`.
- **`RUN apt-get ...`:** Install two programs: `libpq5` (to talk to PostgreSQL) and `gosu` (to switch between `root` and `appuser`). The `rm -rf` line cleans the cache to keep the image small.
- **`COPY requirements.txt .`:** Copy only the requirements list first. **Why?** Docker caches every line. If you change code but `requirements.txt` hasn't changed, this step won't re-run. Big savings!
- **`RUN pip install ...`:** Install Python packages.
- **`COPY . .`:** Copy the rest of the code.
- **`RUN mkdir -p /app/staticfiles /app/media`:** Create two folders: one for CSS/JS (static files), one for uploaded images (media). **This is a key change from earlier lessons!**
- **`useradd ... appuser`:** Create a non-root user called `appuser`. **Why?** Running apps as root is dangerous. If a hacker compromises the app, as root they can take over the whole server. As `appuser`, only that app.
- **`ENTRYPOINT` and `CMD`:** The starting point. `entrypoint.sh` does the preparation first, then starts `gunicorn` (Django's server).

**Very important note:** this Dockerfile has **no `USER appuser` line!** Why? Because `entrypoint.sh` handles that itself. We'll get to it.

### 3.2. The `entrypoint.sh` Script (backend's heart!)

File: `backend-django/entrypoint.sh`

```sh
#!/bin/sh
set -e

if [ "$(id -u)" = "0" ]; then
    echo "Fixing volume permissions..."
    chown -R appuser:appuser /app/staticfiles
    chown -R appuser:appuser /app/media
    exec gosu appuser "$0" "$@"
fi

echo "Applying database migrations..."
python manage.py migrate --noinput

echo "Collecting static files..."
python manage.py collectstatic --noinput

echo "Starting: $*"
exec "$@"
```

**What does this file do? Step by step:**

1. **`set -e`:** if any line fails, stop the container. This makes errors show up early.
2. **`if [ "$(id -u)" = "0" ]`:** check whether we're currently running as `root`. (`id -u` returns the user number; `0` means root.)
3. **If we're root:**
   - `chown -R appuser:appuser /app/staticfiles` — give the staticfiles folder to `appuser`
   - `chown -R appuser:appuser /app/media` — also give the media folder to `appuser`. **This is a key change from earlier lessons!**
   - `exec gosu appuser "$0" "$@"` — now, as `appuser`, run this same script again
4. **The second time it runs:** we're not root anymore. So we skip the `if` block.
5. **`python manage.py migrate`:** build the database tables (if they don't exist).
6. **`python manage.py collectstatic`:** gather the CSS/JS files.
7. **`exec "$@"`:** finally, run the main command (which is the `CMD` in the Dockerfile, i.e., `gunicorn`).

**Golden note:** why was `chown` for `/app/media` added?

Imagine you have a warehouse (a volume) that Docker hands over with the **big key** (the `root` user). Your worker (appuser) with the small key can't open it. `chown` is like changing the lock and giving the new key to the worker. **Without this, uploading an image throws a Permission error!**

### 3.3. Frontend Dockerfile (Multi-stage)

File: `frontend-react/Dockerfile`

```dockerfile
# ============================================================
# Stage 1 — Build the React app
# ============================================================
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci || npm install

COPY . .
RUN npm run build

# ============================================================
# Stage 2 — Serve the built files with Nginx
# ============================================================
FROM nginx:1.27-alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf.template /etc/nginx/templates/default.conf.template

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Why two stages (Multi-stage)?**

| Stage | Contents | Size |
|-------|----------|------|
| Stage 1 (builder) | Node.js + React code + node_modules | ~500 MB |
| Stage 2 (final) | Only Nginx + built files | ~55 MB |

**It's like:** renting a carpentry workshop, building the table, leaving the workshop, and carrying only the table home. The workshop (Node.js) is only needed to build, not to use.

**Key difference from Lesson 17:** the line is `COPY nginx.conf.template` (instead of `nginx.conf`) and its destination is `/etc/nginx/templates/` (instead of `/etc/nginx/conf.d/`). We'll explain this in the next section.

### 3.4. Nginx with an Environment Variable (Very Important!)

File: `frontend-react/nginx.conf.template`

```nginx
server {
    listen 80;
    server_name _;
    client_max_body_size 20M;

    root /usr/share/nginx/html;
    index index.html;

    location /api/ {
        proxy_pass http://${BACKEND_HOST}:8000;
        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /admin/ {
        proxy_pass http://${BACKEND_HOST}:8000;
        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /health/ {
        proxy_pass http://${BACKEND_HOST}:8000;
        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /media/ {
        alias /app/media/;
        expires 30d;
        access_log off;
    }

    location /static/ {
        alias /app/staticfiles/;
        expires 30d;
        access_log off;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**What does this file do?**

Imagine Nginx is a **doorman** who, before letting anyone into the building, asks "where are you going?". Based on the answer, he directs them:

| Request path | What Nginx does |
|--------------|-----------------|
| `/api/...` | Forwards to backend (Django) |
| `/admin/...` | Forwards to backend (admin panel) |
| `/health/...` | Forwards to backend (health check) |
| `/media/...` | Serves images from the media folder itself |
| `/static/...` | Serves CSS/JS files itself |
| Anything else | Returns `index.html` (the React page) |

**Key change: what is `${BACKEND_HOST}`?**

In Lesson 17, we wrote `proxy_pass http://backend:8000` (the service name directly). That has a **big problem**: if you run the project on another platform (not Docker Compose) where the backend service isn't called `backend`, **everything breaks!**

The solution: **an environment variable**. Instead of a fixed name, we use `${BACKEND_HOST}`. Somewhere else (in `compose.yaml`) we tell Nginx "`BACKEND_HOST` means this". This way, you build the image once, and it works in any environment with a simple variable.

**How does Nginx read this variable?** This is where the `.template` file does magic. The official `nginx` image has a tool called `envsubst` that takes every `.template` file in `/etc/nginx/templates/`, replaces the variables with real values, and writes the result to `/etc/nginx/conf.d/default.conf`. So at runtime, Nginx sees a normal file, not one with variables.

### 3.5. `compose.yaml` (for Development)

File: `compose.yaml`:

```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_DB: ${POSTGRES_DB:-portfolio}
      POSTGRES_USER: ${POSTGRES_USER:-portfolio}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-portfolio_dev_password}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER:-portfolio} -d ${POSTGRES_DB:-portfolio}"]
      interval: 5s
      timeout: 5s
      retries: 10
      start_period: 10s
    restart: unless-stopped

  migrate:
    build:
      context: ./backend-django
    command: python manage.py migrate --noinput
    environment: &django_env
      DEBUG: ${DEBUG:-True}
      SECRET_KEY: ${SECRET_KEY:-dev-only-insecure-change-me}
      ALLOWED_HOSTS: ${ALLOWED_HOSTS:-localhost,127.0.0.1,backend}
      CORS_ALLOWED_ORIGINS: ${CORS_ALLOWED_ORIGINS:-http://localhost:8093}
      CSRF_TRUSTED_ORIGINS: ${CSRF_TRUSTED_ORIGINS:-http://localhost:8093}
      POSTGRES_DB: ${POSTGRES_DB:-portfolio}
      POSTGRES_USER: ${POSTGRES_USER:-portfolio}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-portfolio_dev_password}
      POSTGRES_HOST: db
      POSTGRES_PORT: "5432"
    depends_on:
      db:
        condition: service_healthy

  backend:
    build:
      context: ./backend-django
    environment: *django_env
    volumes:
      - static_files:/app/staticfiles
      - media_files:/app/media
    depends_on:
      migrate:
        condition: service_completed_successfully
    healthcheck:
      test: ["CMD", "python", "-c", "import urllib.request; urllib.request.urlopen('http://localhost:8000/health/')"]
      interval: 5s
      timeout: 3s
      retries: 12
      start_period: 20s
    restart: unless-stopped

  frontend:
    build:
      context: ./frontend-react
    ports:
      - "127.0.0.1:8093:80"
    environment:
      - BACKEND_HOST=backend
    volumes:
      - static_files:/app/staticfiles:ro
      - media_files:/app/media:ro
    depends_on:
      backend:
        condition: service_healthy
    restart: unless-stopped

volumes:
  postgres_data:
  static_files:
  media_files:
```

**Reviewing the important parts:**

- **Four services:** `db`, `migrate` (one-shot), `backend`, `frontend`
- **`build:`** means "build the image from the code on my system" (for development)
- **`&django_env` and `*django_env`:** a YAML trick. Instead of writing the same variables twice (in `migrate` and `backend`), define them once and reference them elsewhere
- **`healthcheck`:** tells Docker "how do you know this service is healthy?". For `db`, run `pg_isready`. For `backend`, request `/health/`
- **`depends_on: condition: service_healthy`:** "don't start backend until db is healthy"
- **Three volumes:** `postgres_data` (database), `static_files` (CSS/JS), `media_files` (images). **`media_files` is a key change!**
- **`BACKEND_HOST=backend`:** fills in the nginx variable. So Nginx ends up seeing `proxy_pass http://backend:8000`
- **`ports: 127.0.0.1:8093:80`:** container port 80 is exposed on port 8093 of your machine. Only reachable from `localhost` (for security)

### 3.6. `compose.prod.yaml` (for Production)

File: `compose.prod.yaml`:

```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 5s
      timeout: 5s
      retries: 10
      start_period: 10s
    restart: unless-stopped

  backend:
    image: ${DOCKERHUB_USERNAME}/portfolio-backend:latest
    environment:
      DEBUG: ${DEBUG:-False}
      SECRET_KEY: ${SECRET_KEY}
      ALLOWED_HOSTS: ${ALLOWED_HOSTS}
      CORS_ALLOWED_ORIGINS: ${CORS_ALLOWED_ORIGINS}
      CSRF_TRUSTED_ORIGINS: ${CSRF_TRUSTED_ORIGINS}
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_HOST: db
      POSTGRES_PORT: "5432"
    volumes:
      - static_files:/app/staticfiles
      - media_files:/app/media
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "python", "-c", "import urllib.request; urllib.request.urlopen('http://localhost:8000/health/')"]
      interval: 10s
      timeout: 5s
      retries: 12
      start_period: 40s
    restart: unless-stopped

  frontend:
    image: ${DOCKERHUB_USERNAME}/portfolio-frontend:latest
    ports:
      - "80:80"
    environment:
      - BACKEND_HOST=backend
    volumes:
      - static_files:/app/staticfiles:ro
      - media_files:/app/media:ro
    depends_on:
      backend:
        condition: service_healthy
    restart: unless-stopped

volumes:
  postgres_data:
  static_files:
  media_files:
```

**Main differences from `compose.yaml` (very important!):**

| Part | `compose.yaml` (dev) | `compose.prod.yaml` (prod) |
|------|----------------------|----------------------------|
| `migrate` | present | **removed!** (migrate runs in entrypoint) |
| `backend` | `build:` | `image: ${DOCKERHUB_USERNAME}/portfolio-backend:latest` |
| `frontend` | `build:` | `image: ${DOCKERHUB_USERNAME}/portfolio-frontend:latest` |
| `ports` frontend | `127.0.0.1:8093:80` | `80:80` (public) |
| `DEBUG` | `True` | `False` |

**Why these three differences:**

1. **Why is `migrate` removed?** Because in production, `entrypoint.sh` runs migrate itself. In dev we had a separate service for more control, but in prod one less service means more simplicity and less trouble
2. **Why `image:` instead of `build:`?** In production, we don't want to build images (we don't have the source code there — we pull ready-made images from Docker Hub). This way, the server needs no code, just Docker
3. **Why `ports: 80:80`?** In dev it was only reachable from `localhost` (for security). In prod it must be reachable from the internet (port 80 on all interfaces)

---

## 4. Before Deployment: Choosing a Host

Now that you know the project well, let's buy a **VPS** (virtual server).

**What is a VPS?** A real computer that sits in a data center, and you rent it. Like renting an apartment; you have the key, but the building belongs to someone else.

### 4.1. A Few Providers

There are two categories: **Iranian** and **foreign**. Each has pros and cons.

**Foreign providers (popular in the job market):**

| Name | Country | Pros | Cons |
|------|---------|------|------|
| **DigitalOcean** | USA | Simple UI, good support, starts at $6 | Sometimes needs an international card for Iranians |
| **Hetzner** | Germany | Great price, fast, starts at €4 | Stricter identity verification |
| **Contabo** | Germany | Lots of resources for cheap | Older UI |

**Iranian providers:**

| Name | Pros | Cons |
|------|------|------|
| **ArvanCloud** | Rial payment, Persian support, free CDN | Slightly more expensive than foreign |
| **ParsPack** | Various plans, good support | — |
| **Liara** | PaaS (less control, but simpler) | Not for a raw VPS |

**My recommendation for this lesson:**

We'll use **DigitalOcean**, because:

- Its UI is very simple
- Its docs are great
- It's widely used in the job market
- Its steps are the same for any other VPS (if you also get ArvanCloud, the steps are basically the same)

**Important note for the job market:** it doesn't matter which provider you use. **The principles of SSH, Docker, and Nginx are the same everywhere.** If you know these, you can set up any VPS.

### 4.2. Creating the Server

**Step 1:** Go to [digitalocean.com](https://www.digitalocean.com) and sign up.

**Step 2:** Click **Create → Droplets**.

**Step 3:** Choose these settings:

| Setting | Value | Why? |
|---------|-------|------|
| **Region** | Closest to your users (e.g., Frankfurt) | Better speed |
| **Image** | Ubuntu 24.04 | Standard and simple |
| **Size** | Basic, 2 GB RAM / 1 CPU ($6/month) | Enough |
| **Authentication** | SSH Key | More secure than password |

**Step 4:** Click **Create Droplet**. After 30–60 seconds, you'll get a **public IP** (e.g., `164.90.123.45`). Save it somewhere.

**Step 5:** If you don't have an SSH key, click **New SSH Key** in DigitalOcean. It shows a simple guide. The short version:

```bash
# On your own computer
ssh-keygen -t ed25519 -C "your-email@example.com"
# Enter Enter Enter (no passphrase)
# Copy the public key
cat ~/.ssh/id_ed25519.pub
```

Paste the output (the public key) into DigitalOcean.

---

## 5. Manual Deployment (Path 1, Step by Step)

### 5.1. Prepare the Images on Your Own System

Before we go to the server, you need to build the project's images on **your own computer** and push them to Docker Hub.

```bash
# Go to the project folder
cd projects/18-portfolio

# If you haven't logged in yet
docker login

# Build and push the backend image
docker build -t YOUR_USERNAME/portfolio-backend:latest ./backend-django
docker push YOUR_USERNAME/portfolio-backend:latest

# Build and push the frontend image
docker build -t YOUR_USERNAME/portfolio-frontend:latest ./frontend-react
docker push YOUR_USERNAME/portfolio-frontend:latest
```

Replace `YOUR_USERNAME` with your Docker Hub username. Wait for the push to finish. Now the images are in Docker Hub and the server can pull them.

### 5.2. Connect to the Server with SSH

**What is SSH?** A way for you to connect from your own computer to another computer (like the VPS) and give it commands. Like calling your restaurant from home and saying "turn on the lights".

**On Windows PowerShell** or **macOS/Linux Terminal**, run:

```bash
ssh root@SERVER_IP
```

Replace `SERVER_IP` with your server's IP (e.g., `164.90.123.45`).

On first connect, it asks "do you trust this server?" Type `yes` and press Enter. Then you should see a prompt starting with `root@ubuntu:~#` or `root@droplet:~#`. **Congratulations — you're on the server.**

### 5.3. Install Docker and Git on the Server

**Important:** these commands run **on the server**, not on your own computer (after you've SSH'd in).

```bash
# 1. Update the system
apt update && apt upgrade -y

# 2. Install Docker
curl -fsSL https://get.docker.com | sh

# 3. Install Git
apt install -y git

# 4. Check installation
docker --version
docker compose version
git --version
```

If all three commands show a version, everything is fine.

### 5.4. Open Ports 80 and 443

Our site runs on port 80 (HTTP) and 443 (HTTPS). We must open them so they're reachable from the internet.

**First, on the server, open the Ubuntu firewall:**

```bash
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 22/tcp
ufw enable
```

**Second, in the DigitalOcean panel:**

1. Go to your Droplet panel
2. **Networking** tab → **Firewalls** → **Create Firewall**
3. Add three rules:
   - SSH (port 22) from anywhere
   - HTTP (port 80) from anywhere
   - HTTPS (port 443) from anywhere
4. Click **Apply to Droplet**

> **Note:** don't skip this step! If you only open `ufw` on the server but not in DigitalOcean's panel, your site **won't be reachable** from outside.

### 5.5. Clone the Project on the Server

```bash
# Go to the home folder
cd ~

# Clone the project
git clone https://github.com/QUANTORIS01/docker-zero-to-hero.git
cd docker-zero-to-hero/projects/18-portfolio
```

Now the code is on the server. **We don't actually need most of the code** (we pull images from Docker Hub), but a few important files live there: `compose.prod.yaml`, `.env.example`, and `nginx.conf.template` (which is baked into the image).

### 5.6. Create the `.env` File for Production

The `.env` file is the **most important file** for production. All the passwords and sensitive settings live here. This file must **never** be pushed to GitHub (and it can't be, because it's in `.gitignore`).

```bash
# Copy the template to the real file
cp .env.example .env

# Open it for editing
nano .env
```

Now fill in these values (replace the sample values):

| Variable | Value | Description |
|----------|-------|-------------|
| `DOCKERHUB_USERNAME` | your Docker Hub username | e.g., `mcsrayan` |
| `SECRET_KEY` | a long random string | make one with `python -c "import secrets; print(secrets.token_urlsafe(50))"` |
| `DEBUG` | `False` | must be `False` in production |
| `ALLOWED_HOSTS` | `SERVER_IP` or `your-domain.com` | for now, use your server IP |
| `CORS_ALLOWED_ORIGINS` | `http://SERVER_IP` | for now, with IP |
| `CSRF_TRUSTED_ORIGINS` | `http://SERVER_IP` | for now, with IP |
| `POSTGRES_DB` | `portfolio` | database name |
| `POSTGRES_USER` | `portfolio` | database user |
| `POSTGRES_PASSWORD` | a strong password | e.g., `My$tr0ngP@ss2024` |

**How to save in `nano`:**

1. `Ctrl + X` (exit)
2. `Y` (yes, save)
3. `Enter` (confirm filename)

### 5.7. Run the Project

```bash
docker compose -f compose.prod.yaml up -d
```

**What does this command do?**

1. Pulls `portfolio-backend:latest` from Docker Hub
2. Pulls `portfolio-frontend:latest` from Docker Hub
3. Pulls `postgres:16`
4. Starts three containers: `db`, `backend`, `frontend`

`-d` means "run in the background" (detached). If you wanted to see the logs, you'd drop `-d`.

**Wait for all services to come up. Check:**

```bash
docker compose -f compose.prod.yaml ps
```

You should see `backend` and `db` in the **healthy** state:

```text
NAME                    STATUS
18-portfolio-db-1       Up (healthy)
18-portfolio-backend-1  Up (healthy)
18-portfolio-frontend-1 Up
```

### 5.8. Create the Superuser (Admin)

```bash
docker compose -f compose.prod.yaml exec backend python manage.py createsuperuser
```

It asks for Username, Email, Password. Fill them in. **Note:** while typing the password, nothing is shown (no stars, no dots). This is a Linux security feature. Just type and press Enter.

### 5.9. First Test

Open this address in your browser:

```text
http://SERVER_IP
```

You should see the portfolio page. If it opens, **the manual deployment succeeded!** 🎉

Go to `http://SERVER_IP/admin/` and log in with the user/password you created. Add a Skill or Project. Go back to the home page — you should see it.

---

## 6. Domain and SSL (The Green HTTPS Padlock)

Right now our site works via IP over HTTP. But no one memorizes IPs. We need a **domain** (like `myportfolio.com`) and **SSL** (a green padlock).

### 6.1. Buying a Domain

You can buy from anywhere. A few popular options:

| Provider | Description |
|----------|-------------|
| **Namecheap** | Simple, cheap, popular |
| **GoDaddy** | Biggest, slightly pricier |
| **Cloudflare** | Cheap, great extras |
| **IranServer** | Iranian, rial payment |

Buy a domain (e.g., `myportfolio.com`). About $10–15 per year.

### 6.2. Point the Domain to the Server

After buying, you need to tell the registrar "my site's address is here". This is done with a **DNS record**.

**In your domain's DNS panel (e.g., Namecheap):**

| Type | Host | Value | TTL |
|------|------|-------|-----|
| A | `@` | `SERVER_IP` | Automatic |
| A | `www` | `SERVER_IP` | Automatic |

**Explanation:** an A record means "point this domain to this IP". `@` means the domain itself (myportfolio.com). `www` means www.myportfolio.com.

**Wait:** it may take 5 minutes to 1 hour for DNS changes to propagate. You can check with `ping myportfolio.com`.

### 6.3. Get a Free SSL Certificate with Let's Encrypt

**What is SSL?** A certificate that tells the browser "this site really is who it claims to be". Without SSL, browsers say "this site isn't secure" and show a red warning. With SSL, the padlock turns green.

**What is Let's Encrypt?** A non-profit organization that gives out SSL **for free**. It gives you a 90-day certificate, and you can auto-renew it.

**Step 1: Install Certbot on the server**

```bash
apt install -y certbot
```

**Step 2: Temporarily stop frontend (to free port 80)**

```bash
docker compose -f compose.prod.yaml stop frontend
```

**Why?** Certbot needs to place a temporary file on port 80 so Let's Encrypt can verify you own the domain. If frontend is on port 80, it can't.

**Step 3: Get the certificate**

```bash
certbot certonly --standalone -d your-domain.com -d www.your-domain.com
```

Replace `your-domain.com` with your own domain. Certbot asks for an email (for renewal reminders). Fill it in.

If it succeeds, the certificates are stored in `/etc/letsencrypt/live/your-domain.com/`.

**Step 4: Update `nginx.conf.template` for HTTPS**

Now we need Nginx to use SSL. Open `frontend-react/nginx.conf.template` **on your own system** (not the server) and change the `server` block like this:

```nginx
# HTTP block — redirect everything to HTTPS
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

# HTTPS block — the main one
server {
    listen 443 ssl;
    server_name your-domain.com www.your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # All the other location blocks stay the same
    location /api/ {
        proxy_pass http://${BACKEND_HOST}:8000;
        # ...
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**Step 5: Update `compose.prod.yaml` to mount the certificates**

In `compose.prod.yaml`, change the `frontend` service like this:

```yaml
frontend:
  image: ${DOCKERHUB_USERNAME}/portfolio-frontend:latest
  ports:
    - "80:80"
    - "443:443"
  environment:
    - BACKEND_HOST=backend
  volumes:
    - static_files:/app/staticfiles:ro
    - media_files:/app/media:ro
    - /etc/letsencrypt:/etc/letsencrypt:ro
    - /var/www/certbot:/var/www/certbot:ro
  depends_on:
    backend:
      condition: service_healthy
  restart: unless-stopped
```

**Step 6:** Now you need to rebuild the frontend image (because `nginx.conf.template` changed), push it, and pull it on the server:

```bash
# On your own system
docker build -t YOUR_USERNAME/portfolio-frontend:latest ./frontend-react
docker push YOUR_USERNAME/portfolio-frontend:latest

# On the server
cd ~/docker-zero-to-hero/projects/18-portfolio
docker compose -f compose.prod.yaml pull frontend
docker compose -f compose.prod.yaml up -d --force-recreate frontend
```

**Step 7: Test**

Open in your browser: `https://your-domain.com`

You should see the green padlock. Congratulations! Your site is now secure and on a domain. 🔐

**Important note: auto-renewal**

Let's Encrypt certificates are only valid for 90 days. Certbot installs a cron job that renews every 60 days. You just need to make sure the frontend container is always up.

---

## 7. Automatic Deployment (Path 2, CI/CD)

Up to this point, every time you changed code, you had to do these **by hand**:

1. Run `docker build`
2. Run `docker push`
3. SSH into the server
4. Run `docker compose pull`
5. Run `docker compose up -d`

If you change code 10 times a day, that's 10 rounds of repetitive work. **Tedious and error-prone.**

**The solution: CI/CD.**

### 7.1. What Is CI/CD? (In Plain Language)

Imagine you own a cake factory.

**Without CI/CD (the old way):**
- A worker has to mix the ingredients by hand
- Put them in the oven by hand
- Package them by hand
- Ship them to the store by hand
- **Each step can have human error!**

**With CI/CD (the modern way):**
- The worker just pours the ingredients into the funnel
- **An automated production line** does the rest
- The cakes are always consistent, error-free

| Term | Simple meaning | Example |
|------|---------------|---------|
| **CI** (Continuous Integration) | Whenever you change code, **test** it automatically | Like an automatic mixer |
| **CD** (Continuous Deployment) | If tests pass, **deploy** automatically | Like a conveyor belt for baking and packaging |

**Our tool:** **GitHub Actions** (which you learned in Lesson 17).

### 7.2. Set Up Secrets in GitHub

For GitHub Actions to reach Docker Hub and your server, you need to store the sensitive data in **Secrets**.

**Path:** your GitHub repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

| Secret name | Value |
|-------------|-------|
| `DOCKERHUB_USERNAME` | your Docker Hub username |
| `DOCKERHUB_TOKEN` | a Docker Hub token (from `hub.docker.com/settings/security`) |
| `VPS_HOST` | your server's IP |
| `VPS_USER` | `root` (or another user) |
| `VPS_SSH_KEY` | full contents of your SSH private key |

**Why Secrets?** If you wrote these in the code, anyone could see and misuse them. Secrets are encrypted and shown as `***` in the logs too.

### 7.3. The Workflow File

The file `.github/workflows/ci-portfolio.yml` already exists in the project. It does three things:

- **`test`:** checks that Django code has no errors (`python manage.py check`)
- **`build`:** builds both `backend` and `frontend` images in parallel and pushes them to Docker Hub
- **`deploy`:** (you need to enable this) — SSHes into the server and runs `docker compose pull && up -d`

**The main part of the file:**

```yaml
name: CI — Portfolio

on:
  push:
    branches: [main]
    paths:
      - 'projects/18-portfolio/**'
      - '.github/workflows/ci-portfolio.yml'
  pull_request:
    branches: [main]
    paths:
      - 'projects/18-portfolio/**'
  workflow_dispatch:

env:
  PROJECT_DIR: projects/18-portfolio
  IMAGE_PREFIX: ${{ secrets.DOCKERHUB_USERNAME }}/portfolio

jobs:
  test:
    name: Test backend
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
          cache: 'pip'
      - run: pip install -r requirements.txt
        working-directory: ${{ env.PROJECT_DIR }}/backend-django
      - run: python manage.py check
        working-directory: ${{ env.PROJECT_DIR }}/backend-django
        env:
          SECRET_KEY: ci-test
          DEBUG: "False"
          # ...

  build:
    name: Build ${{ matrix.image }}
    runs-on: ubuntu-latest
    needs: test
    if: github.event_name != 'pull_request'
    strategy:
      fail-fast: false
      matrix:
        include:
          - image: backend
            context: ./backend-django
          - image: frontend
            context: ./frontend-react
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          username: ${{ secrets.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
      - uses: docker/metadata-action@v5
        id: meta
        with:
          images: ${{ env.IMAGE_PREFIX }}-${{ matrix.image }}
          tags: |
            type=ref,event=branch
            type=semver,pattern={{version}}
            type=sha,format=short
            type=raw,value=latest,enable={{is_default_branch}}
      - uses: docker/build-push-action@v6
        with:
          context: ${{ env.PROJECT_DIR }}/${{ matrix.context }}
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

**Line by line:**

- **`on: push: paths: 'projects/18-portfolio/**'`:** run the workflow only when files in the Lesson 18 project change (because the repo has 18 projects)
- **`needs: test`:** means "don't run build until test passes". So if the code is broken, no image is built
- **`strategy: matrix`:** instead of writing two separate jobs (one for backend, one for frontend), we write one job that runs **in parallel for both**. Half the time!
- **`cache-from` and `cache-to`:** use GitHub Actions cache (first run 3 minutes, subsequent runs 30 seconds)

### 7.4. Enabling the Deploy Step (optional, but recommended)

If you want **fully automatic** deployment, add another job to the file that SSHes into the server. Add this section to `ci-portfolio.yml` (after `build`):

```yaml
  deploy:
    name: Deploy to VPS
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_KEY }}
          script: |
            cd ~/docker-zero-to-hero/projects/18-portfolio
            docker compose -f compose.prod.yaml pull
            docker compose -f compose.prod.yaml up -d
```

**What does this job do?**

1. SSHes into your server
2. Goes to the project folder
3. Runs `docker compose pull` (pulls new images from Docker Hub)
4. Runs `docker compose up -d` (restarts containers with the new image)

### 7.5. Test CI/CD

Now make a small change to the code (e.g., a comment in `settings.py`). Then:

```bash
git add .
git commit -m "test: trigger CI/CD"
git push origin main
```

**Go to the Actions tab in GitHub.** You should see:

```text
✅ CI — Portfolio / Test backend
✅ CI — Portfolio / Build backend
✅ CI — Portfolio / Build frontend
✅ CI — Portfolio / Deploy to VPS  ← if you added deploy
```

**When all are green, go to your site (`https://your-domain.com`).** You should see the new change. **Without even once SSHing into the server!** This is the magic of CI/CD. 🎉

---

## 8. Summary

**Well done!** 🎉 You can now take any Dockerized project and put it on a real server with a domain and SSL. **Both manually and automatically.**

### What we learned

**1. The project's Docker files:**

| File | Role | Key point |
|------|------|-----------|
| `Dockerfile` (backend) | Builds Django image | No `USER appuser` (entrypoint handles it) |
| `entrypoint.sh` | Prepare and start | **Order:** `chown` → `migrate` → `collectstatic` → `gunicorn` |
| `Dockerfile` (frontend) | Multi-stage build | Stage 1 Node, stage 2 Nginx |
| `nginx.conf.template` | Nginx config | `${BACKEND_HOST}` via `envsubst` |
| `compose.yaml` | Dev environment | `build:`, 4 services |
| `compose.prod.yaml` | Prod environment | `image:`, 3 services (no migrate) |

**2. Five golden rules of deployment:**

1. **Secrets go in `.env`, not in code.** And `.env` goes in `.gitignore`.
2. **`compose.yaml` for dev, `compose.prod.yaml` for prod.** Don't mix them!
3. **`migrate` before anything else.** Tables must exist first.
4. **Create the superuser manually.** Not via an env var (for security).
5. **Build Nginx from a `template`.** Not with a hardcoded service name.

**3. Keywords from this lesson:**

| Word | Simple meaning |
|------|---------------|
| **VPS** | A rented computer on the internet |
| **SSH** | A way to connect to a server remotely |
| **Domain** | Website address (like `myportfolio.com`) |
| **DNS** | A directory that says where domains point |
| **SSL / HTTPS** | The green padlock in the browser |
| **Let's Encrypt** | An organization that gives out free SSL |
| **CI/CD** | An automated pipeline for testing and deploying |

**4. Manual vs. automatic deployment:**

| | Manual | Automatic |
|---|--------|-----------|
| **Tool** | SSH + Docker Compose | GitHub Actions + Docker Hub |
| **Speed** | Slow | Fast |
| **Error** | Possible | Less |
| **Repetition** | Tedious | Automatic |
| **Skill** | Learning the basics | Professional |

**Golden rule of this lesson:**

**"For learning, do it manually. For real work, automate."**

Both skills are essential for the job market. **Learn manual first, then automatic.**

### What's next

**Lesson 19 — Vault (Security: Trivy, Secrets, Hardening)**

- Scan images for vulnerabilities with Trivy
- Manage secrets with Docker Secrets
- Harden containers
- Prepare for real, sensitive environments

And after that:

- **Lesson 20:** Log Analyzer (deep debugging)
- **Lesson 21:** Cheat Sheet + Docker Templates
- **Lesson 22:** Wrap-up + Roadmap
