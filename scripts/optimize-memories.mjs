import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const dir = path.resolve('src/assets/memories');
const files = fs.readdirSync(dir).filter(name => /\.(jpg|jpeg)$/i.test(name));
let saved = 0;

for (const filename of files) {
  const filePath = path.join(dir, filename);
  const tempPath = path.join(dir, `.${filename}.optimizing.tmp`);
  const before = fs.statSync(filePath).size;

  try {
    const data = await sharp(filePath)
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true, chromaSubsampling: '4:2:0' })
      .toBuffer();

    fs.writeFileSync(tempPath, data);
    fs.renameSync(tempPath, filePath);
    saved += before - fs.statSync(filePath).size;
  } catch (error) {
    if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    console.error(`Skipped ${filename}: ${error.message}`);
  }
}

for (const filename of fs.readdirSync(dir)) {
  if (/\.heic$/i.test(filename)) fs.unlinkSync(path.join(dir, filename));
}

const manifest = fs.readdirSync(dir)
  .filter(name => /\.(jpg|jpeg)$/i.test(name))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
fs.writeFileSync(path.join(dir, 'photos.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Optimized ${files.length} photos. Freed approximately ${Math.round(saved / 1_048_576)} MB. HEIC duplicates removed.`);
