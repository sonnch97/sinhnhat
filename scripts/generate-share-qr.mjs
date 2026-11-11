import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const config = JSON.parse(await readFile(new URL('../dist/share.json', import.meta.url), 'utf8'));
const url = new URL(config.url);
if (url.protocol !== 'https:' || !url.hostname || url.hash) throw new Error('A public HTTPS URL is required.');
await QRCode.toFile(fileURLToPath(new URL('../dist/assets/share-qr.png', import.meta.url)), url.href, {
  errorCorrectionLevel: 'H',
  margin: 4,
  width: 1024,
  color: { dark: '#1f1f1f', light: '#ffffff' }
});
console.log(`Created QR for ${url.href}`);
