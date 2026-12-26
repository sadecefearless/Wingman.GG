import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function loadEnvSecret() {
  if (process.env.LICENSE_SECRET?.trim()) return process.env.LICENSE_SECRET.trim();
  const envPath = path.join(rootDir, '.env.local');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*LICENSE_SECRET\s*=\s*(.+?)\s*$/);
      if (m && m[1]) return m[1].replace(/^["']|["']$/g, '').trim();
    }
  }
  return '';
}

function parseArgs(argv) {
  const opts = { count: 100, secret: '', allowFallback: false };
  for (const arg of argv) {
    if (arg.startsWith('--count=')) opts.count = Math.max(1, Math.min(2000, parseInt(arg.slice(8), 10) || 100));
    else if (arg.startsWith('--secret=')) opts.secret = arg.slice(9).trim();
    else if (arg === '--allow-default') opts.allowFallback = true;
  }
  return opts;
}

function generateBatch(secret, tierChar, count) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const randChars = (len) =>
    Array.from(crypto.randomBytes(len), (b) => alphabet[b % alphabet.length]).join('');

  const seen = new Set();
  const keys = [];
  while (keys.length < count) {
    const p1 = `${tierChar}${randChars(3)}`;
    const p2 = randChars(4);
    const sig4 = crypto
      .createHmac('sha256', secret)
      .update(`WGM-${p1}-${p2}`)
      .digest('hex')
      .slice(0, 4)
      .toUpperCase();
    const full = `WGM-${p1}-${p2}-${sig4}`;
    if (!seen.has(full)) {
      seen.add(full);
      keys.push(full);
    }
  }
  return keys;
}

const opts = parseArgs(process.argv.slice(2));
const resolvedSecret = opts.secret || loadEnvSecret();

if (!resolvedSecret && !opts.allowFallback) {
  console.error(
    'HATA: LICENSE_SECRET bulunamadı!\n' +
      'Vercel Dashboard -> Environment Variables içindeki LICENSE_SECRET değerini .env.local dosyasına ekle\n' +
      'veya komutla ver: node scripts/generate-vip-keys.mjs --secret=SENIN_SECRET --count=100'
  );
  process.exit(1);
}

const secret = resolvedSecret || 'BOZKURT_GG_MASTER_HMAC_2026';
const outDir = path.join(rootDir, 'vip-stok-kodlari');
fs.mkdirSync(outDir, { recursive: true });

const plans = [
  { file: 'aylik-30gun.txt', tierChar: 'M', label: 'Aylik VIP (30 Gun)' },
  { file: 'duo-2arkadas-30gun.txt', tierChar: 'D', label: 'Duo / 2 Arkadas VIP (30 Gun)' },
  { file: '3aylik-90gun.txt', tierChar: 'Q', label: '3 Aylik Sezonluk VIP (90 Gun)' },
  { file: '6aylik-180gun.txt', tierChar: 'S', label: '6 Aylik VIP (180 Gun)' },
  { file: 'yillik-365gun.txt', tierChar: 'Y', label: 'Yillik Pro (365 Gun)' },
  { file: 'sinirsiz-vip.txt', tierChar: 'V', label: 'VIP Sinirsiz (Omur Boyu)' }
];

for (const plan of plans) {
  const keys = generateBatch(secret, plan.tierChar, opts.count);
  const filePath = path.join(outDir, plan.file);
  fs.writeFileSync(filePath, keys.join('\n') + '\n', 'utf8');
  console.log(`✓ ${plan.label}: ${keys.length} kod -> ${path.relative(rootDir, filePath)}`);
}
