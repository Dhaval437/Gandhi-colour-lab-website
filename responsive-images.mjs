import { closeSync, existsSync, openSync, readdirSync, readSync } from 'node:fs';

const media = new URL('dist/media/', import.meta.url);
const small = new URL('small/', media);
const photoNames = /^[a-z0-9][a-z0-9_-]*\.webp$/;

function webpWidth(file) {
  const descriptor = openSync(file, 'r');
  const bytes = Buffer.alloc(30);
  try {
    if (readSync(descriptor, bytes, 0, bytes.length, 0) < 30 ||
        bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') {
      throw new Error('Invalid WebP header in ' + file.pathname);
    }
    switch (bytes.toString('ascii', 12, 16)) {
      case 'VP8 ': return bytes.readUInt16LE(26) & 0x3fff;
      case 'VP8L': return (bytes.readUInt32LE(21) & 0x3fff) + 1;
      case 'VP8X': return bytes.readUIntLE(24, 3) + 1;
      default: throw new Error('Unrecognised WebP format in ' + file.pathname);
    }
  } finally {
    closeSync(descriptor);
  }
}

const candidates = new Map();
if (existsSync(small)) {
  for (const file of readdirSync(small, { withFileTypes: true })) {
    if (!file.isFile() || !photoNames.test(file.name)) continue;
    const regular = new URL(file.name, media);
    if (!existsSync(regular)) continue;
    const originalWidth = webpWidth(regular);
    const smallWidth = webpWidth(new URL(file.name, small));
    if (smallWidth >= originalWidth) continue;
    const url = 'media/' + file.name;
    candidates.set(url, 'media/small/' + file.name + ' ' + smallWidth + 'w, ' + url + ' ' + originalWidth + 'w');
  }
}

const mobileColumn = '(max-width: 720px) calc(100vw - 40px), ';

// Reflect the photo columns on each layout so a phone only fetches the size it needs.
function imageSizes(parent) {
  if (parent.includes('cover-wall-image')) return '(max-width: 650px) calc(100vw - 40px), min(57vw, 1070px)';
  if (parent.includes('cover-card-image')) return '(max-width: 650px) 92px, min(35vw, 635px)';
  if (parent.includes('catalogue-photo')) return '(max-width: 600px) calc(100vw - 40px), (max-width: 980px) 51vw, min(48vw, 880px)';
  if (parent.includes('journal-plate')) return mobileColumn + 'min(44vw, 840px)';
  if (parent.includes('field-panorama')) return '(max-width: 720px) calc(100vw - 40px), min(92vw, 1720px)';
  if (parent.includes('work-img')) return '(max-width: 500px) calc(100vw - 40px), (max-width: 720px) 46vw, min(44vw, 840px)';
  if (parent.includes('detail-photo')) return mobileColumn + 'min(60vw, 1090px)';
  if (parent.includes('sv-print-still')) return 'min(92vw, 470px)';
  if (['ed-detail-still', 'sv-example-photo', 'lab-process-shot', 'letter-wide', 'letter-detail', 'material-panel', 'digital-objects', 'project-story-crop', 'field-story-grid'].some(name => parent.includes(name))) return mobileColumn + 'min(60vw, 1050px)';
  if (parent.includes('lab-room')) return '100vw';
  if (parent.includes('ind-pylon')) return '(max-width: 490px) calc(100vw - 58px), 430px';
  if (parent.includes('lab-team') || parent.includes('studio-photo')) return mobileColumn + '(max-width: 1600px) 50vw, 810px';
  if (parent.includes('ind-project-image')) return mobileColumn + '(max-width: 1600px) 49vw, 780px';
  if (parent.includes('sv-models')) return '(max-width: 590px) calc(100vw - 40px), (max-width: 1600px) 47vw, 755px';
  return '100vw';
}

export function injectResponsiveImages(html) {
  const firstImage = new Map();
  const withImages = html.replace(/<img\b[^>]*>/gi, (tag, offset) => {
    const src = /\ssrc="([^"]+)"/i.exec(tag)?.[1];
    const srcset = candidates.get(src);
    if (!srcset) return tag;
    // The comparison control swaps its image source at the original resolution.
    if (/\sid="project-feature"|\ssrcset=/i.test(tag)) {
      if (!firstImage.has(src)) firstImage.set(src, null);
      return tag;
    }
    const parent = /<[^<>]+>\s*(?:<figure>\s*)?$/.exec(html.slice(Math.max(0, offset - 720), offset))?.[0] || '';
    const sizes = imageSizes(parent);
    if (!firstImage.has(src)) firstImage.set(src, { srcset, sizes });
    return tag.replace(/>$/, ` srcset="${srcset}" sizes="${sizes}">`);
  });
  return withImages.replace(/<link\b[^>]*>/gi, tag => {
    if (!/\srel="preload"/i.test(tag) || !/\sas="image"/i.test(tag)) return tag;
    const href = /\shref="([^"]+)"/i.exec(tag)?.[1];
    const image = firstImage.get(href);
    if (!image) return tag;
    // Browsers without responsive preloading will fetch the img once through its own srcset.
    return tag.replace(/\shref="[^"]+"/i, ` imagesrcset="${image.srcset}" imagesizes="${image.sizes}"`);
  });
}
