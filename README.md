# Xưởng thiệp chúc mừng

Ứng dụng tạo thiệp Giáng sinh, Năm mới, Tết, Sinh nhật, Valentine, 8/3, Trung thu, 20/10, 20/11 (mỗi dịp 20 mẫu): chọn mẫu, viết lời chúc, thêm ảnh và tải thiệp về dạng PNG.

Toàn bộ ứng dụng nằm trong `index.html`. Có bốn cách dùng:

## 1. Website

Mở `index.html` bằng trình duyệt là dùng được. Muốn có đường link để gửi người khác, tải các file `index.html`, `manifest.webmanifest`, `sw.js`, `_headers` và thư mục `icons/` lên một dịch vụ lưu trữ web tĩnh (GitHub Pages, Netlify, Vercel…).

## 2. PWA (cài lên điện thoại từ website)

Khi trang chạy trên `https://`:

- **Android (Chrome):** bấm nút **Cài ứng dụng** trên trang, hoặc menu ⋮ → *Cài đặt ứng dụng*.
- **iPhone (Safari):** bấm nút Chia sẻ → *Thêm vào MH chính*.

Sau lần mở đầu tiên có mạng, app chạy được cả khi không có mạng.
Khi sửa `index.html`, tăng `VERSION` trong `sw.js` (ví dụ `thiep-v2`) để máy người dùng nhận bản mới.

## 3. App Android (APK) bằng Capacitor

Mã nguồn web được chép vào `www/`, rồi Capacitor đóng gói thành app trong thư mục `android/`. Trong app, nút **Lưu / gửi thiệp** mở bảng chia sẻ của Android, từ đó lưu vào máy hoặc gửi qua Zalo, Messenger…

**Cách A: build trên GitHub (không cần cài gì)**
1. Đưa thư mục này lên một repo GitHub (nhánh `main`).
2. Vào tab **Actions** → **Build APK Android** → **Run workflow**.
3. Chờ khoảng 5–10 phút, tải `xuong-thiep-apk` ở mục **Artifacts**, giải nén ra `app-debug.apk` và cài lên điện thoại.

**Cách B: build trên máy**
1. Cài [Android Studio](https://developer.android.com/studio) (đã kèm Java 21 và Android SDK) và Node.js 24 trở lên.
2. Chạy `npm install` rồi `npm run sync`.
3. Chạy `npm run open:android` để mở bằng Android Studio, rồi chọn *Build → Build App Bundle(s) / APK(s) → Build APK(s)*.
   Hoặc dùng dòng lệnh: `npm run apk`. File nằm ở `android/app/build/outputs/apk/debug/app-debug.apk`.

Mỗi lần sửa `index.html`, chạy lại `npm run sync` trước khi build.

File APK debug dùng để cài thử và chia sẻ trực tiếp. Muốn đưa lên Google Play cần build bản *release* có ký số (Android Studio → *Generate Signed Bundle / APK*).

## 4. App iOS (iPhone, iPad) bằng Capacitor

Dự án iOS nằm trong thư mục `ios/`, dùng chung mã web với bản Android. Trong app, nút **Lưu / gửi thiệp** mở bảng chia sẻ của iOS, từ đó chọn *Lưu hình ảnh* hoặc gửi qua Zalo, Messenger…

Apple chỉ cho build app iOS trên máy Mac có Xcode. Nếu không có Mac, dùng GitHub:

**Cách A: build trên GitHub (không cần Mac)**
1. Đưa thư mục này lên một repo GitHub.
2. Vào tab **Actions** → **Build app iOS** → **Run workflow**. Chờ khoảng 10–15 phút.
3. Tải ở mục **Artifacts**:
   - `xuong-thiep-ipa`: file `.ipa` chưa ký. Dùng [Sideloadly](https://sideloadly.io) hoặc AltStore trên máy Windows, đăng nhập Apple ID miễn phí để ký và cài lên iPhone. Với Apple ID miễn phí, app chạy được 7 ngày, sau đó cài lại.
   - `xuong-thiep-simulator`: bản chạy trên iOS Simulator của máy Mac.

**Cách B: build trên máy Mac**
1. Cài Xcode (bản mới nhất trên App Store) và Node.js 24 trở lên.
2. Chạy `npm install` rồi `npm run sync:ios`.
3. Chạy `npm run open:ios` để mở bằng Xcode.
4. Ở tab *Signing & Capabilities*, chọn Team là Apple ID của bạn, cắm iPhone vào rồi bấm ▶ để cài.

Muốn đưa lên App Store cần tài khoản Apple Developer (99 USD/năm), rồi trong Xcode chọn *Product → Archive → Distribute App*.

Lưu ý: trên Windows, lệnh `npx cap sync ios` báo lỗi tạo symlink. Đó là bình thường, máy Mac và GitHub sẽ tự tạo lại.

## Ngôn ngữ

Ứng dụng có 6 ngôn ngữ: Tiếng Việt, English, 中文, 日本語, 한국어, Français. Lần đầu mở, app tự chọn theo ngôn ngữ của máy (không có thì dùng tiếng Việt). Người dùng đổi ở ô **Ngôn ngữ** góc trên bên phải.

Khi đổi ngôn ngữ, giao diện, tên dịp, tiêu đề, lời chúc mẫu và câu mở đầu (“Thân gửi…”, “Dear…”) đổi theo. Chữ người dùng đã tự sửa thì giữ nguyên. Bản dịch nằm trong `index.html`, ở đoạn `const L10N=`.

## Bảo mật ảnh tải lên

- Ảnh chỉ được xử lý ngay trên máy người dùng, không gửi lên máy chủ nào và không lưu vào bộ nhớ trình duyệt.
- Chỉ nhận JPG, PNG, WebP, GIF. App kiểm tra chữ ký byte đầu file, không tin đuôi file: file SVG hay file khác đổi đuôi thành `.jpg` đều bị từ chối.
- Giới hạn 20 MB và 60 triệu điểm ảnh. Kích thước được đọc từ phần đầu file trước khi giải mã, nên ảnh “bom” kích thước khổng lồ bị chặn trước khi làm treo máy.
- Ảnh được vẽ lại lên canvas (tối đa 1600 px), nên toàn bộ metadata như EXIF, toạ độ GPS, tên máy ảnh bị xoá, dữ liệu lạ nhúng trong file cũng không đi theo.
- Bản app Android/iOS có chính sách bảo mật nội dung (CSP): chỉ chạy mã của app, chỉ tải font từ Google Fonts, không nhúng plugin. Khi đưa bản web lên Netlify hoặc Cloudflare Pages, file `_headers` bật CSP cùng các header bảo mật khác.

## Ghi chú

- Nút **Viết bằng AI** chỉ hoạt động khi mở trang trên Claude, ở website riêng và trong app nút này tự ẩn.
- Font chữ tải từ Google Fonts, nên lần mở đầu tiên cần có mạng.

## Cập nhật app không cần cài lại

Web chạy tại https://thanhnam9010.github.io/xuong-thiep/ (GitHub Pages, nhánh `gh-pages`).
App Android/iOS mở trang này (`server.url` trong `capacitor.config.json`); khi không có mạng,
app dùng bản web đóng gói sẵn bên trong (`errorPath`).

Sửa `index.html` rồi chạy:

```
npm run deploy
```

Lệnh này cập nhật cả GitHub Pages lẫn server riêng https://thiep.congnghedt.com. Muốn cập nhật một nơi:
`npm run deploy -- github` hoặc `npm run deploy -- server`. Địa chỉ SSH của server nằm trong
`deploy.local.json` (không đưa lên git, xem mẫu ở đầu `scripts/deploy.mjs`).

Sau 1–2 phút, mọi app sẽ có bản mới ở lần mở kế tiếp. Chỉ cần build lại APK/IPA khi đổi phần
native (tên app, icon, quyền truy cập, thêm plugin) hoặc muốn cập nhật bản dự phòng offline.

## Đếm lượt truy cập và lượt tải

Cuối trang hiện tổng lượt truy cập và lượt tải thiệp. Backend nằm trong `server/` (Node.js + PostgreSQL),
chạy tại https://thiep.congnghedt.com/api/, phục vụ cả bản GitHub Pages và app.

- Mở lại trang trong vòng 30 phút vẫn tính là một lượt truy cập.
- Lượt tải tăng khi bấm **Tải thiệp** (trong app là **Lưu / gửi thiệp**).
- Bảng `luot` chỉ lưu số lượt theo ngày, không lưu IP, tên hay nội dung thiệp.
- Mất mạng hoặc backend lỗi thì phần số đếm tự ẩn, web vẫn dùng bình thường.

Trên server: mã ở `/opt/thiep-api`, dịch vụ `thiep-api` (systemd), database `thiep`.
`npm run deploy` chỉ cập nhật web. Khi sửa `server/` phải chép lên `/opt/thiep-api`, chạy
`npm ci --omit=dev` rồi `systemctl restart thiep-api`. Chạy thử: `cd server && npm install && npm test`.
