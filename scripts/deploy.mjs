// Đưa bản web mới lên cả hai nơi:
//   1. GitHub Pages (nhánh gh-pages): app Android/iOS tải trang từ đây.
//   2. Server riêng: https://thiep.congnghedt.com
// Chạy: npm run deploy               (cả hai nơi)
//       npm run deploy -- github     (chỉ GitHub Pages)
//       npm run deploy -- server     (chỉ server riêng)
// Địa chỉ SSH của server nằm trong deploy.local.json (không đưa lên git):
//   { "ssh": "user@dia-chi-server", "dir": "/var/www/thiep", "url": "https://thiep.congnghedt.com/" }
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';

const sh = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });

function deployGithub() {
  const remote = execSync('git remote get-url origin').toString().trim();
  writeFileSync('www/.nojekyll', '');           // để GitHub phục vụ file nguyên trạng
  rmSync('www/.git', { recursive: true, force: true });
  const stamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
  try {
    sh('git init -q -b gh-pages', 'www');
    sh('git add -A', 'www');
    sh(`git -c user.name=deploy -c user.email=deploy@localhost commit -q -m "Cập nhật web ${stamp}"`, 'www');
    sh(`git push -q -f "${remote}" gh-pages`, 'www');
  } finally {
    rmSync('www/.git', { recursive: true, force: true });
  }
  return 'trang cập nhật sau khoảng 1–2 phút';
}

async function deployServer() {
  if (!existsSync('deploy.local.json')) throw new Error('Thiếu deploy.local.json (xem mẫu ở đầu scripts/deploy.mjs)');
  const { ssh, dir, url } = JSON.parse(readFileSync('deploy.local.json', 'utf8'));
  if (!/^[\w.-]+@[\w.-]+$/.test(ssh || '')) throw new Error('deploy.local.json: "ssh" không hợp lệ');
  if (!/^\/var\/www\/[\w-]+$/.test(dir || '')) throw new Error('deploy.local.json: "dir" phải có dạng /var/www/ten-thu-muc');

  const tar = spawnSync('tar', ['-czf', '-', '--exclude=.nojekyll', '--exclude=.git', '-C', 'www', '.'], { maxBuffer: 1 << 28 });
  if (tar.status !== 0) throw new Error('Nén www/ lỗi: ' + (tar.stderr || tar.error));

  // Giải nén ra thư mục tạm, đủ file rồi mới đổi chỗ, để trang không bao giờ ở trạng thái dở dang.
  // Bản trước được giữ ở <dir>.old để quay lại khi cần.
  const script = [
    'set -e', `D=${dir}`, 'rm -rf "$D.new"', 'mkdir "$D.new"',
    'tar -xzf - -C "$D.new" --no-same-owner',
    'test -s "$D.new/index.html"', 'test -s "$D.new/sw.js"',
    'find "$D.new" -type d -exec chmod 755 {} +', 'find "$D.new" -type f -exec chmod 644 {} +',
    'rm -rf "$D.old"', 'if [ -d "$D" ]; then mv "$D" "$D.old"; fi', 'mv "$D.new" "$D"',
  ].join('\n');
  const up = spawnSync('ssh', ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', ssh, script],
    { input: tar.stdout, stdio: ['pipe', 'inherit', 'inherit'] });
  if (up.status !== 0) throw new Error('Chép lên server lỗi (mã ' + (up.status ?? up.error) + ')');

  const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(20000) });
  if (!res.ok || await res.text() !== readFileSync('www/index.html', 'utf8')) throw new Error(`Đã chép xong nhưng ${url} chưa trả về bản mới (HTTP ${res.status})`);
  return `${url} đã chạy bản mới`;
}

const targets = { github: ['GitHub Pages', deployGithub], server: ['Server riêng', deployServer] };
const only = process.argv[2];
if (only && !Object.hasOwn(targets, only)) {
  console.error(`Không có nơi "${only}". Dùng: github hoặc server, bỏ trống là cả hai.`);
  process.exit(1);
}

sh('node scripts/copy-web.mjs');              // dựng www/ (có CSP + capacitor.js)
// Một nơi lỗi thì nơi kia vẫn chạy; cuối cùng báo rõ từng nơi.
for (const key of only ? [only] : Object.keys(targets)) {
  const [name, run] = targets[key];
  try {
    console.log(`✔ ${name}: ${await run()}`);
  } catch (e) {
    console.error(`✘ ${name}: ${e.message}`);
    process.exitCode = 1;
  }
}
