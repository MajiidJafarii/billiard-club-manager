# 🎱 مدیریت باشگاه بیلیارد

یک سیستم ساده و کامل برای مدیریت باشگاه بیلیارد با Django و React.

## امکانات

- مدیریت میزهای بیلیارد
- ثبت شروع و پایان بازی
- محاسبه هزینه بر اساس زمان واقعی بازی
- تخفیف برای بازی تک‌نفره
- افزایش قیمت برای بازی‌های گروهی
- ثبت تاریخچه بازی‌ها
- گزارش درآمد روزانه، ماهانه و سالانه
- گزارش درآمد بین دو تاریخ دلخواه
- نمایش تاریخ شمسی
- نقش‌های مدیر و کارمند
- احراز هویت با JWT
- رابط کاربری ریسپانسیو
- مستندات API با Swagger
- تولید API Client با Orval

## تکنولوژی‌ها

**Backend:** Django, Django REST Framework, PostgreSQL, JWT, Docker

**Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Query, Axios, Orval

## اجرا

    cp .env.example .env
    docker compose up -d --build
    docker compose exec web python manage.py migrate

سپس:

- Frontend: http://localhost:5173
- Swagger: http://localhost:8000/api/docs/
- Django Admin: http://localhost:8000/admin/

## تست

    docker compose exec web python manage.py test
    docker compose exec frontend npm run build

## نسخه

`v1.0.0`

## سازنده

**Majid Jafari**

GitHub: [@MajiidJafarii](https://github.com/MajiidJafarii)
