# MDAC Document App (PWA สำหรับ Android / iOS)

เว็บแอปนี้เป็น PWA ใช้งานผ่าน Browser และติดตั้งลงหน้าจอโทรศัพท์ได้

## ใช้งานบนคอมพิวเตอร์
```bash
npm install
npm run dev
```

เปิดลิงก์ที่ Vite แสดง เช่น `http://localhost:5173`

## ใช้งานบนมือถือ Android / iOS
ต้อง deploy ขึ้น HTTPS ก่อน เช่น Vercel, Netlify, Firebase Hosting หรือเซิร์ฟเวอร์ของตัวเอง

### Android
1. เปิด URL ด้วย Chrome
2. กดเมนู ⋮
3. เลือก Add to Home screen / Install app

### iOS
1. เปิด URL ด้วย Safari
2. กด Share
3. เลือก Add to Home Screen

## Build สำหรับอัปโหลด
```bash
npm run build
```
ไฟล์สำหรับ deploy จะอยู่ในโฟลเดอร์ `dist/`
