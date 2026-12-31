import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const INK = '#221a2e';

const iconBackground = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="90" y1="40" x2="940" y2="990" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffd596"/>
      <stop offset="0.5" stop-color="#ff9d6b"/>
      <stop offset="1" stop-color="#ff6a57"/>
    </linearGradient>
    <radialGradient id="light" cx="0.22" cy="0.16" r="0.72">
      <stop offset="0" stop-color="#fff4d2" stop-opacity="0.72"/>
      <stop offset="0.55" stop-color="#ffe4b4" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="warm" cx="0.86" cy="0.88" r="0.6">
      <stop offset="0" stop-color="#ff4f62" stop-opacity="0.42"/>
      <stop offset="1" stop-color="#ff4f62" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <rect width="1024" height="1024" fill="url(#warm)"/>
  <rect width="1024" height="1024" fill="url(#light)"/>
</svg>`;

// Étoiles placées dans la zone sûre de 66 % d'une icône adaptative Android.
const stars = `
  <path d="M512 320 C 528 436, 588 498, 712 518 C 588 538, 528 600, 512 720 C 496 600, 436 538, 304 518 C 436 498, 496 436, 512 320 Z" fill="${INK}"/>
  <path d="M700 276 C 708 318, 730 342, 774 350 C 730 358, 708 382, 700 424 C 692 382, 670 358, 626 350 C 670 342, 692 318, 700 276 Z" fill="${INK}" opacity="0.92"/>
`;

const starsOnly = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${stars}
</svg>`;

const monochromeStars = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${stars.replaceAll(INK, '#ffffff')}
</svg>`;

const iconOnly = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${iconBackground.replace(/<\/?svg[^>]*>/g, '')}
  ${stars}
</svg>`;

const splash = `
<svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732" viewBox="0 0 2732 2732">
  <defs>
    <radialGradient id="topGlow" cx="0.12" cy="0.04" r="0.72">
      <stop offset="0" stop-color="#ff7457" stop-opacity="0.3"/>
      <stop offset="0.6" stop-color="#ff7457" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bottomGlow" cx="0.72" cy="0.97" r="0.62">
      <stop offset="0" stop-color="#2ba79b" stop-opacity="0.26"/>
      <stop offset="1" stop-color="#2ba79b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="tile" x1="1126" y1="1126" x2="1606" y2="1606" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffd596"/>
      <stop offset="0.5" stop-color="#ff9d6b"/>
      <stop offset="1" stop-color="#ff6a57"/>
    </linearGradient>
    <filter id="blur" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="44"/>
    </filter>
  </defs>
  <rect width="2732" height="2732" fill="#090c1b"/>
  <rect width="2732" height="2732" fill="url(#topGlow)"/>
  <rect width="2732" height="2732" fill="url(#bottomGlow)"/>
  <g fill="#ffffff">
    <circle cx="420" cy="520" r="5" opacity="0.55"/>
    <circle cx="760" cy="360" r="3.5" opacity="0.4"/>
    <circle cx="2140" cy="520" r="4.5" opacity="0.5"/>
    <circle cx="2330" cy="860" r="3" opacity="0.35"/>
    <circle cx="580" cy="1950" r="4" opacity="0.38"/>
    <circle cx="1980" cy="2070" r="5" opacity="0.42"/>
    <circle cx="1280" cy="360" r="3" opacity="0.4"/>
    <circle cx="1050" cy="2240" r="3.5" opacity="0.3"/>
  </g>
  <circle cx="1366" cy="1410" r="250" fill="#ff7b5c" opacity="0.32" filter="url(#blur)"/>
  <rect x="1126" y="1126" width="480" height="480" rx="138" fill="url(#tile)"/>
  <g transform="translate(1366 1366) scale(0.52) translate(-512 -520)">
    ${stars}
  </g>
</svg>`;

await mkdir('assets', { recursive: true });

const targets = [
  ['assets/icon-only.png', iconOnly],
  ['assets/icon-foreground.png', starsOnly],
  ['assets/icon-background.png', iconBackground],
  ['assets/splash.png', splash],
  ['assets/splash-dark.png', splash],
];

for (const [path, svg] of targets) {
  await sharp(Buffer.from(svg)).png().toFile(path);
  console.log('Créé :', path);
}

// Calques Android : icônes classiques (48 dp) et icônes adaptatives (108 dp).
const densities = [
  { name: 'ldpi', legacy: 36, adaptive: 81 },
  { name: 'mdpi', legacy: 48, adaptive: 108 },
  { name: 'hdpi', legacy: 72, adaptive: 162 },
  { name: 'xhdpi', legacy: 96, adaptive: 216 },
  { name: 'xxhdpi', legacy: 144, adaptive: 324 },
  { name: 'xxxhdpi', legacy: 192, adaptive: 432 },
];

const iconBuffer = Buffer.from(iconOnly);
const foregroundBuffer = Buffer.from(starsOnly);
const backgroundBuffer = Buffer.from(iconBackground);
const monochromeBuffer = Buffer.from(monochromeStars);
const resDir = 'android/app/src/main/res';

function maskSvg(size, shape) {
  if (shape === 'circle') {
    return Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#ffffff"/></svg>`,
    );
  }
  const radius = Math.round(size * 0.22);
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#ffffff"/></svg>`,
  );
}

for (const { name, legacy, adaptive } of densities) {
  const dir = `${resDir}/mipmap-${name}`;
  await mkdir(dir, { recursive: true });

  for (const shape of ['rounded', 'circle']) {
    const file = shape === 'circle' ? 'ic_launcher_round.png' : 'ic_launcher.png';
    const base = await sharp(iconBuffer).resize(legacy, legacy).png().toBuffer();
    const masked = await sharp(base)
      .composite([{ input: maskSvg(legacy, shape), blend: 'dest-in' }])
      .png()
      .toBuffer();
    await writeFile(`${dir}/${file}`, masked);
  }

  await sharp(backgroundBuffer)
    .resize(adaptive, adaptive)
    .png()
    .toFile(`${dir}/ic_launcher_background.png`);
  await sharp(foregroundBuffer)
    .resize(adaptive, adaptive)
    .png()
    .toFile(`${dir}/ic_launcher_foreground.png`);
  await sharp(monochromeBuffer)
    .resize(adaptive, adaptive)
    .png()
    .toFile(`${dir}/ic_launcher_monochrome.png`);
}

const adaptiveIcon = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
    <monochrome android:drawable="@mipmap/ic_launcher_monochrome" />
</adaptive-icon>
`;
await mkdir(`${resDir}/mipmap-anydpi-v26`, { recursive: true });
await writeFile(`${resDir}/mipmap-anydpi-v26/ic_launcher.xml`, adaptiveIcon);
await writeFile(`${resDir}/mipmap-anydpi-v26/ic_launcher_round.xml`, adaptiveIcon);
console.log('Icônes Android générées (6 densités, calques adaptatifs et monochromes).');
