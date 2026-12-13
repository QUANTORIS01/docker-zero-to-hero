<div align='right' dir='rtl'>

[🇬🇧 English](/projects/18-portfolio/README.md)

</div>

<div align='right' dir='rtl'>

# <span dir='rtl'>Portfolio — دیپلوی فول‌استک با Docker (دستی + CI/CD)</span>

</div>

> یک پورتفولیوی واقعی که **از صفر تا صد** روی یک سرور آنلاین می‌شود: <span dir='ltr'>React</span> + <span dir='ltr'>Django</span> + <span dir='ltr'>PostgreSQL</span>، همه در Docker، با **دو مسیر دیپلوی** — دستی روی VPS و خودکار با **GitHub Actions**.

---

## چرا این درس متفاوت است؟

<div align='right' dir='rtl'>

<span dir='rtl'>تا درس ۱۷، همه‌چیز را در **مرحله‌ی build** متوقف کردیم. ایمیج‌ها را می‌ساختیم، به <span dir='ltr'>Docker Hub</span> push می‌کردیم، و… تمام. اما **آیا ایمیجی که در Docker Hub است، واقعاً روی یک سرور اجرا می‌شود؟**</span>

<br><br>

<span dir='rtl'>این درس دقیقاً همین‌جاست: **از Registry تا Production**.</span>

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>**دو مسیر دیپلوی را با هم تمرین می‌کنیم:**</span>

</div>

<div align='center' dir='rtl'>

| مسیر | ابزار | سناریو |
|------|-------|--------|
|<span dir='rtl'> **دستی** </span>|<span dir='ltr'> SSH + `docker compose` + Certbot </span>|<span dir='rtl'> VPS با کنترل کامل، مناسب برای شروع </span>|
|<span dir='rtl'> **خودکار** </span>|<span dir='ltr'> GitHub Actions → Docker Hub → VPS </span>|<span dir='rtl'> تیم‌های واقعی، deploy بدون کار دستی </span>|

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>این پروژه، پیاده‌سازی مرجع **درس ۱۸** از دوره‌ی «داکر از صفر تا صد» است.</span>

</div>

---

## امکانات

<div align='right' dir='rtl'>

<span dir='rtl'>• **پورتفولیوی شخصی** با بخش‌های <span dir='ltr'>Hero</span>، <span dir='ltr'>Skills</span>، <span dir='ltr'>Projects</span>، <span dir='ltr'>Contact</span></span> <br>
<span dir='rtl'>• **مدیریت کامل** با Django Admin (افزودن مهارت، پروژه، تصویر)</span> <br>
<span dir='rtl'>• **فرم تماس** با ذخیره در دیتابیس</span> <br>
<span dir='rtl'>• **آپلود تصویر** پروژه‌ها (volume پایدار)</span> <br>
<span dir='rtl'>• **JWT** آماده برای APIهای آینده</span> <br>
<span dir='rtl'>• **دو فایل Compose:** یکی برای dev، یکی برای production</span> <br>
<span dir='rtl'>• **Nginx چندمرحله‌ای** با تمپلیت `envsubst` و <span dir='ltr'>`${BACKEND_HOST}`</span></span> <br>
<span dir='rtl'>• **بک‌اند با کاربر <span dir='ltr'>non-root</span>** (`appuser`) برای امنیت</span> <br>
<span dir='rtl'>• **دیپلوی دستی** روی هر <span dir='ltr'>VPS</span> + **SSL رایگان** با Let's Encrypt ⭐</span> <br>
<span dir='rtl'>• **دیپلوی خودکار** با <span dir='ltr'>GitHub Actions</span> (CI/CD) ⭐</span> <br>
<span dir='rtl'>• **روی پورت `8093`** اجرا می‌شود</span> <br>

</div>

---

## معماری

<div align='right' dir='rtl'>

<span dir='rtl'>سه سرویس اصلی + یک سرویس یک‌بارمصرف:</span>

</div>

```text
┌──────────────────────────────────────────────────┐
│                     کاربر                          │
└───────────────────────┬──────────────────────────┘
                        │
                        ▼
┌──────────────────────────────────────────────────┐
│          frontend (Nginx، پورت 8093)              │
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
│       backend (Django + Gunicorn، non-root)      │
└───────────────────────┬──────────────────────────┘
                        │
                        ▼
┌──────────────────────────────────────────────────┐
│              db (PostgreSQL 16)                  │
└──────────────────────────────────────────────────┘
```

<div align='center' dir='rtl'>

| سرویس | نقش | Port |<span dir='rtl'> Image که push می‌شود </span>|
|--------|------|------|----------------------|
| <span dir='ltr'>`backend`</span> | <span dir='ltr'>Django API</span> |<span dir='rtl'> داخلی 8000 </span>| <span dir='ltr'>`<username>/portfolio-backend`</span> ⭐ |
| <span dir='ltr'>`frontend`</span> | <span dir='ltr'>React + Nginx</span> | **8093** | <span dir='ltr'>`<username>/portfolio-frontend`</span> ⭐ |
| <span dir='ltr'>`db`</span> | <span dir='ltr'>PostgreSQL 16</span> | داخلی |<span dir='rtl'> `postgres:16` (push نمی‌شود) </span>|
| <span dir='ltr'>`migrate`</span> | یک‌بارمصرفه (dev) | — |<span dir='rtl'> همان backend </span>|

</div>

---

## ⭐ چرا nginx با <span dir='ltr'>`${BACKEND_HOST}`</span>؟

<div align='right' dir='rtl'>

<span dir='rtl'>در nginx، نوشتن `proxy_pass http://backend:8000` **همیشه** کار نمی‌کند. اگر این نام را داخل ایمیج hardcode کنیم، همان ایمیج فقط در Compose ما کار می‌کند؛ در PaaS یا محیطی که نام سرویس متفاوت است، می‌شکند.</span>

<br><br>

<span dir='rtl'>راه‌حل استاندارد: **تمپلیت** + `envsubst`.</span>

</div>

```text
frontend-react/
├── nginx.conf.template         ← ${BACKEND_HOST} داخلش
└── Dockerfile                  ← COPY به /etc/nginx/templates/
```

```nginx
location /api/ {
    proxy_pass http://${BACKEND_HOST}:8000;
    ...
}
```

<div align='right' dir='rtl'>

<span dir='rtl'>در `docker-compose`، این متغیر را تزریق می‌کنیم:</span>

</div>

```yaml
frontend:
  environment:
    - BACKEND_HOST=backend
```

<div align='right' dir='rtl'>

<span dir='rtl'>تصویر رسمی `nginx:alpine` خودش تمپلیت را با `envsubst` پردازش می‌کند و فایل نهایی `default.conf` را می‌سازد. **همان ایمیج، در هر محیطی کار می‌کند.** ⭐</span>

</div>

---

## 🔐 چرا سوپر یوزر دستی می‌سازیم، نه با متغیر محیطی؟

<div align='right' dir='rtl'>

<span dir='rtl'>وسوسه‌ی `DJANGO_SUPERUSER_PASSWORD` در `environment` زیاد است، اما امن نیست:</span>

</div>

<div align='center' dir='rtl'>

| مشکل | چرا مهم است |
|------|-------------|
|<span dir='rtl'> پسورد در <span dir='ltr'>`docker inspect`</span> </span>|<span dir='rtl'> هر کسی روی سرور، می‌بیند </span>|
|<span dir='rtl'> پسورد در <span dir='ltr'>`/proc/<pid>/environ`</span> </span>|<span dir='rtl'> فرآیندهای دیگر می‌توانند بخوانند </span>|
|<span dir='rtl'> هر restart دوباره ساخته می‌شود </span>|<span dir='rtl'> ریسک لو رفتن مداوم </span>|
|<span dir='rtl'> در قالب‌های حرفه‌ای (cookiecutter-django) هم ممنوع است </span>|<span dir='rtl'> استاندارد نیست </span>|

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>**روش درست:** بعد از دیپلوی، یک‌بار و آگاهانه:</span>

</div>

```bash
docker compose exec backend python manage.py createsuperuser
```

<div align='right' dir='rtl'>

<span dir='rtl'>در production هم به همین شکل، فقط با <span dir='ltr'>`-f docker-compose.prod.yaml`</span>.</span>

</div>

---

## دو فایل Compose

<div align='center' dir='rtl'>

| بخش | <span dir='ltr'>`docker-compose.yaml`</span> (dev) | <span dir='ltr'>`docker-compose.prod.yaml`</span> (production) |
|-----|----------------------|----------------------------------|
| <span dir='ltr'>`migrate`</span> | <span dir='ltr'>`build: ./backend-django`</span> | <span dir='rtl'>حذف شده — migrate در `entrypoint.sh` انجام می‌شود</span> |
| <span dir='ltr'>`backend`</span> | <span dir='ltr'>`build: ./backend-django`</span> | <span dir='ltr'>`image: <username>/portfolio-backend:latest`</span> |
| <span dir='ltr'>`frontend`</span> | <span dir='ltr'>`build: ./frontend-react`</span> | <span dir='ltr'>`image: <username>/portfolio-frontend:latest`</span> |
| <span dir='ltr'>`db`</span> | <span dir='ltr'>`image: postgres:16`</span> |<span dir='rtl'> <span dir='ltr'>`image: postgres:16`</span> (یکسان) </span>|

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>**`docker-compose.prod.yaml` هیچ کدی ندارد.** فقط Docker و <span dir='ltr'>`.env`</span> لازم است.</span>

</div>

---

## شروع سریع (توسعه)

```bash
git clone https://github.com/QUANTORIS01/docker-zero-to-hero.git
cd docker-zero-to-hero/projects/18-portfolio

# .env برای backend
cp backend-django/.env.example backend-django/.env

# .env برای compose.prod (اختیاری، فقط اگر می‌خواهی prod را هم تست کنی)
cp .env.example .env.prod.example

# build و اجرا
docker compose up --build
```

باز کن: <span dir='ltr'><http://127.0.0.1:8093/></span>

### ساخت ادمین (اجباری، یک‌بار)

```bash
docker compose exec backend python manage.py createsuperuser
```

سپس <span dir='ltr'><http://127.0.0.1:8093/admin/></span> ← لاگین کن و داده اضافه کن.

---

## 🌐 دیپلوی دستی روی VPS (مسیر اول)

<div align='right' dir='rtl'>

<span dir='rtl'>این بخش، روش **سنتی و آموزشی** است که در هر VPS (<span dir='ltr'>Hetzner</span>، <span dir='ltr'>DigitalOcean</span>، <span dir='ltr'>Contabo</span>، آروان، لیارا و…) کار می‌کند.</span>

</div>

### ۱. آماده‌سازی ایمیج‌ها

```bash
docker build -t <DOCKERHUB_USERNAME>/portfolio-backend:latest ./backend-django
docker build -t <DOCKERHUB_USERNAME>/portfolio-frontend:latest ./frontend-react
docker login
docker push <DOCKERHUB_USERNAME>/portfolio-backend:latest
docker push <DOCKERHUB_USERNAME>/portfolio-frontend:latest
```

> 💡 اگر CI/CD فعال باشد، این مرحله خودکار است.

### ۲. آماده‌سازی سرور

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER && newgrp docker
# نصب داکر

sudo apt update && sudo apt install -y git
# نصب گیت

sudo ufw allow 80/tcp && sudo ufw allow 443/tcp && sudo ufw enable
# باز کردن پورت‌های 80 و 443
```

> ⚠️ **حتماً** پورت‌های ۸۰ و ۴۴۳ را در **Security Group** ارائه‌دهنده ابری هم باز کن.

### ۳. دیپلوی

```bash
git clone https://github.com/QUANTORIS01/docker-zero-to-hero.git
cd docker-zero-to-hero/projects/18-portfolio

cp .env.example .env
nano .env
```

<div align='right' dir='rtl'>

<span dir='rtl'>مقادیر ضروری در <span dir='ltr'>`.env`:</span>

</div>

<div align='center' dir='rtl'>

| متغیر | مقدار |
|-------|-------|
| <span dir='ltr'>`DOCKERHUB_USERNAME`</span> |<span dir='rtl'> یوزرنیم Docker Hub </span>|
| <span dir='ltr'>`SECRET_KEY`</span> |<span dir='rtl'> یک رشته تصادفی طولانی </span>|
| <span dir='ltr'>`DEBUG`</span> | <span dir='ltr'>`False`</span> |
| <span dir='ltr'>`ALLOWED_HOSTS`</span> | <span dir='ltr'>`your-domain.com,www.your-domain.com`</span> |
| <span dir='ltr'>`CORS_ALLOWED_ORIGINS`</span> | <span dir='ltr'>`https://your-domain.com`</span> |
| <span dir='ltr'>`CSRF_TRUSTED_ORIGINS`</span> | <span dir='ltr'>`https://your-domain.com`</span> |
| <span dir='ltr'>`POSTGRES_PASSWORD`</span> |<span dir='rtl'> یک پسورد قوی </span>|

</div>

```bash
docker compose -f docker-compose.prod.yaml up -d

# ساخت سوپر یوزر
docker compose -f docker-compose.prod.yaml exec backend python manage.py createsuperuser
```

<div align='right' dir='rtl'>

### <span dir='rtl'>۴. SSL رایگان با Let's Encrypt</span>

</div>

```bash
docker compose -f docker-compose.prod.yaml stop frontend
# موقتاً فرانت را متوقف کن تا پورت 80 آزاد شود

sudo apt install -y certbot
sudo certbot certonly --standalone -d your-domain.com -d www.your-domain.com
# دریافت گواهی

docker compose -f docker-compose.prod.yaml start frontend
# دوباره بالا بیاور
```

<div align='right' dir='rtl'>

<span dir='rtl'>سپس یک nginx میزبان یا یک کانتینر nginx اضافی جلوی فرانت‌اند قرار بده که گواهی را load کند. تمدید خودکار با cron نصب می‌شود — نیازی به کار دستی نیست.</span>

</div>

---

## 🤖 دیپلوی خودکار با CI/CD (مسیر دوم)

<div align='right' dir='rtl'>

<span dir='rtl'>وقتی `git push` می‌زنی، **ربات** همه‌ی کارها را انجام می‌دهد:</span>

</div>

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
│  Production │  ← docker compose pull && up -d
└─────────────┘
```

<div align='right' dir='rtl'>

### <span dir='rtl'>Pipeline در یک نگاه</span>

</div>

<div align='center' dir='rtl'>

| Trigger | Jobs | نتیجه |
|---------|------|-------|
|<span dir='rtl'> Push به `main` </span>|<span dir='ltr'> `test` → `build` (backend) + `build` (frontend) </span>|<span dir='rtl'> image با تگ <span dir='ltr'>`main`</span>, <span dir='ltr'>`latest`</span>, <span dir='ltr'>`sha-*`</span> </span>|
|<span dir='ltr'> Pull Request </span>|<span dir='rtl'> `test` (فقط) </span>|<span dir='rtl'> تست بدون push </span>|
|<span dir='ltr'> Tag `v1.0.0` </span>|<span dir='ltr'> `test` → `build` </span>|<span dir='rtl'> image با تگ `1.0.0`, `1.0` </span>|

</div>

---

## تنظیم GitHub Actions

### ۱. حساب Docker Hub

اگر نداری: <span dir='ltr'><https://hub.docker.com/signup></span>

<div align='right' dir='rtl'>

### <span dir='rtl'>۲. Personal Access Token</span>

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>• <span dir='ltr'>Docker Hub</span> ← <span dir='ltr'>Account Settings</span> ← <span dir='ltr'>**Personal access tokens**</span></span> <br>
<span dir='rtl'>• <span dir='ltr'>**Generate new token**</span> با نام <span dir='ltr'>`github-actions`</span></span> <br>
<span dir='rtl'>• <span dir='ltr'>Permissions</span>: **<span dir='ltr'>Read</span>, <span dir='ltr'>Write</span>, <span dir='ltr'>Delete</span>**</span> <br>
<span dir='rtl'>• **توکن را کپی کن** (فقط یک‌بار نشان داده می‌شود)</span>

</div>

<div align='right' dir='rtl'>

### <span dir='rtl'>۳. GitHub Secrets</span>

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>در <span dir='ltr'>repo</span> ← <span dir='ltr'>Settings</span> ← <span dir='ltr'>Secrets and variables</span> ← <span dir='ltr'>Actions</span>:</span>

</div>

<div align='center' dir='rtl'>

| Secret | مقدار |
|--------|-------|
| <span dir='ltr'>`DOCKERHUB_USERNAME`</span> |<span dir='rtl'> username واقعی Docker Hub </span>|
| <span dir='ltr'>`DOCKERHUB_TOKEN`</span> |<span dir='rtl'> توکن ساخته‌شده در قدم ۲ </span>|

</div>

> 💡 برای فعال‌سازی مرحله‌ی Deploy خودکار به VPS، سه Secret دیگر هم لازم است: <span dir='ltr'>`VPS_HOST`</span>، <span dir='ltr'>`VPS_USER`</span>، <span dir='ltr'>`VPS_SSH_KEY`</span>.

### ۴. تست

```bash
git add .github/workflows/ci-portfolio.yml
git commit -m "ci: add GitHub Actions workflow for portfolio"
git push
```

<div align='right' dir='rtl'>

<span dir='rtl'>در تب **Actions** باید ببینی:</span>

</div>

```text
✅ CI — Portfolio / Test backend
✅ CI — Portfolio / Build backend
✅ CI — Portfolio / Build frontend
```

**🎉 از این به بعد، هر `git push` ایمیج جدید در Docker Hub تولید می‌کند.**

---

## ساختار پروژه

```text
docker-zero-to-hero/                 ← repo root
├── .github/
│   └── workflows/
│       └── ci-portfolio.yml         ← CI/CD pipeline (at repo root!)
└── projects/
    ├── ...
    └── 18-portfolio/
        ├── .env.example             ← committed (prod template)
        ├── compose.yaml      ← local dev
        ├── compose.prod.yaml ← production (no build)
        ├── README.md
        ├── README.fa.md
        ├── backend-django/
        │   ├── Dockerfile
        │   ├── entrypoint.sh        ← chown → migrate → collectstatic → gunicorn
        │   ├── requirements.txt
        │   ├── config/
        │   │   ├── settings.py
        │   │   └── urls.py          ← شامل /health/
        │   ├── portfolio/
        │   └── .env.example
        └── frontend-react/
            ├── Dockerfile           ← multi-stage (node → nginx)
            ├── nginx.conf.template  ← با ${BACKEND_HOST}
            └── src/
```

**نکته:** فایل <span dir='ltr'>CI/CD</span> (<span dir='ltr'>`.github/workflows/ci-portfolio.yml`</span>) در **ریشه‌ی ریپو** است، نه داخل <span dir='ltr'>`18-portfolio/`</span>.

---

<div align='right' dir='rtl'>

## <span dir='rtl'>Endpointهای API</span>

</div>

<div align='center' dir='rtl'>

| متد | مسیر | توضیح |
|-----|------|-------|
| <span dir='ltr'>GET</span> | <span dir='ltr'>`/api/skills/`</span> |<span dir='rtl'> لیست مهارت‌ها </span>|
| <span dir='ltr'>GET</span> | <span dir='ltr'>`/api/projects/`</span> |<span dir='rtl'> لیست پروژه‌ها </span>|
| <span dir='ltr'>GET</span> | <span dir='ltr'>`/api/projects/{slug}/`</span> |<span dir='rtl'> جزئیات پروژه </span>|
| <span dir='ltr'>POST</span> | <span dir='ltr'>`/api/contact/`</span> |<span dir='rtl'> ارسال فرم تماس </span>|
| <span dir='ltr'>GET</span> | <span dir='ltr'>`/admin/`</span> |<span dir='rtl'> پنل ادمین جنگو </span>|
| <span dir='ltr'>GET</span> | <span dir='ltr'>`/health/`</span> |<span dir='rtl'> بررسی سلامت </span>|

</div>

---

## 🧠 درس‌های عملی (باگ‌هایی که خودمان خوردیم)

<div align='right' dir='rtl'>

<span dir='rtl'>این پروژه از دل یک سری باگ واقعی متولد شد. **هر کدام یک درس است:**</span>

</div>

### ۱. پسورد PostgreSQL فقط بار اول اعمال می‌شود

<div align='right' dir='rtl'>

<span dir='rtl'>اگر <span dir='ltr'>volume</span> <span dir='ltr'>`postgres_data`</span> از قبل پر باشد، تغییر `POSTGRES_PASSWORD` در <span dir='ltr'>`.env`</span> هیچ تأثیری ندارد. PostgreSQL فقط بار **اول** (volume خالی) کاربر و پسورد را از متغیرها می‌سازد.</span>

</div>

<div align='center' dir='rtl'>

| علامت | راه‌حل |
|--------|--------|
| <span dir='ltr'>`FATAL: password authentication failed`</span> |<span dir='rtl'> <span dir='ltr'>`docker compose down -v`</span> (dev) یا <span dir='ltr'>`ALTER USER ... WITH PASSWORD '...';`</span> (prod) </span>|

</div>

<div align='right' dir='rtl'>

### <span dir='rtl'>۲. media volume با کاربر root ساخته می‌شود</span>

</div>

<div align='right' dir='rtl'>

<span dir='rtl'><span dir='ltr'>Docker</span> volumeها را با مالکیت `root` می‌سازد. اگر بک‌اند با `USER appuser` اجرا شود، اجازه نوشتن در <span dir='ltr'>`/app/media`</span> را ندارد ← `PermissionError` موقع آپلود تصویر.</span>

<br><br>

<span dir='rtl'>**راه‌حل:** <span dir='ltr'>`chown -R appuser:appuser /app/media`</span> در `entrypoint.sh` **قبل از** `exec gosu appuser` (چون فقط root می‌تواند chown کند). ترتیب حیاتی است.</span>

</div>

```sh
if [ "$(id -u)" = "0" ]; then
    chown -R appuser:appuser /app/staticfiles
    chown -R appuser:appuser /app/media
    exec gosu appuser "$0" "$@"
fi
```

<div align='right' dir='rtl'>

### <span dir='rtl'>۳. migrate باید قبل از createsuperuser اجرا شود</span>

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>اگر `createsuperuser` را قبل از `migrate` بزنی، جدول `auth_user` هنوز وجود ندارد ← `ProgrammingError`.</span>

<br><br>

<span dir='rtl'>**ترتیب صحیح در `entrypoint.sh`:**</span>

</div>

```sh
chown → migrate → collectstatic → gunicorn
```

### ۴. فایل <span dir='ltr'>`.env`</span> ریشه، هم در dev هم در prod خوانده می‌شود

<div align='right' dir='rtl'>

<span dir='rtl'>اگر در <span dir='ltr'>`.env`</span> مقادیر <span dir='ltr'>production</span> (`ALLOWED_HOSTS=your-domain.com`) را بگذاری و آن را در dev هم استفاده کنی، healthcheck (که با `Host: localhost` می‌زند) جواب **400 Bad Request** می‌گیرد و بک‌اند `unhealthy` می‌شود.</span>

<br><br>

<span dir='rtl'>**راه‌حل:** برای dev، فایل <span dir='ltr'>`.env`</span> ریشه را نداشته باش (defaultهای داخل `docker-compose.yaml` کافی‌اند)، یا آن را به <span dir='ltr'>`.env.prod.example`</span> تغییر نام بده.</span>

</div>

<div align='right' dir='rtl'>

### <span dir='rtl'>۵. nginx متغیر محیطی را مستقیم نمی‌خواند</span>

</div>

<div align='right' dir='rtl'>

<span dir='rtl'><span dir='ltr'>`proxy_pass http://$BACKEND_HOST:8000`</span> در nginx **کار نمی‌کند**، چون nginx این را متغیر داخلی خودش می‌بیند و نیاز به `resolver` دارد.</span>

<br><br>

<span dir='rtl'>**راه‌حل:** از **تمپلیت** و `envsubst` استفاده کن (بخش «چرا nginx با <span dir='ltr'>`${BACKEND_HOST}`</span>» را ببین).</span>

</div>

---

## نکات Production

<div align='right' dir='rtl'>

<span dir='rtl'>• [ ] `DEBUG=False`</span> <br>
<span dir='rtl'>• [ ] `SECRET_KEY` واقعی</span> <br>
<span dir='rtl'>• [ ] `ALLOWED_HOSTS` به دامنه‌ی واقعی</span> <br>
<span dir='rtl'>• [ ] `CORS_ALLOWED_ORIGINS` و `CSRF_TRUSTED_ORIGINS` به `https://yourdomain.com`</span> <br>
<span dir='rtl'>• [ ] HTTPS با `Let's Encrypt`</span> <br>
<span dir='rtl'>• [ ] `DOCKERHUB_USERNAME` و `DOCKERHUB_TOKEN` فقط در GitHub Secrets</span> <br>
<span dir='rtl'>• [ ] در `compose.prod.yaml` از نسخه‌ی دقیق استفاده کن (نه `latest`)</span> <br>
<span dir='rtl'>• [ ] بکاپ برای `postgres_data` و `media_files`</span> <br>
<span dir='rtl'>• [ ] سوپر یوزر را **دستی** با `createsuperuser` بساز (نه با متغیر محیطی)</span> <br>

</div>

---

## درس‌های مرتبط

<div align='right' dir='rtl'>

<span dir='rtl'>• [**درس ۱۸ — پورتفولیو: دیپلوی فول‌استک با Docker**](/fa/18-portfolio/README.md)</span>

</div>

---

## لایسنس

<p dir='rtl'>
MIT
</p>
