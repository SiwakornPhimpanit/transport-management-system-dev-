# Transport Management System

โครงโปรเจกต์ PHP แบบ MVC พร้อมหน้าตัวอย่างภาษาไทยและตัวอย่างฐานข้อมูล SQLite

เปิด PowerShell ในโฟลเดอร์ที่มี composer.json แล้วใช้ PHP 8.2 ขึ้นไป

```powershell
php -S 127.0.0.1:8000 -t public
```

คำสั่งติดตั้งและรันด้วย Node.js (สร้างไฟล์ใน `dist/` และรันเซิร์ฟเวอร์ตัวอย่าง)

```powershell
npm install
npm run build
npm run dev
```

หากมี PHP 8.2 ขึ้นไปใน `PATH` คำสั่ง `npm run dev` จะเรียก `php -S 127.0.0.1:8000 -t public` ให้อัตโนมัติ และหากยังไม่ได้ติดตั้ง PHP จะเปิดเซิร์ฟเวอร์พรีวิวด้วย Node.js แทน

เปิด http://127.0.0.1:8000 ในเบราว์เซอร์ กด Ctrl+C เพื่อหยุด

[ติดตั้ง](docs/installation.md) · [ฐานข้อมูล](docs/database.md) · [การใช้งาน](docs/usage.md)
