// Checks the built site in dist/: required files, 2-page PDF, no phone numbers, valid cv.json dates.
// Needs poppler (pdfinfo, pdftotext).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(import.meta.dirname, '../dist');
const pdf = 'Oleksiy_Stetsyuk_CV.pdf';
const errors = [];

const required = [
  'index.html', 'ua/index.html', '404.html', pdf, 'llms.txt', 'cv.json', 'robots.txt', 'sitemap.xml', 'og-card.png',
];
for (const file of required) {
  const full = path.join(dist, file);
  if (!fs.existsSync(full) || fs.statSync(full).size === 0) errors.push(`missing or empty: ${file}`);
}
if (errors.length > 0) fail();

const PHONE = [
  /(?:\+|\b00)\s?380(?:[\s().-]*\d){9}/, // +380 67 123 45 67
  /(?<![\w.])380\d{9}(?!\d)/, // 380671234567
  /(?<![\w.])\(?0\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}(?![\w.])/, // (067) 123-45-67
  /href="tel:/i,
];
const checkPhone = (name, text) => {
  // Report only the file name: CI logs of a public repo are public too.
  if (PHONE.some((re) => re.test(text))) errors.push(`possible phone number in ${name}`);
};

for (const file of fs.readdirSync(dist, { recursive: true })) {
  if (/\.(html|txt|json|xml|svg|js|css)$/.test(file)) checkPhone(file, fs.readFileSync(path.join(dist, file), 'utf8'));
}
const pdfPath = path.join(dist, pdf);
checkPhone(pdf, execFileSync('pdftotext', ['-layout', pdfPath, '-'], { encoding: 'utf8' }));

const pages = /^Pages:\s+(\d+)/m.exec(execFileSync('pdfinfo', [pdfPath], { encoding: 'utf8' }))?.[1];
if (pages !== '2') errors.push(`PDF must have exactly 2 pages, got ${pages}`);

const iso = /^\d{4}(-\d{2}(-\d{2})?)?$/;
const cv = JSON.parse(fs.readFileSync(path.join(dist, 'cv.json'), 'utf8'));
for (const entry of [...cv.work, ...cv.education]) {
  for (const key of ['startDate', 'endDate']) {
    if (entry[key] !== undefined && !iso.test(entry[key])) errors.push(`cv.json: invalid ${key} "${entry[key]}"`);
  }
}

if (errors.length > 0) fail();
console.log(`dist OK: ${required.length} required files, ${pages}-page PDF, no phone numbers, valid cv.json dates`);

function fail() {
  console.error('dist verification failed:\n- ' + errors.join('\n- '));
  process.exit(1);
}
