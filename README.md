# DocNet Persian | داک‌نت فارسی

نسخهٔ فارسی و راست‌چین سامانهٔ نوبت‌دهی پزشکی DocNet، با بک‌اند ASP.NET Core 9 و فرانت‌اند Angular 19.

## امکانات

- پنل بیمار، پزشک و مدیر
- جست‌وجوی پزشک و فیلتر بر اساس تخصص، منطقه و هزینه
- تعریف بازه‌های ویزیت، رزرو و لغو نوبت
- بارگذاری مدارک و نسخهٔ پزشکی و ثبت نظر
- اعلان‌های لحظه‌ای با SignalR و یادآوری با Hangfire
- گزارش‌های مدیریتی و نمودارها
- رابط فارسی، چیدمان راست‌چین و نمایش مناسب موبایل

## پیش‌نیازها

- .NET 9 SDK
- Node.js و npm سازگار با Angular 19
- SQL Server
- Redis

## دریافت پروژه

```bash
git clone https://github.com/Payamkarimiorg/DocNet-Persian.git
cd DocNet-Persian
```

## راه‌اندازی بک‌اند

فایل `appsettings.example.json` را در مسیر زیر با نام `appsettings.json` کپی کنید:

`BackEnd/DoctorAppointmentsSystem/DoctorAppointmentsSystem.Web/`

اتصال SQL Server، تنظیمات Redis و یک کلید تصادفی اختصاصی برای `JwtOptions:SecretKey` را تنظیم کنید. کلید امضای JWT باید حداقل ۳۲ بایت باشد. تنظیمات واقعی و کلیدها را وارد Git نکنید.

```bash
dotnet restore BackEnd/DoctorAppointmentsSystem/DoctorAppointmentsSystem.sln
dotnet run --project BackEnd/DoctorAppointmentsSystem/DoctorAppointmentsSystem.Web --urls http://localhost:5081
```

در محیط Development، مستندات API در `http://localhost:5081/swagger` در دسترس است. پروژه در شروع اجرا، مایگریشن‌ها و داده‌های اولیه را اعمال می‌کند؛ برای آزمایش از دیتابیس مستقل استفاده کنید.

ارسال ایمیل، پرداخت Stripe و ورود اجتماعی به تنظیمات حساب‌های خودتان نیاز دارند.

## راه‌اندازی فرانت‌اند

```bash
cd FrontEnd/DoctorAppointmentSystem
npm ci
npm start
```

برنامه در `http://localhost:4200` باز می‌شود. نشانی API در فایل‌های `src/app/core/environments/` تنظیم می‌شود و پیش‌فرض آن `http://localhost:5081` است.

برای ساخت خروجی انتشار:

```bash
npm run build
```

## نکات نسخه

- تقویم نوبت‌دهی همچنان میلادی است و نام‌ها و برچسب‌های آن فارسی نمایش داده می‌شوند.
- بخش‌هایی از مدیریت بیماران و تحلیل پیشرفته در پروژهٔ اصلی هنوز تکمیل نشده‌اند.
- داده‌های نمونهٔ پزشکان و تنظیمات پیش‌فرض برای آزمایش هستند. پیش از استفادهٔ واقعی، حساب مدیر اولیه و تنظیمات سرویس‌ها را تغییر دهید.

## پروژهٔ اصلی و مجوز

این نسخه بر پایهٔ [Doctor_Appointments_System](https://github.com/MohamedKhaled999/Doctor_Appointments_System) ساخته شده است.
حق نشر پروژهٔ اصلی متعلق به Mohamed Khaled و تیم DocNet است. مجوز MIT و متن اصلی حق نشر در فایل [LICENSE](LICENSE) حفظ شده است.
