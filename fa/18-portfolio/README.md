<div align='right' dir='rtl'>

[🇬🇧 English](/en/18-portfolio/README.md)

</div>

# درس ۱۸ — پورتفولیو: دیپلوی روی سرور واقعی (دستی + خودکار)

## مقدمه

تا اینجای دوره، ۱۷ درس با هم گذروندیم. یاد گرفتیم چطور ایمیج بسازیم، به Docker Hub بفرستیم، و حتی با GitHub Actions خودکارش کنیم. ولی یه سوال خیلی مهم باقی مونده:

**«حالا که ایمیج‌هامون توی Docker Hub هستن، چطور با اون‌ها یه سایت واقعی توی اینترنت بالا بیاریم که همه بتونن ببینن؟»**

این درس، جواب همین سواله.

فرض کن یه نقاش ماهر شدی. تابلوی فوق‌العاده‌ای کشیدی. ولی تا وقتی تابلوت توی خونه‌ی خودت گوشه‌ی دیواره، هیچ‌کس نمی‌بینه‌ش. باید ببریش به یه **گالری هنری** تا همه ببینن.

**دیپلوی کردن** دقیقاً همینه: بردن پروژه از کامپیوتر خودت به یه **سرور واقعی** توی اینترنت، تا هر کسی با یه مرورگر بتونه سایتت رو ببینه.

<div align='right' dir='rtl'>

توی این درس، دو روش برای این کار یاد می‌گیریم:

</div>

<div align='center' dir='rtl'>

| روش | مثل چی می‌مونه؟ |
|-----|-----------------|
|<span dir='rtl'> **دستی** </span>|<span dir='rtl'> خودت تابلوت رو ببری گالری، قاب بزنی، بذاری روی دیوار </span>|
|<span dir='rtl'> **خودکار** </span>|<span dir='rtl'> یه ربات داشته باشی که هر بار تابلوی جدید کشیدی، خودش ببره گالری و نصب کنه </span>|

</div>

**هدف اصلی این درس:** بعد از این درس، می‌تونی هر پروژه‌ی داکرایز شده‌ای رو روی یه سرور واقعی، با دامنه و قفل سبز HTTPS بالا بیاری. **هم به روش دستی، هم خودکار.**

---

## آنچه یاد می‌گیری

<div align='right' dir='rtl'>

در پایان این درس می‌تونی:

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>• توضیح بدی **دیپلوی (Deploy)** چیه و چرا لازمه</span> <br>
<span dir='rtl'>• **فایل‌های داکری این پروژه** رو خط به خط درک کنی (<span dir='ltr'>Dockerfile</span>، <span dir='ltr'>entrypoint.sh</span>، <span dir='ltr'>nginx</span>، <span dir='ltr'>compose</span>)</span> <br>
<span dir='rtl'>• یه **VPS (سرور مجازی)** بخری و آماده کنی</span> <br>
<span dir='rtl'>• با **SSH** به سرور وصل شی</span> <br>
<span dir='rtl'>• پروژه رو **دستی** روی سرور بالا بیاری</span> <br>
<span dir='rtl'>• یه **دامنه** بخری و به سرور وصل کنی</span> <br>
<span dir='rtl'>• **گواهی SSL رایگان** با Let's Encrypt بگیری</span> <br>
<span dir='rtl'>• **خط لوله‌ی CI/CD** بسازی تا هر `git push` خودکار روی سرور دیپلوی بشه</span> <br>
<span dir='rtl'>• **ذهنیت داکری** داشته باشی: بدونی هر فایل چه نقشی داره</span> <br>

</div>

---

## ۱. اول، بذار بگم دیپلوی چیه؟ (به زبان خیلی ساده)

<div align='right' dir='rtl'>

تصور کن یه آشپز ماهر شدی و توی آشپزخونه‌ی خودت بهترین غذای دنیا رو پختی.

</div>

**اگه توی خونه‌ی خودت بمونی:**
<div align='right' dir='rtl'>

<span dir='rtl'>• فقط خودت و خانوادت می‌تونید غذا رو بخورید</span> <br>
<span dir='rtl'>• هیچ‌کس دیگه‌ای طعمش رو نمی‌چشه</span> <br>
<span dir='rtl'>• هیچ پولی هم در نمی‌آری</span> <br>

</div>

**ولی اگه یه رستوران باز کنی (دیپلوی کنی):**
<div align='right' dir='rtl'>

<span dir='rtl'>• هر کسی توی شهر می‌تونه بیاد و غذات رو بخوره</span> <br>
<span dir='rtl'>• اسمت معروف می‌شه</span> <br>
<span dir='rtl'>• می‌تونی درآمد داشته باشی</span> <br>

</div>

**دیپلوی کردن = باز کردن رستوران برای پروژه‌ت.**

<div align='center' dir='rtl'>

| اصطلاح | معنی ساده | معادل در آشپزی |
|--------|-----------|-----------------|
|<span dir='rtl'> **Development** (توسعه) </span>|<span dir='rtl'> پروژه روی کامپیوتر خودت </span>|<span dir='rtl'> آشپزخونه‌ی خودت </span>|
|<span dir='rtl'> **Production** (پروداکشن) </span>|<span dir='rtl'> پروژه روی یه سرور واقعی </span>|<span dir='rtl'> رستوران واقعی </span>|
|<span dir='rtl'> **Deploy** (دیپلوی) </span>|<span dir='rtl'> انتقال پروژه از کامپیوترت به سرور </span>|<span dir='rtl'> افتتاح رستوران </span>|
| <span dir='ltr'>**VPS**</span> |<span dir='rtl'> یه کامپیوتر اجاره‌ای توی اینترنت </span>|<span dir='rtl'> مغازه‌ای که اجاره کردی </span>|
|<span dir='rtl'> **Domain** (دامنه) </span>|<span dir='rtl'> آدرس سایت (مثل `google.com`) </span>|<span dir='rtl'> اسم رستورانت </span>|
| <span dir='ltr'>**SSL / HTTPS**</span> |<span dir='rtl'> قفل سبز مرورگر </span>|<span dir='rtl'> جواز بهداشت و ایمنی </span>|

</div>

---

## ۲. آشنایی با پروژه‌ی این درس

<div align='right' dir='rtl'>

پروژه‌ی این درس یه **پورتفولیوی شخصی** هست. یعنی یه وب‌سایت که خودت رو معرفی می‌کنی توش. سه بخش اصلی داره:

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>• **مهارت‌ها (Skills):** چیزهایی که بلدی (پایتون، جنگو، داکر، ...)</span> <br>
<span dir='rtl'>• **پروژه‌ها (Projects):** کارهایی که انجام دادی، با عکس و توضیح</span> <br>
<span dir='rtl'>• **فرم تماس (Contact):** آدم‌ها بتونن بهت پیام بفرستن</span> <br>

</div>

**این پروژه سه سرویس داره:**

<div align='center' dir='rtl'>

| سرویس | نقش | مثل چی می‌مونه؟ |
|--------|------|-----------------|
| <span dir='ltr'>`frontend`</span> |<span dir='rtl'> نمایش سایت به کاربر </span>|<span dir='rtl'> پیشخدمت رستوران </span>|
| <span dir='ltr'>`backend`</span> |<span dir='rtl'> مغز پروژه (منطق) </span>|<span dir='rtl'> آشپز </span>|
| <span dir='ltr'>`db`</span> |<span dir='rtl'> انبار داده‌ها </span>|<span dir='rtl'> انبار مواد اولیه </span>|

</div>

### ۲.۱. معماری کلی

```text
┌──────────────────────────────────────────────────┐
│                     کاربر                          │
│            (مرورگر روی گوشی یا لپ‌تاپ)                │
└───────────────────────┬──────────────────────────┘
                        │
                        ▼
┌──────────────────────────────────────────────────┐
│          frontend (Nginx، پورت 8093)              │
│                                                  │
│  /            ──►  فایل‌های React                   │
│  /api/        ──►  backend:8000                  │
│  /admin/      ──►  backend:8000                  │
│  /health/     ──►  backend:8000                  │
│  /media/      ──►  عکس‌های آپلود شده                  │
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

<div align='right' dir='rtl'>

**به این تصویر نگاه کن.** وقتی یه کاربر سایتت رو باز می‌کنه، این اتفاق‌ها می‌افته:

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>1. کاربر آدرس سایتت رو توی مرورگر می‌زنه</span> <br>
<span dir='rtl'>2. درخواستش می‌رسه به <span dir='ltr'>**frontend**</span> (Nginx)</span> <br>
<span dir='rtl'>3. اگه درخواست برای یه صفحه‌ی معمولی باشه، Nginx فایل HTML رو برمی‌گردونه</span> <br>
<span dir='rtl'>4. اگه درخواست برای داده باشه (مثلاً <span dir='ltr'>`/api/projects/`</span>)، Nginx می‌فرسته به **backend**</span> <br>
<span dir='rtl'>5. backend از **db** می‌پرسه و جواب می‌ده</span> <br>
<span dir='rtl'>6. Nginx جواب رو برمی‌گردونه به کاربر</span> <br>

</div>

**نکته‌ی کلیدی:** کاربر هیچ‌وقت مستقیم با backend حرف نمی‌زنه. همیشه از طریق <span dir='ltr'>frontend</span> (Nginx) می‌ره. این کار باعث امنیت و نظم می‌شه.

---

## ۳. فایل‌های داکری این پروژه (خیلی مهم!)

<div align='right' dir='rtl'>

توی درس‌های قبل، فایل‌های داکری رو دیدی. ولی این پروژه چند تا **تفاوت مهم** با قبلی‌ها داره که باید خوب بفهمیشون. اگه این‌ها رو بفهمی، هر پروژه‌ای رو می‌تونی دیپلوی کنی.

</div>

<div align='right' dir='rtl'>

### <span dir='rtl'>۳.۱. Dockerfile بک‌اند</span>

</div>

فایل `backend-django/Dockerfile`:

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

<div align='right' dir='rtl'>

**مرور خط به خط، به زبان ساده:**

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>• **<span dir='ltr'>`FROM python:3.12-slim`</span>:** از یه ایمیج پایه شروع می‌کنیم که پایتون داره. `slim` یعنی نسخه‌ی کوچیک (حدود ۱۵۰ مگابایت، به‌جای ۹۰۰ مگابایت).</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`ENV ...`</span>:** چند تا تنظیم برای پایتون. مثلاً `PYTHONUNBUFFERED=1` باعث می‌شه لاگ‌ها فوری دیده بشن.</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`WORKDIR /app`</span>:** می‌گیم همه‌ی کارها توی پوشه‌ی <span dir='ltr'>`/app`</span> انجام بشن.</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`RUN apt-get ...`</span>:** دو تا برنامه نصب می‌کنیم: `libpq5` (برای اتصال به PostgreSQL) و `gosu` (برای سوییچ کردن بین کاربر root و appuser). خط <span dir='ltr'>`rm -rf`</span> کش رو پاک می‌کنه تا حجم کم بشه.</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`COPY requirements.txt .`</span>:** اول فقط لیست پکیج‌ها رو کپی می‌کنیم. **چرا؟** چون داکر هر خط رو **کش** می‌کنه. اگه کد رو تغییر بدی ولی `requirements.txt` عوض نشه، این مرحله دوباره اجرا نمی‌شه. صرفه‌جویی بزرگ!</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`RUN pip install ...`</span>:** نصب پکیج‌های پایتون.</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`COPY . .`</span>:** بقیه‌ی کدها رو کپی می‌کنیم.</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`RUN mkdir -p /app/staticfiles /app/media`</span>:** دو تا پوشه می‌سازیم: یکی برای فایل‌های CSS/JS (استاتیک)، یکی برای عکس‌های آپلود شده (media). **این یک تغییر مهم نسبت به درس‌های قبلیه!**</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`useradd ... appuser`</span>:** یه کاربر غیر root به اسم `appuser` می‌سازیم. **چرا؟** چون اجرای برنامه با کاربر root خطرناکه. اگه هکر بتونه برنامه رو هک کنه، با root می‌تونه کل سرور رو کنترل کنه. با appuser فقط همون برنامه.</span> <br>
<span dir='rtl'>• **`ENTRYPOINT` و `CMD`:** نقطه‌ی شروع. `entrypoint.sh` اول کارهای آماده‌سازی رو انجام می‌ده، بعد `gunicorn` (سرور جنگو) رو بالا می‌آره.</span> <br>

</div>

**نکته‌ی خیلی مهم:** این Dockerfile **<span dir='ltr'>`USER appuser`</span> نداره!** چرا؟ چون `entrypoint.sh` خودش اون رو مدیریت می‌کنه. می‌رسیم بهش.

### ۳.۲. اسکریپت `entrypoint.sh` (قلب بک‌اند!)

فایل `backend-django/entrypoint.sh`:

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

<div align='right' dir='rtl'>

**این فایل چیکار می‌کنه؟ قدم به قدم:**

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>1. **<span dir='ltr'>`set -e`</span>:** اگه هر خطی خطا داد، کانتینر متوقف بشه. این کار باعث می‌شه خطاها زودتر دیده بشن.</span> <br>
<span dir='rtl'>2. **<span dir='ltr'>`if [ "$(id -u)" = "0" ]`</span>:** چک می‌کنه آیا ما الان با کاربر root اجرا می‌شیم یا نه. (<span dir='ltr'>`id -u`</span> عدد کاربر رو برمی‌گردونه؛ `0` یعنی root).</span> <br>
<span dir='rtl'>3. **اگه root بودیم:**</span> <br>
<span dir='rtl' style='margin-right:32px'>⁌ <span dir='ltr'>`chown -R appuser:appuser /app/staticfiles`</span> ← مالکیت پوشه‌ی استاتیک رو می‌ده به appuser</span> <br>
<span dir='rtl' style='margin-right:32px'>⁌ <span dir='ltr'>`chown -R appuser:appuser /app/media`</span> ← مالکیت پوشه‌ی media رو هم می‌ده به appuser. **این یک تغییر مهم نسبت به درس‌های قبلیه!**</span> <br>
<span dir='rtl' style='margin-right:32px'>⁌ <span dir='ltr'>`exec gosu appuser "$0" "$@"`</span> ← حالا با کاربر appuser، همین اسکریپت رو دوباره اجرا می‌کنه</span> <br>
<span dir='rtl'>4. **بار دوم که اجرا می‌شه:** دیگه root نیستیم. پس از بلوک `if` رد می‌شیم.</span> <br>
<span dir='rtl'>5. **<span dir='ltr'>`python manage.py migrate`</span>:** جداول دیتابیس رو می‌سازه (اگه نباشن).</span> <br>
<span dir='rtl'>6. **<span dir='ltr'>`python manage.py collectstatic`</span>:** فایل‌های CSS/JS رو جمع می‌کنه.</span> <br>
<span dir='rtl'>7. **<span dir='ltr'>`exec "$@"`</span>:** در نهایت، دستور اصلی (که همون `CMD` توی Dockerfile هست، یعنی `gunicorn`) رو اجرا می‌کنه.</span> <br>

</div>

**نکته‌ی طلایی:** چرا `chown` برای <span dir='ltr'>`/app/media`</span> اضافه شد؟

<div align='right' dir='rtl'>

تصور کن یه انبار داری (volume) که داکر با کلید **قفل بزرگ** (کاربر root) تحویل داده. کارگر تو (appuser) که کلید کوچیک داره، نمی‌تونه درش رو باز کنه. `chown` مثل اینه که قفل رو عوض کنی و کلید جدید به کارگر بدی. **بدون این کار، آپلود عکس با خطای Permission مواجه می‌شه!**

</div>

<div align='right' dir='rtl'>

### <span dir='rtl'>۳.۳. Dockerfile فرانت‌اند (Multi-stage)</span>

</div>

فایل `frontend-react/Dockerfile`:

```dockerfile
FROM node:22-alpine AS builder
# ============================================================
# مرحله ۱ — ساخت اپلیکیشن React
# ============================================================

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci || npm install

COPY . .
RUN npm run build

# ============================================================
# مرحله ۲ — سرو کردن فایل‌های ساخته‌شده با Nginx
# ============================================================
FROM nginx:1.27-alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf.template /etc/nginx/templates/default.conf.template

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**چرا دو مرحله (Multi-stage)؟**

<div align='center' dir='rtl'>

| مرحله | چی داره | حجم |
|-------|---------|-----|
|<span dir='rtl'> مرحله ۱ (builder) </span>|<span dir='rtl'> Node.js + کد <span dir='ltr'>React</span> + <span dir='ltr'>node_modules</span> </span>|<span dir='rtl'> <span dir='ltr'>~۵۰۰</span> مگابایت </span>|
|<span dir='rtl'> مرحله ۲ (final) </span>|<span dir='rtl'> فقط Nginx + فایل‌های build شده </span>|<span dir='rtl'> <span dir='ltr'>~۵۵</span> مگابایت </span>|

</div>

<div align='right' dir='rtl'>

**مثل این می‌مونه که:** یه کارگاه نجاری اجاره کنی، میز رو بسازی، بعد کارگاه رو ترک کنی و فقط میز رو با خودت ببری خونه. کارگاه (Node.js) فقط برای ساختن لازمه، نه برای استفاده.

</div>

**تفاوت مهم با درس ۱۷:** خط `COPY nginx.conf.template` به جای `nginx.conf` اومده و مقصدش <span dir='ltr'>`/etc/nginx/templates/`</span> هست، نه <span dir='ltr'>`/etc/nginx/conf.d/`</span>. توضیحش رو در بخش بعد می‌دم.

<div align='right' dir='rtl'>

### <span dir='rtl'>۳.۴. Nginx با متغیر محیطی (خیلی مهم!)</span>

</div>

فایل `frontend-react/nginx.conf.template`:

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

**این فایل چه کاری می‌کنه؟**

<div align='right' dir='rtl'>

تصور کن Nginx یه **دربان** هست که هر کسی می‌خواد وارد ساختمون بشه، اول ازش می‌پرسه «کجا می‌ری؟». بر اساس جواب، مسیرش رو مشخص می‌کنه:

</div>

<div align='center' dir='rtl'>

| آدرس درخواست |<span dir='rtl'> Nginx چیکار می‌کنه </span>|
|--------------|---------------------|
| <span dir='ltr'>`/api/...`</span> |<span dir='rtl'> می‌فرسته به <span dir='ltr'>backend</span> (Django) </span>|
| <span dir='ltr'>`/admin/...`</span> |<span dir='rtl'> می‌فرسته به backend (پنل ادمین) </span>|
| <span dir='ltr'>`/health/...`</span> |<span dir='rtl'> می‌فرسته به backend (بررسی سلامت) </span>|
| <span dir='ltr'>`/media/...`</span> |<span dir='rtl'> خودش عکس‌ها رو از پوشه‌ی media می‌ده </span>|
| <span dir='ltr'>`/static/...`</span> |<span dir='rtl'> خودش فایل‌های CSS/JS رو می‌ده </span>|
|<span dir='rtl'> هر چیز دیگه </span>|<span dir='rtl'> فایل `index.html` (صفحه‌ی React) رو می‌ده </span>|

</div>

**نکته‌ی تغییر مهم: <span dir='ltr'>`${BACKEND_HOST}`</span> چیه؟**

<div align='right' dir='rtl'>

توی درس ۱۷، ما نوشته بودیم <span dir='ltr'>`proxy_pass http://backend:8000`</span> (اسم سرویس رو مستقیم نوشته بودیم). این کار یه **مشکل بزرگ** داره: اگه پروژه رو روی یه پلتفرم دیگه (غیر از Docker Compose) اجرا کنی که اسم سرویس بک‌اندش `backend` نباشه، **همه‌چیز می‌شکنه!**

راه‌حل: **متغیر محیطی**. به‌جای اسم ثابت، از <span dir='ltr'>`${BACKEND_HOST}`</span> استفاده می‌کنیم. یه جایی دیگه (توی `compose.yaml`) به Nginx می‌گیم «`BACKEND_HOST` یعنی چی». این‌طوری ایمیج رو یه جا می‌سازی، هر جا اجرا می‌کنی، با یه متغیر ساده، سازگار می‌شه.

</div>

<div align='right' dir='rtl'>

**چطور Nginx این متغیر رو می‌خونه؟** اینجاست که فایل `nginx.conf.template` جادو می‌کنه. تصویر رسمی `nginx` خودش یه ابزار داره به اسم `envsubst` که هر فایل <span dir='ltr'>`.template`</span> توی <span dir='ltr'>`/etc/nginx/templates/`</span> رو می‌گیره، متغیرها رو با مقدار واقعی جایگزین می‌کنه، و خروجی رو می‌ذاره توی <span dir='ltr'>`/etc/nginx/conf.d/default.conf`</span>. پس موقع اجرا، Nginx یه فایل معمولی می‌بینه، نه یه فایل با متغیر.

</div>

<div align='right' dir='rtl'>

### <span dir='rtl'>۳.۵. `compose.yaml` (برای محیط توسعه)</span>

</div>

فایل `compose.yaml`:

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

**مرور بخش‌های مهم:**

<div align='right' dir='rtl'>

<span dir='rtl'>• **چهار سرویس:** <span dir='ltr'>`db`</span>، <span dir='ltr'>`migrate`</span> (یک‌بارمصرف)، <span dir='ltr'>`backend`</span>، <span dir='ltr'>`frontend`</span></span> <br>
<span dir='rtl'>• **<span dir='ltr'>`build:`</span>** یعنی «از روی کدهای روی سیستمم ایمیج بساز» (برای توسعه)</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`&django_env`</span> و <span dir='ltr'>`*django_env`</span>:** این یه ترفند YAML هست. به‌جای اینکه همون متغیرها رو دو بار بنویسیم (توی `migrate` و `backend`)، یه بار تعریف می‌کنیم و جای دیگه فقط بهش ارجاع می‌دیم.</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`healthcheck`</span>:** به داکر می‌گیم «چطور بفهمی این سرویس سالمه؟». مثلاً برای `db`، دستور `pg_isready` رو اجرا کن. برای `backend`، یه درخواست به <span dir='ltr'>`/health/`</span> بفرست.</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`depends_on: condition: service_healthy`</span>:** می‌گیم «تا وقتی db سالم نشده، backend رو بالا نیار».</span> <br>
<span dir='rtl'>• **سه volume:** <span dir='ltr'>`postgres_data`</span> (دیتابیس)، <span dir='ltr'>`static_files`</span> (CSS/JS)، <span dir='ltr'>`media_files`</span> (عکس‌ها). **<span dir='ltr'>`media_files`</span> یک تغییر مهمه!**</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`BACKEND_HOST=backend`</span>:** این خط، متغیر nginx رو پر می‌کنه. یعنی Nginx در نهایت <span dir='ltr'>`proxy_pass http://backend:8000`</span> می‌بینه.</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`ports: 127.0.0.1:8093:80`</span>:** پورت ۸۰ کانتینر، روی پورت ۸۰۹۳ سیستم شما باز می‌شه. فقط از `localhost` قابل دسترسیه (برای امنیت).</span> <br>

</div>

<div align='right' dir='rtl'>

### <span dir='rtl'>۳.۶. `compose.prod.yaml` (برای محیط پروداکشن)</span>

</div>

فایل `compose.prod.yaml`:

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

**تفاوت‌های اصلی با `compose.yaml` (خیلی مهم!):**

<div align='center' dir='rtl'>

| بخش | <span dir='ltr'>`compose.yaml`</span> (dev) | <span dir='ltr'>`compose.prod.yaml`</span> (prod) |
|-----|----------------------|----------------------------|
| <span dir='ltr'>`migrate`</span> |<span dir='rtl'> دارد </span>|<span dir='rtl'> **ندارد!** (migrate در entrypoint انجام می‌شه) </span>|
| <span dir='ltr'>`backend`</span> | <span dir='ltr'>`build:`</span> | <span dir='ltr'>`image: ${DOCKERHUB_USERNAME}/portfolio-backend:latest`</span> |
| <span dir='ltr'>`frontend`</span> | <span dir='ltr'>`build:`</span> | <span dir='ltr'>`image: ${DOCKERHUB_USERNAME}/portfolio-frontend:latest`</span> |
|<span dir='rtl'> `ports` فرانت </span>| <span dir='ltr'>`127.0.0.1:8093:80`</span> |<span dir='rtl'> `80:80` (عمومی) </span>|
| <span dir='ltr'>`DEBUG`</span> | <span dir='ltr'>`True`</span> | <span dir='ltr'>`False`</span> |

</div>

<div align='right' dir='rtl'>

**توضیح سه تفاوت مهم:**

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>1. **چرا `migrate` حذف شد؟** چون توی پروداکشن، `entrypoint.sh` خودش migrate رو اجرا می‌کنه. توی dev یه سرویس جدا داشتیم برای کنترل بیشتر، ولی توی prod یه سرویس کمتر یعنی سادگی بیشتر و دردسر کمتر.</span> <br>
<span dir='rtl'>2. **چرا <span dir='ltr'>`image:`</span> به جای <span dir='ltr'>`build:`</span>؟** توی پروداکشن، نمی‌خوایم ایمیج ساخته بشه (چون کد منبع رو نداریم، فقط ایمیج آماده از Docker Hub می‌کشیم). اینطوری سرور به هیچ کدی نیاز نداره، فقط Docker.</span> <br>
<span dir='rtl'>3. **چرا <span dir='ltr'>`ports: 80:80`</span>؟** توی dev فقط از `localhost` قابل دسترسی بود (برای امنیت). توی prod باید از اینترنت قابل دسترسی باشه (پورت ۸۰ روی همه‌ی اینترفیس‌ها).</span> <br>

</div>

---

## ۴. قبل از دیپلوی: انتخاب هاست

<div align='right' dir='rtl'>

حالا که پروژه رو خوب شناختی، باید بریم سراغ خرید یه **VPS** (سرور مجازی).

<span dir='rtl'>**VPS چیه؟** یه کامپیوتر واقعیه که توی یه دیتاسنتر (مرکز داده) قرار داره، و تو اجاره‌ش می‌کنی. مثل اجاره کردن یه آپارتمان؛ کلیدش دست توئه، ولی ساختمون مال یه نفر دیگه‌ست.</span>

</div>

### ۴.۱. معرفی چند سرویس‌دهنده

<div align='right' dir='rtl'>

دو دسته سرویس‌دهنده داریم: **ایرانی** و **خارجی**. هر کدوم مزایا و معایب خودشون رو دارن.

</div>

**سرویس‌دهنده‌های خارجی (معروف و پرکاربرد در بازار کار):**

<div align='center' dir='rtl'>

| نام | کشور | مزیت | معایب |
|-----|------|------|-------|
| <span dir='ltr'>**DigitalOcean**</span> |<span dir='rtl'> آمریکا </span>|<span dir='rtl'> رابط کاربری ساده، پشتیبانی خوب، ۶ دلار شروع </span>| برای ایرانی‌ها گاهی نیاز به کارت بین‌المللی </span>|
| <span dir='ltr'>**Hetzner**</span> |<span dir='rtl'> آلمان </span>|<span dir='rtl'> قیمت عالی، سرعت بالا، ۴ یورو شروع </span>| نیاز به تأیید هویت دقیق‌تر </span>|
| <span dir='ltr'>**Contabo**</span> |<span dir='rtl'> آلمان </span>|<span dir='rtl'> منابع زیاد با قیمت کم </span>| رابط کاربری قدیمی </span>|

</div>

**سرویس‌دهنده‌های ایرانی:**

<div align='center' dir='rtl'>

| نام | مزیت | معایب |
|-----|------|-------|
|<span dir='rtl'> **آروان‌کلود (ArvanCloud)** </span>|<span dir='rtl'> پرداخت ریالی، پشتیبانی فارسی، CDN رایگان </span>|<span dir='rtl'> قیمت کمی بالاتر از خارجی </span>|
|<span dir='rtl'> **پارس‌پک (ParsPack)** </span>|<span dir='rtl'> پلن‌های متنوع، پشتیبانی خوب </span>| — |
|<span dir='rtl'> **لیارا (Liara)** </span>|<span dir='rtl'> PaaS (کمتر کنترل، ولی ساده‌تر) </span>|<span dir='rtl'> مناسب برای VPS خالص نیست </span>|

</div>

**پیشنهاد من برای این درس:**

<div align='right' dir='rtl'>

ما در این درس از **DigitalOcean** استفاده می‌کنیم، چون:

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>• رابط کاربری خیلی ساده‌ای داره</span> <br>
<span dir='rtl'>• مستنداتش عالیه</span> <br>
<span dir='rtl'>• توی بازار کار خیلی استفاده می‌شه</span> <br>
<span dir='rtl'>• مراحلش با هر VPS دیگه‌ای یکسانه (اگه ArvanCloud هم بگیری، مراحل تقریباً همینه)</span> <br>

</div>

<div align='right' dir='rtl'>

**نکته‌ی مهم برای بازار کار:** فرق نمی‌کنه از کدوم سرویس‌دهنده استفاده می‌کنی. **اصول <span dir='ltr'>SSH</span>، <span dir='ltr'>Docker</span>، <span dir='ltr'>Nginx</span> همه‌جا یکسانه.** اگه این‌ها رو بلد باشی، هر VPS رو می‌تونی راه بندازی.

</div>

### ۴.۲. ساخت سرور

<div align='right' dir='rtl'>

**قدم ۱:** برو به سایت [digitalocean.com](https://www.digitalocean.com) و ثبت‌نام کن.

**قدم ۲:** روی **<span dir='ltr'>Create</span> ← <span dir='ltr'>Droplets</span>** کلیک کن.

**قدم ۳:** تنظیمات زیر رو انتخاب کن:

</div>

<div align='center' dir='rtl'>

| تنظیم | مقدار | چرا؟ |
|--------|-------|------|
| <span dir='ltr'>**Region**</span> |<span dir='rtl'> نزدیک‌ترین به کاربرانت (مثلاً Frankfurt) </span>|<span dir='rtl'> سرعت بیشتر </span>|
| <span dir='ltr'>**Image**</span> | <span dir='ltr'>Ubuntu 24.04</span> |<span dir='rtl'> استاندارد و ساده </span>|
| <span dir='ltr'>**Size**</span> |<span dir='rtl'> <span dir='ltr'>Basic</span>، <span dir='ltr'>۲GB RAM</span> / ۱ CPU (۶ دلار در ماه) </span>|<span dir='rtl'> کافیه </span>|
| <span dir='ltr'>**Authentication**</span> | <span dir='ltr'>SSH Key</span> |<span dir='rtl'> امن‌تر از رمز عبور </span>|

</div>

**قدم ۴:** روی **Create Droplet** کلیک کن. بعد از ۳۰-۶۰ ثانیه، یه **IP عمومی** بهت می‌ده (مثلاً `164.90.123.45`). این IP رو یه جا ذخیره کن.

**قدم ۵:** اگه SSH Key نداری، توی DigitalOcean گزینه‌ی **New SSH Key** رو بزن. یه راهنمای ساده بهت نشون می‌ده. خلاصه‌اش اینه:

```bash
ssh-keygen -t ed25519 -C "your-email@example.com"    # روی کامپیوتر خودت
# Enter Enter Enter (بدون رمز)
# کلید عمومی رو کپی کن
cat ~/.ssh/id_ed25519.pub
```

محتوای خروجی (کلید عمومی) رو توی DigitalOcean پیست کن.

---

## ۵. دیپلوی دستی (مسیر اول، قدم به قدم)

### ۵.۱. آماده‌سازی ایمیج‌ها روی سیستم خودت

<div align='right' dir='rtl'>

قبل از اینکه بریم سرور، باید ایمیج‌های پروژه رو روی **کامپیوتر خودت** بسازی و به Docker Hub بفرستی.

</div>

```bash
cd projects/18-portfolio  # برو به پوشه‌ی پروژه

docker login  # اگه قبلاً لاگین نکردی

# ساخت ایمیج بک‌اند و پوش
docker build -t YOUR_USERNAME/portfolio-backend:latest ./backend-django
docker push YOUR_USERNAME/portfolio-backend:latest

# ساخت ایمیج فرانت‌اند و پوش
docker build -t YOUR_USERNAME/portfolio-frontend:latest ./frontend-react
docker push YOUR_USERNAME/portfolio-frontend:latest
```

<div align='right' dir='rtl'>

به‌جای `YOUR_USERNAME` یوزرنیم Docker Hub خودت رو بذار. صبر کن تا پوش کامل بشه. حالا ایمیج‌ها توی Docker Hub هستن و سرور می‌تونه ازشون استفاده کنه.

</div>

### ۵.۲. اتصال به سرور با SSH

<div align='right' dir='rtl'>

<span dir='rtl'>**SSH چیه؟** یه راه برای اینکه از کامپیوتر خودت، به یه کامپیوتر دیگه (مثل VPS) وصل بشی و دستور بدی. مثل اینه که از خونه‌ت به رستورانت زنگ بزنی و بگی «چراغ‌ها رو روشن کن».</span>

</div>

<div align='right' dir='rtl'>

**روی PowerShell ویندوز** یا **Terminal مک/لینوکس** این دستور رو بزن:

</div>

```bash
ssh root@SERVER_IP
```

به‌جای `SERVER_IP` آدرس IP سرورت رو بذار (مثلاً `164.90.123.45`).

<div align='right' dir='rtl'>

اگه اولین باره، ازت می‌پرسه «آیا به این سرور اعتماد داری؟» بنویس `yes` و Enter بزن. بعد باید صفحه‌ای ببینی که شروع می‌شه با <span dir='ltr'>`root@ubuntu:~#`</span> یا <span dir='ltr'>`root@droplet:~#`</span>. **تبریک! حالا روی سروری.**

</div>

### ۵.۳. نصب Docker و Git روی سرور

<div align='right' dir='rtl'>

**مهم:** این دستورات رو **روی سرور** می‌زنی، نه روی کامپیوتر خودت. (بعد از اینکه با SSH وصل شدی)

</div>

```bash
apt update && apt upgrade -y   # ۱. به‌روزرسانی سیستم

curl -fsSL https://get.docker.com | sh   # ۲. نصب Docker

apt install -y git     # ۳. نصب Git

# ۴. چک کردن نصب
docker --version
docker compose version
git --version
```

<div align='right' dir='rtl'>

اگه هر سه دستور نسخه نشون دادن، همه‌چیز درسته.

</div>

### ۵.۴. باز کردن پورت‌های ۸۰ و ۴۴۳

<div align='right' dir='rtl'>

سایت ما با پورت ۸۰ (HTTP) و ۴۴۳ (HTTPS) کار می‌کنه. باید این‌ها رو باز کنیم تا از اینترنت قابل دسترس باشن.

</div>

**اول روی سرور، فایروال اوبونتو رو باز کن:**

```bash
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 22/tcp
ufw enable
```

<div align='right' dir='rtl'>

**دوم روی پنل DigitalOcean:**

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>1. برو به پنل Droplet خودت</span> <br>
<span dir='rtl'>2. تب <span dir='ltr'>**Networking**</span> ← <span dir='ltr'>**Firewalls**</span> ← <span dir='ltr'>**Create Firewall**</span></span> <br>
<span dir='rtl'>3. سه تا قانون اضافه کن:</span> <br>
<span dir='rtl' style='margin-right:32px'>⁌ SSH (پورت 22) از همه جا</span> <br>
<span dir='rtl' style='margin-right:32px'>⁌ HTTP (پورت 80) از همه جا</span> <br>
<span dir='rtl' style='margin-right:32px'>⁌ HTTPS (پورت 443) از همه جا</span> <br>
<span dir='rtl'>4. **Apply to Droplet** رو بزن</span> <br>

</div>

<div align='right' dir='rtl'>

> **نکته:** این مرحله رو فراموش نکن! اگه فقط روی سرور `ufw` رو باز کنی ولی روی پنل DigitalOcean نه، سایتت از بیرون قابل دسترس **نخواهد بود**.

</div>

### ۵.۵. کلون کردن پروژه روی سرور

```bash
cd ~   # برو به پوشه‌ی خونه

# کلون پروژه
git clone https://github.com/QUANTORIS01/docker-zero-to-hero.git
cd docker-zero-to-hero/projects/18-portfolio
```

<div align='right' dir='rtl'>

حالا کدهای پروژه روی سرور هستن. **کدهایی که بهشون نیاز نداریم** (چون ایمیج از Docker Hub می‌کشیم)، ولی چند فایل مهم توشون هست: <span dir='ltr'>`compose.prod.yaml`</span>، <span dir='ltr'>`.env.example`</span>، و <span dir='ltr'>`nginx.conf.template`</span> (که توی ایمیج build شده).

</div>

### ۵.۶. ساخت فایل <span dir='ltr'>`.env`</span> برای پروداکشن

<div align='right' dir='rtl'>

فایل <span dir='ltr'>`.env`</span>، **مهم‌ترین فایل** برای پروداکشنه. همه‌ی رمزها و تنظیمات حساس اینجاست. این فایل **نباید هیچ‌وقت** به گیت‌هاب push بشه (که نمیشه، چون توی <span dir='ltr'>`.gitignore`</span> هست).

</div>

```bash
cp .env.example .env   # از روی تمپلیت، فایل اصلی رو بساز

nano .env   # بازش کن برای ویرایش
```

<div align='right' dir='rtl'>

حالا این مقادیر رو پر کن (به جای مقادیر نمونه):

</div>

<div align='center' dir='rtl'>

| متغیر | مقدار | توضیح |
|--------|-------|-------|
| <span dir='ltr'>`DOCKERHUB_USERNAME`</span> |<span dir='rtl'> یوزرنیم Docker Hub خودت </span>|<span dir='rtl'> مثلاً `mcsrayan` </span>|
| <span dir='ltr'>`SECRET_KEY`</span> |<span dir='rtl'> یه رشته‌ی طولانی تصادفی </span>|<span dir='rtl'> با دستور <span dir='ltr'>`python -c "import secrets; print(secrets.token_urlsafe(50))"`</span> بساز </span>|
| <span dir='ltr'>`DEBUG`</span> | <span dir='ltr'>`False`</span> |<span dir='rtl'> حتماً `False` توی پروداکشن </span>|
| <span dir='ltr'>`ALLOWED_HOSTS`</span> |<span dir='rtl'> <span dir='ltr'>`SERVER_IP`</span> یا <span dir='ltr'>`your-domain.com`</span> </span>|<span dir='rtl'> فعلاً IP سرورت رو بذار </span>|
| <span dir='ltr'>`CORS_ALLOWED_ORIGINS`</span> | <span dir='ltr'>`http://SERVER_IP`</span> |<span dir='rtl'> با IP فعلاً </span>|
| <span dir='ltr'>`CSRF_TRUSTED_ORIGINS`</span> | <span dir='ltr'>`http://SERVER_IP`</span> |<span dir='rtl'> با IP فعلاً </span>|
| <span dir='ltr'>`POSTGRES_DB`</span> | <span dir='ltr'>`portfolio`</span> |<span dir='rtl'> اسم دیتابیس </span>|
| <span dir='ltr'>`POSTGRES_USER`</span> | <span dir='ltr'>`portfolio`</span> |<span dir='rtl'> یوزر دیتابیس </span>|
| <span dir='ltr'>`POSTGRES_PASSWORD`</span> |<span dir='rtl'> یه پسورد قوی </span>|<span dir='rtl'> مثلاً <span dir='ltr'>`My$tr0ngP@ss2024`</span> </span>|

</div>

**چطور توی `nano` ذخیره کنی؟**
<div align='right' dir='rtl'>

<span dir='rtl'>1. `Ctrl + X` (خروج)</span> <br>
<span dir='rtl'>2. `Y` (بله، ذخیره کن)</span> <br>
<span dir='rtl'>3. `Enter` (تأیید نام فایل)</span> <br>

</div>

### ۵.۷. اجرای پروژه

```bash
docker compose -f compose.prod.yaml up -d
```

<div align='right' dir='rtl'>

**این دستور چیکار می‌کنه؟**

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>1. ایمیج <span dir='ltr'>`portfolio-backend:latest`</span> رو از Docker Hub می‌کشه</span> <br>
<span dir='rtl'>2. ایمیج <span dir='ltr'>`portfolio-frontend:latest`</span> رو از Docker Hub می‌کشه</span> <br>
<span dir='rtl'>3. ایمیج <span dir='ltr'>`postgres:16`</span> رو می‌کشه</span> <br>
<span dir='rtl'>4. سه کانتینر رو راه‌اندازی می‌کنه: <span dir='ltr'>`db`</span>، <span dir='ltr'>`backend`</span>، <span dir='ltr'>`frontend`</span></span> <br>

</div>

<div align='right' dir='rtl'>

<span dir='rtl'><span dir='ltr'>`-d`</span> یعنی «در پس‌زمینه اجرا کن» (Detached). اگه می‌خواستی لاگ‌ها رو ببینی، <span dir='ltr'>`-d`</span> رو برمی‌داشتی.</span>

</div>

**صبر کن تا همه سرویس‌ها بالا بیان. چک کن:**

```bash
docker compose -f compose.prod.yaml ps
```

<div align='right' dir='rtl'>

باید ببینی که `backend` و `db` در وضعیت **healthy** هستن:

</div>

```text
NAME                    STATUS
18-portfolio-db-1       Up (healthy)
18-portfolio-backend-1  Up (healthy)
18-portfolio-frontend-1 Up
```

### ۵.۸. ساخت سوپر یوزر (ادمین)

```bash
docker compose -f compose.prod.yaml exec backend python manage.py createsuperuser
```

<div align='right' dir='rtl'>

ازت می‌پرسه <span dir='ltr'>Username</span>، <span dir='ltr'>Email</span>، <span dir='ltr'>Password</span>. پر کن. **نکته:** موقع تایپ پسورد، چیزی نشون داده نمی‌شه (نه ستاره، نه نقطه). این یه ویژگی امنیتی لینوکسه. فقط تایپ کن و Enter بزن.

</div>

### ۵.۹. تست اولیه

<div align='right' dir='rtl'>

برو توی مرورگرت و آدرس زیر رو باز کن:

</div>

```text
http://SERVER_IP
```

<div align='right' dir='rtl'>

باید صفحه‌ی پورتفولیو رو ببینی. اگه باز شد، **دیپلوی دستی موفق بوده!** 🎉

برو به <span dir='ltr'>`http://SERVER_IP/admin/`</span> و با یوزر/پسوردی که ساختی لاگین کن. یه Skill یا Project اضافه کن. برگرد به صفحه‌ی اصلی، باید ببینیش.

</div>

---

## ۶. دامنه و SSL (قفل سبز HTTPS)

<div align='right' dir='rtl'>

الان سایت ما با IP و روی HTTP کار می‌کنه. ولی هیچ‌کس IP حفظ نمی‌کنه. باید یه **دامنه** (مثل `myportfolio.com`) داشته باشیم و **SSL** (قفل سبز) بگیریم.

</div>

### ۶.۱. خرید دامنه

<div align='right' dir='rtl'>

از هر جایی می‌تونی دامنه بخری. چند گزینه‌ی معروف:

</div>

<div align='center' dir='rtl'>

| سرویس‌دهنده | توضیح |
|-------------|-------|
| <span dir='ltr'>**Namecheap**</span> |<span dir='rtl'> ساده، ارزان، معروف </span>|
| <span dir='ltr'>**GoDaddy**</span> |<span dir='rtl'> بزرگ‌ترین، کمی گران‌تر </span>|
| <span dir='ltr'>**Cloudflare**</span> |<span dir='rtl'> ارزان، امکانات اضافی عالی </span>|
|<span dir='rtl'> **ایران‌سرور** </span>|<span dir='rtl'> ایرانی، پرداخت ریالی </span>|

</div>

<div align='right' dir='rtl'>

یه دامنه بخر (مثلاً `myportfolio.com`). حدود ۱۰-۱۵ دلار در سال.

</div>

### ۶.۲. اتصال دامنه به سرور

<div align='right' dir='rtl'>

بعد از خرید دامنه، باید به سرویس‌دهنده بگی «آدرس سایت من کجاست؟». این کار با **رکورد DNS** انجام می‌شه.

</div>

<div align='right' dir='rtl'>

**توی پنل DNS دامنه‌ت (مثلاً Namecheap):**

</div>

<div align='center' dir='rtl'>

| Type | Host | Value | TTL |
|------|------|-------|-----|
| <span dir='ltr'>A | <span dir='ltr'>`@`</span> | <span dir='ltr'>`SERVER_IP`</span> | <span dir='ltr'>Automatic</span> |
| <span dir='ltr'>A | <span dir='ltr'>`www`</span> | <span dir='ltr'>`SERVER_IP`</span> | <span dir='ltr'>Automatic</span> |

</div>

<div align='right' dir='rtl'>

**توضیح:** رکورد A یعنی «این دامنه رو به این IP وصل کن». <span dir='ltr'>`@`</span> یعنی خود دامنه (myportfolio.com). <span dir='ltr'>`www`</span> یعنی www.myportfolio.com.

**صبر کن:** ممکنه ۵ دقیقه تا ۱ ساعت طول بکشه تا تغییرات DNS همه‌جا پخش بشه. می‌تونی با دستور <span dir='ltr'>`ping myportfolio.com`</span> چک کنی.

</div>

### ۶.۳. دریافت SSL رایگان با Let's Encrypt

<div align='right' dir='rtl'>

<span dir='rtl'>**SSL چیه؟** یه گواهی که مرورگر رو مطمئن می‌کنه «این سایت واقعاً همونیه که ادعا می‌کنه». بدون SSL، مرورگرها می‌گن «این سایت ناامنه» و یه هشدار قرمز می‌دن. با SSL، قفل سبز می‌شه.</span>

<span dir='rtl'>**Let's Encrypt چیه؟** یه سازمان غیرانتفاعیه که SSL **رایگان** می‌ده. بهت گواهی ۹۰ روزه می‌ده، ولی می‌تونی خودکار تمدیدش کنی.</span>

</div>

**قدم ۱: نصب Certbot روی سرور**

```bash
apt install -y certbot
```

**قدم ۲: توقف موقت فرانت‌اند (برای آزاد شدن پورت ۸۰)**

```bash
docker compose -f compose.prod.yaml stop frontend
```

<div align='right' dir='rtl'>

**چرا؟** Certbot برای تأیید مالکیت دامنه، یه فایل موقت روی پورت ۸۰ می‌ذاره و به Let's Encrypt می‌گه «بیا چک کن». اگه فرانت‌اند روی ۸۰ باشه، نمی‌تونه.

</div>

**قدم ۳: دریافت گواهی**

```bash
certbot certonly --standalone -d your-domain.com -d www.your-domain.com
```

<div align='right' dir='rtl'>

به‌جای <span dir='ltr'>`your-domain.com`</span> دامنه‌ی خودت رو بذار. Certbot ازت ایمیل می‌خواد (برای یادآوری تمدید). پر کن.

اگه موفق باشه، گواهی‌ها ذخیره می‌شن توی <span dir='ltr'>`/etc/letsencrypt/live/your-domain.com/`</span>.

</div>

**قدم ۴: به‌روزرسانی `nginx.conf.template` برای HTTPS**

<div align='right' dir='rtl'>

حالا باید Nginx رو طوری تنظیم کنیم که از SSL استفاده کنه. فایل <span dir='ltr'>`frontend-react/nginx.conf.template`</span> رو **روی سیستم خودت** (نه سرور) باز کن و بلاک `server` رو به این شکل تغییر بده:

</div>

```nginx
server {  # بخش HTTP - همه رو ریدایرکت کن به HTTPS
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

# بخش HTTPS - اصلی
server {
    listen 443 ssl;
    server_name your-domain.com www.your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # بقیه‌ی locationها بدون تغییر
    location /api/ {
        proxy_pass http://${BACKEND_HOST}:8000;
        # ...
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**قدم ۵: به‌روزرسانی `compose.prod.yaml` برای mount کردن گواهی‌ها**

<div align='right' dir='rtl'>

در فایل `compose.prod.yaml`، بخش `frontend` رو به این شکل تغییر بده:

</div>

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

<div align='right' dir='rtl'>

**قدم ۶:** حالا باید ایمیج فرانت‌اند رو دوباره بسازی (چون nginx.conf.template تغییر کرد)، پوش کنی، و روی سرور pull کنی:

</div>

```bash

docker build -t YOUR_USERNAME/portfolio-frontend:latest ./frontend-react  # روی سیستم خودت
docker push YOUR_USERNAME/portfolio-frontend:latest

# روی سرور
cd ~/docker-zero-to-hero/projects/18-portfolio
docker compose -f compose.prod.yaml pull frontend
docker compose -f compose.prod.yaml up -d --force-recreate frontend
```

**قدم ۷: تست**

<div align='right' dir='rtl'>

برو توی مرورگر: `https://your-domain.com`

باید قفل سبز ببینی. تبریک! سایتت الان امن و با دامنه‌ست. 🔐

</div>

**نکته‌ی مهم: تمدید خودکار**

<div align='right' dir='rtl'>

گواهی‌های Let's Encrypt فقط ۹۰ روز اعتبار دارن. Certbot خودش یه cron job نصب می‌کنه که هر ۶۰ روز تمدید می‌کنه. فقط باید مطمئن شی که کانتینر فرانت‌اند همیشه بالاست.

</div>

---

## ۷. دیپلوی خودکار (مسیر دوم، CI/CD)

<div align='right' dir='rtl'>

تا اینجا، هر بار که کد رو تغییر می‌دادی، باید این کارها رو **دستی** انجام می‌دادی:

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>1. `docker build` بزنی</span> <br>
<span dir='rtl'>2. `docker push` بزنی</span> <br>
<span dir='rtl'>3. SSH به سرور بزنی</span> <br>
<span dir='rtl'>4. `docker compose pull` بزنی</span> <br>
<span dir='rtl'>5. `docker compose up -d` بزنی</span> <br>

</div>

<div align='right' dir='rtl'>

اگه روزی ۱۰ بار کد رو تغییر بدی، این می‌شه ۱۰ بار کار تکراری. **خسته‌کننده و مستعد خطاست.**

**راه‌حل: CI/CD.**

</div>

<div align='right' dir='rtl'>

### <span dir='rtl'>۷.۱. CI/CD چیه؟ (به زبان ساده)</span>

</div>

<div align='right' dir='rtl'>

تصور کن یه کارخونه‌ی کیک‌سازی داری.

</div>

**بدون CI/CD (روش قدیمی):**
<div align='right' dir='rtl'>

<span dir='rtl'>• کارگر باید دستی مواد رو مخلوط کنه</span> <br>
<span dir='rtl'>• دستی توی فر بذاره</span> <br>
<span dir='rtl'>• دستی بسته‌بندی کنه</span> <br>
<span dir='rtl'>• دستی به فروشگاه بفرسته</span> <br>
<span dir='rtl'>• **هر مرحله ممکنه اشتباه انسانی داشته باشه!**</span> <br>

</div>

**با CI/CD (روش مدرن):**
<div align='right' dir='rtl'>

<span dir='rtl'>• کارگر فقط مواد رو توی قیف می‌ریزه</span> <br>
<span dir='rtl'>• **خط تولید خودکار** بقیه کارها رو انجام می‌ده</span> <br>
<span dir='rtl'>• کیک‌ها همیشه یکسان، بدون خطا</span> <br>

</div>

<div align='center' dir='rtl'>

| اصطلاح | معنی ساده | مثال |
|--------|-----------|------|
| <span dir='ltr'>**CI**</span> (Continuous Integration) |<span dir='rtl'> هر بار کد رو تغییر دادی، خودکار **تست** کن </span>|<span dir='rtl'> مثل مخلوط‌کن خودکار </span>|
| <span dir='ltr'>**CD**</span> (Continuous Deployment) |<span dir='rtl'> تست‌ها پاس شدن، خودکار **دیپلوی** کن </span>|<span dir='rtl'> مثل نوار نقاله‌ی پخت و بسته‌بندی </span>|

</div>

<div align='right' dir='rtl'>

**ابزار ما:** **GitHub Actions** (که توی درس ۱۷ یاد گرفتی).

</div>

### ۷.۲. تنظیم Secrets در GitHub

<div align='right' dir='rtl'>

برای اینکه GitHub Actions بتونه به Docker Hub و سرور دسترسی داشته باشه، باید اطلاعات حساس رو توی **Secrets** ذخیره کنی.

</div>

<div align='right' dir='rtl'>

**مسیر:** ریپوی GitHub خودت ← <span dir='ltr'>**Settings**</span> ← <span dir='ltr'>**Secrets and variables**</span> ← <span dir='ltr'>**Actions**</span> ← <span dir='ltr'>**New repository secret**</span>

</div>

<div align='center' dir='rtl'>

|<span dir='rtl'> نام Secret </span>| مقدار |
|------------|-------|
| <span dir='ltr'>`DOCKERHUB_USERNAME`</span> |<span dir='rtl'> یوزرنیم Docker Hub </span>|
| <span dir='ltr'>`DOCKERHUB_TOKEN`</span> |<span dir='rtl'> توکن Docker Hub (از <span dir='ltr'>`hub.docker.com/settings/security`</span>) </span>|
| <span dir='ltr'>`VPS_HOST`</span> |<span dir='rtl'> IP سرورت </span>|
| <span dir='ltr'>`VPS_USER`</span> |<span dir='rtl'> `root` (یا کاربر دیگه) </span>|
| <span dir='ltr'>`VPS_SSH_KEY`</span> |<span dir='rtl'> محتوای کامل کلید خصوصی SSH </span>|

</div>

<div align='right' dir='rtl'>

**چرا Secrets؟** اگه این‌ها رو توی کد بنویسی، هر کسی می‌تونه ببینه و سوء استفاده کنه. Secrets رمزنگاری‌شده‌ست و توی لاگ‌ها هم به‌صورت `***` نشون داده می‌شه.

</div>

### ۷.۳. فایل Workflow

<div align='right' dir='rtl'>

فایل <span dir='ltr'>`.github/workflows/ci-portfolio.yml`</span> از قبل در پروژه هست. این فایل سه کار انجام می‌ده:

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>• **<span dir='ltr'>`test`</span>:** تست می‌کنه که کد جنگو خطا نداشته باشه (`python manage.py check`)</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`build`</span>:** به‌صورت موازی، ایمیج `backend` و `frontend` رو می‌سازه و به Docker Hub پوش می‌کنه</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`deploy`</span>:** (باید فعال کنی) — به سرور SSH می‌زنه و <span dir='ltr'>`docker compose pull && up -d`</span> رو اجرا می‌کنه</span> <br>

</div>

**بخش اصلی فایل:**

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

**مرور خط به خط:**

<div align='right' dir='rtl'>

<span dir='rtl'>• **<span dir='ltr'>`on: push: paths: 'projects/18-portfolio/**'`</span>:** فقط اگه فایل‌های پروژه‌ی ۱۸ تغییر کردن، workflow اجرا بشه (چون ریپو ۱۸ تا پروژه داره).</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`needs: test`</span>:** یعنی «تا test سبز نشه، build رو اجرا نکن». اینطوری اگه کد خطا داشته باشه، هیچ ایمیجی ساخته نمی‌شه.</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`strategy: matrix`</span>:** به جای اینکه دو تا Job جدا بنویسیم (یکی backend، یکی frontend)، یه Job می‌نویسیم که **موازی برای هر دو** اجرا می‌شه. زمان نصف!</span> <br>
<span dir='rtl'>• **<span dir='ltr'>`cache-from`</span> و <span dir='ltr'>`cache-to`</span>:** از کش GitHub Actions استفاده کن (بار اول ۳ دقیقه، بارهای بعد ۳۰ ثانیه).</span> <br>

</div>

### ۷.۴. فعال‌سازی مرحله‌ی Deploy (اختیاری، ولی توصیه می‌شه)

<div align='right' dir='rtl'>

اگه می‌خوای **کامل خودکار** بشه، باید یه Job دیگه به فایل اضافه کنی که با SSH به سرور وصل می‌شه. این بخش رو به فایل <span dir='ltr'>`ci-portfolio.yml`</span> اضافه کن (بعد از `build`):

</div>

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

<div align='right' dir='rtl'>

**این Job چیکار می‌کنه؟**

</div>

<div align='right' dir='rtl'>

<span dir='rtl'>1. با SSH به سرورت وصل می‌شه</span> <br>
<span dir='rtl'>2. می‌ره به پوشه‌ی پروژه</span> <br>
<span dir='rtl'>3. <span dir='ltr'>`docker compose pull`</span> می‌زنه (ایمیج‌های جدید از Docker Hub می‌کشه)</span> <br>
<span dir='rtl'>4. <span dir='ltr'>`docker compose up -d`</span> می‌زنه (کانتینرها رو با ایمیج جدید بالا می‌آره)</span> <br>

</div>

### ۷.۵. تست CI/CD

<div align='right' dir='rtl'>

حالا یه تغییر کوچیک توی کد بده (مثلاً یه کامنت توی `settings.py`). بعد:

</div>

```bash
git add .
git commit -m "test: trigger CI/CD"
git push origin main
```

<div align='right' dir='rtl'>

**برو به تب Actions در GitHub.** باید ببینی:

</div>

```text
✅ CI — Portfolio / Test backend
✅ CI — Portfolio / Build backend
✅ CI — Portfolio / Build frontend
✅ CI — Portfolio / Deploy to VPS  ← اگه deploy رو اضافه کرده باشی
```

<div align='right' dir='rtl'>

**وقتی همه سبز شدن، برو به سایتت (`https://your-domain.com`).** باید تغییر جدید رو ببینی. **بدون اینکه حتی یه بار به سرور SSH زده باشی!** این جادوی CI/CD هست. 🎉

</div>

---

## ۸. جمع‌بندی

<div align='right' dir='rtl'>

**آفرین!** 🎉 حالا می‌تونی هر پروژه‌ی داکرایز شده‌ای رو روی یه سرور واقعی، با دامنه و SSL، بالا بیاری. **هم دستی، هم خودکار.**

</div>

### چیزهایی که یاد گرفتیم

**۱. فایل‌های داکری این پروژه:**

<div align='center' dir='rtl'>

| فایل | نقش | نکته‌ی مهم |
|------|-----|------------|
| <span dir='ltr'>`Dockerfile`</span> (backend) |<span dir='rtl'> ساخت ایمیج جنگو </span>|<span dir='rtl'> بدون `USER appuser` (چون entrypoint مدیریت می‌کنه) </span>|
| <span dir='ltr'>`entrypoint.sh`</span> |<span dir='rtl'> آماده‌سازی و اجرا </span>|<span dir='rtl'> **ترتیب:** <span dir='ltr'>`chown`</span> ← <span dir='ltr'>`migrate`</span> ← <span dir='ltr'>`collectstatic`</span> ← <span dir='ltr'>`gunicorn`</span> </span>|
| <span dir='ltr'>`Dockerfile`</span> (frontend) | <span dir='ltr'>multi-stage build</span> |<span dir='rtl'> مرحله ۱ Node، مرحله ۲ Nginx </span>|
| <span dir='ltr'>`nginx.conf.template`</span> |<span dir='rtl'> تنظیم Nginx </span>|<span dir='rtl'> <span dir='ltr'>`${BACKEND_HOST}`</span> با <span dir='ltr'>`envsubst`</span> </span>|
| <span dir='ltr'>`compose.yaml`</span> |<span dir='rtl'> محیط dev </span>|<span dir='rtl'> <span dir='ltr'>`build:`</span>، ۴ سرویس </span>|
| <span dir='ltr'>`compose.prod.yaml`</span> |<span dir='rtl'> محیط prod </span>|<span dir='rtl'> <span dir='ltr'>`image:`</span>، ۳ سرویس (بدون migrate) </span>|

</div>

**۲. پنج قانون طلایی دیپلوی:**

<div align='right' dir='rtl'>

<span dir='rtl'>1. **رمزها توی <span dir='ltr'>`.env`</span>، نه توی کد.** و <span dir='ltr'>`.env`</span> توی <span dir='ltr'>`.gitignore`</span>.</span> <br>
<span dir='rtl'>2. **<span dir='ltr'>`compose.yaml`</span> برای dev، <span dir='ltr'>`compose.prod.yaml`</span> برای prod.** قاطی نکن!</span> <br>
<span dir='rtl'>3. **`migrate` قبل از هر چیز.** جدول‌ها باید اول ساخته بشن.</span> <br>
<span dir='rtl'>4. **سوپر یوزر دستی.** نه با متغیر محیطی (به‌خاطر امنیت).</span> <br>
<span dir='rtl'>5. **Nginx رو با `template` بساز.** نه با اسم سرویس ثابت.</span> <br>

</div>

**۳. کلمات کلیدی این درس:**

<div align='center' dir='rtl'>

| کلمه | معنی ساده |
|------|-----------|
| <span dir='ltr'>**VPS**</span> |<span dir='rtl'> کامپیوتر اجاره‌ای توی اینترنت </span>|
| <span dir='ltr'>**SSH**</span> |<span dir='rtl'> راه اتصال به سرور از راه دور </span>|
| <span dir='ltr'>**Domain**</span> |<span dir='rtl'> آدرس سایت (مثل `myportfolio.com`) </span>|
| <span dir='ltr'>**DNS**</span> |<span dir='rtl'> دفترچه‌ای که می‌گه دامنه‌ها کجا هستن </span>|
| <span dir='ltr'>**SSL / HTTPS**</span> |<span dir='rtl'> قفل سبز مرورگر </span>|
| <span dir='ltr'>**Let's Encrypt**</span> |<span dir='rtl'> سازمانی که SSL رایگان می‌ده </span>|
| <span dir='ltr'>**CI/CD**</span> |<span dir='rtl'> خط تولید خودکار برای تست و دیپلوی </span>|

</div>

**۴. تفاوت دیپلوی دستی و خودکار:**

<div align='center' dir='rtl'>

| | دستی | خودکار |
|---|------|--------|
|<span dir='rtl'> **ابزار** </span>|<span dir='ltr'> SSH + Docker Compose </span>|<span dir='ltr'> GitHub Actions + Docker Hub </span>|
|<span dir='rtl'> **سرعت** </span>|<span dir='rtl'> کند </span>|<span dir='rtl'> سریع </span>|
|<span dir='rtl'> **خطا** </span>|<span dir='rtl'> ممکنه </span>|<span dir='rtl'> کمتر </span>|
|<span dir='rtl'> **تکرار** </span>|<span dir='rtl'> خسته‌کننده </span>|<span dir='rtl'> خودکار </span>|
|<span dir='rtl'> **مهارت** </span>|<span dir='rtl'> یادگیری پایه </span>|<span dir='rtl'> حرفه‌ای </span>|

</div>

<div align='right' dir='rtl'>

**قانون طلایی این درس:**

</div>

<div align='right' dir='rtl'>

**«برای یادگیری، دستی. برای کار واقعی، خودکار.»**

</div>

<div align='right' dir='rtl'>

هر دوی این مهارت‌ها برای بازار کار ضروری‌ان. **اول دستی رو یاد بگیر، بعد خودکار.**

</div>

### آنچه در ادامه می‌آید

**درس ۱۹ — <span dir='ltr'>Vault</span> (<span dir='ltr'>Security</span>: <span dir='ltr'>Trivy</span>، <span dir='ltr'>Secrets</span>، <span dir='ltr'>Hardening</span>)**

<div align='right' dir='rtl'>

<span dir='rtl'>• اسکن امنیتی ایمیج‌ها با Trivy</span> <br>
<span dir='rtl'>• مدیریت رمزها با Docker Secrets</span> <br>
<span dir='rtl'>• سخت‌سازی (Hardening) کانتینرها</span> <br>
<span dir='rtl'>• آماده‌سازی برای محیط‌های واقعی و حساس</span> <br>

</div>

و بعد از اون:

<div align='right' dir='rtl'>

<span dir='rtl'>• **درس ۲۰:** <span dir='ltr'>Log Analyzer</span> (Debugging عمیق)</span> <br>
<span dir='rtl'>• **درس ۲۱:** <span dir='ltr'>Cheat Sheet</span> + <span dir='ltr'>Docker Templates</span></span> <br>
<span dir='rtl'>• **درس ۲۲:** <span dir='ltr'>Wrap-up</span> + نقشه‌ی راه</span> <br>

</div>
