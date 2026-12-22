// Đưa bản web mới lên GitHub Pages (nhánh gh-pages).
// App Android/iOS tải trang từ địa chỉ này nên sẽ có bản mới ở lần mở kế tiếp.
// Chạy: npm run deploy
import { execSync } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';

const sh = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });
const remote = execSync('git remote get-url origin').toString().trim();

sh('node scripts/copy-web.mjs');              // dựng www/ (có CSP + capacitor.js)
writeFileSync('www/.nojekyll', '');           // để GitHub phục vụ file nguyên trạng
rmSync('www/.git', { recursive: true, force: true });
const stamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
sh('git init -q -b gh-pages', 'www');
sh('git add -A', 'www');
sh(`git -c user.name=deploy -c user.email=deploy@localhost commit -q -m "Cập nhật web ${stamp}"`, 'www');
sh(`git push -q -f "${remote}" gh-pages`, 'www');
rmSync('www/.git', { recursive: true, force: true });
console.log('Đã đưa bản mới lên GitHub Pages. Trang cập nhật sau khoảng 1–2 phút.');
