# SQLite
เปิดฐานข้อมูลใหม่ด้วย `sqlite3 storage/transport.sqlite` จากโฟลเดอร์หลัก จากนั้นพิมพ์ทีละบรรทัด

```
.read database/schema.sql
.read database/seed.sql
SELECT * FROM vehicles;
.quit
```

users เชื่อมกับ bookings และ drivers ส่วน schedules จับคู่คำขอกับรถและคนขับ
maintenance เก็บประวัติซ่อมรถ เปิด PRAGMA foreign_keys = ON ทุกครั้งที่เชื่อมต่อ
หน้าตัวอย่างยังไม่อ่านฐานข้อมูล
