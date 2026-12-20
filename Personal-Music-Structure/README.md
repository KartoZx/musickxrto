# Personal Music — Project Structure

โครงสร้างเริ่มต้นของเว็บแอปเพลงส่วนตัวแบบ Mobile-first

## เริ่มต้น
1. ตั้งค่า `GOOGLE_CLIENT_ID` ใน `js/config.js`
2. เปิดเว็บผ่าน local server (อย่าเปิด index.html ด้วย file://)
3. ในโฟลเดอร์โปรเจกต์รัน `python -m http.server 8000`
4. เปิด `http://localhost:8000`

## หมายเหตุ
นี่คือโครงสร้างแยกโมดูล (starter scaffold) เพื่อพัฒนาต่อ ไม่ใช่รุ่นเชื่อม Google Drive ที่สมบูรณ์
ไฟล์ `js/modules/drive/google-drive.js` ยังต้องเติม OAuth และ Drive API logic ก่อนใช้งานจริง
อย่าใส่ Client Secret หรือ Access Token ลงในไฟล์ที่เผยแพร่สาธารณะ
