import fs from 'node:fs';
import path from 'node:path';
import convert from 'heic-convert';

const memoriesDir = path.resolve('src/assets/memories');
const heicFiles = fs.readdirSync(memoriesDir).filter(name => /\.heic$/i.test(name));

let converted = 0;
let failed = 0;

for (const filename of heicFiles) {
  const inputPath = path.join(memoriesDir, filename);
  const outputName = filename.replace(/\.heic$/i, '.jpg');
  const outputPath = path.join(memoriesDir, outputName);

  try {
    if (fs.existsSync(outputPath)) {
      converted++;
      continue;
    }

    const input = fs.readFileSync(inputPath);
    const jpeg = await convert({ buffer: input, format: 'JPEG', quality: 0.9 });
    fs.writeFileSync(outputPath, jpeg);
    converted++;
  } catch (error) {
    failed++;
    console.error(`Failed: ${filename}`);
  }
}

const photos = fs.readdirSync(memoriesDir)
  .filter(name => /^.+\.(jpg|jpeg|png|webp)$/i.test(name))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

fs.writeFileSync(path.join(memoriesDir, 'photos.json'), `${JSON.stringify(photos, null, 2)}\n`);
console.log(`Converted ${converted} HEIC file(s); ${failed} failed; wrote ${photos.length} JPG/photo entries.`);
