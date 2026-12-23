// Chép các file của trang web vào thư mục www để Capacitor đóng gói thành app,
// rồi gắn capacitor.js (lõi Capacitor) vào www/index.html. Bản web gốc không bị đổi.
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
const files = ['index.html', 'manifest.webmanifest', 'sw.js', 'icons', 'game'];
rmSync('www', { recursive: true, force: true });
mkdirSync('www');
for (const f of files) cpSync(f, `www/${f}`, { recursive: true });
cpSync('node_modules/@capacitor/core/dist/capacitor.js', 'www/capacitor.js');
const html = readFileSync('www/index.html', 'utf8');
if (!html.includes('<meta charset="utf-8">')) throw new Error('Không tìm thấy <meta charset> trong index.html');
// Chính sách bảo mật nội dung (CSP): chỉ cho chạy mã của chính app, chỉ tải font từ Google Fonts,
// ảnh chỉ từ app, data: và blob: (ảnh người dùng chọn), không cho nhúng plugin, không gửi form đi đâu.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob:",
  "connect-src 'self' https://thiep.congnghedt.com https://fonts.googleapis.com https://fonts.gstatic.com",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');
writeFileSync('www/index.html', html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${CSP}">\n<script src="capacitor.js"></script>`));
console.log('Đã chép web vào www/ và gắn capacitor.js');
