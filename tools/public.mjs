import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { studio } from './content.mjs';

export const origin = 'https://gandhicolourlab.com';
export const urlFor = id => origin + (id === 'index' ? '/' : '/' + id);
const name = 'Gandhi Colour Lab';
const share = origin + '/media/gandhi-colour-lab-share.png';
const structured = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/',
      name, alternateName: 'Gandhi Color Lab', inLanguage: 'en-IN',
      publisher: {'@id': origin + '/#studio'}
    },
    {
      '@type': 'LocalBusiness', '@id': origin + '/#studio', name, url: origin + '/',
      image: share, logo: origin + '/media/logo.webp', foundingDate: '1998',
      telephone: studio.phone.replaceAll(' ', ''), email: studio.email,
      address: {
        '@type': 'PostalAddress', streetAddress: 'Shree Complex, Narali Baug',
        addressLocality: 'Phaltan', addressRegion: 'Maharashtra',
        postalCode: '415523', addressCountry: 'IN'
      }
    }
  ]
}).replaceAll('<','\\u003c');

const scripts = ['sculpture.js','press.js','motion.js','site.js','stories.js','edition.js'];
const styles = ['style.css','sections.css','pages.css','responsive.css','stories.css','edition.css'];
export const resources = [...scripts, ...styles];
const digest = bytes => 'sha384-' + createHash('sha384').update(bytes).digest('base64');
export const reelIntegrity = digest(readFileSync(new URL('../dist/media/reel.mp4',import.meta.url)));
const assets = new Map(resources.map(file => {
  const bytes = readFileSync(new URL('../dist/'+file,import.meta.url));
  const version = createHash('sha256').update(bytes).digest('hex').slice(0,12);
  return [file, {url: '/'+file+'?v='+version, hash: digest(bytes)}];
}));
const reference = file => `"${assets.get(file).url}" integrity="${assets.get(file).hash}"`;
const hashes = scripts.map(file => assets.get(file).hash).concat(digest(structured));
const policy = [
  "default-src 'none'", "script-src " + hashes.map(h => "'"+h+"'").join(' '),
  "script-src-attr 'none'", "style-src 'self'", "style-src-attr 'none'",
  "img-src 'self'", "font-src 'self'", "media-src 'self'", "connect-src 'none'",
  "object-src 'none'", "base-uri 'none'", "form-action 'none'",
  "require-trusted-types-for 'script'", "trusted-types 'none'"
].join('; ');
// Only the homepage and studio can fetch the reel. Their separate meta
// policy also enforces same-origin, even across our two public addresses.
const reelHosts = [origin, 'https://www.gandhicolourlab.com', 'https://gandhi-colour-lab.pages.dev'];
const reelPolicy = policy.replace("media-src 'self'", "media-src 'self' blob:");
const serverPolicy = reelPolicy.replace("connect-src 'none'",
  'connect-src '+reelHosts.map(host=>host+'/media/reel.mp4').join(' '));
export const headers = `/*
  Cache-Control: private, no-store
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Strict-Transport-Security: max-age=31536000
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
  Content-Security-Policy: ${serverPolicy}; frame-ancestors 'self'
/favicon.ico
  Content-Type: image/vnd.microsoft.icon
`;

export function documentHead(id,title,lead,dark) {
  const home = id === 'index';
  const missing = id === '404';
  const pagePolicy = home || id === 'studio'
    ? reelPolicy.replace("connect-src 'none'", "connect-src 'self'") : policy;
  const url = urlFor(id);
  const links = styles.filter(file => file !== 'pages.css' || !home);
  const js = missing ? [] : home ? scripts : scripts.slice(3);
  return [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<meta http-equiv="Content-Security-Policy" content="${pagePolicy}">`,
    `<meta name="robots" content="${missing?'noindex':'index,follow,max-image-preview:large'}">`,
    '<meta name="referrer" content="no-referrer">',
    `<meta name="theme-color" content="${dark?'#061f1c':'#f9f9f5'}">`,
    `<title>${title}</title>`,
    `<meta name="description" content="${lead}">`,
    '<link rel="icon" href="/favicon.ico" sizes="any">',
    '<link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48">',
    '<link rel="icon" href="/favicon-96.png" type="image/png" sizes="96x96">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    ...missing ? [] : [
      `<link rel="canonical" href="${url}">`,
      `<meta property="og:site_name" content="${name}">`,
      '<meta property="og:type" content="website">',
      '<meta property="og:locale" content="en_IN">',
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:title" content="${title}">`,
      `<meta property="og:description" content="${lead}">`,
      `<meta property="og:image" content="${share}">`,
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">',
      '<meta property="og:image:alt" content="Gandhi Colour Lab, Phaltan">',
      '<meta name="twitter:card" content="summary_large_image">'
    ],
    ...home ? [`<script type="application/ld+json">${structured}</script>`] : [],
    '<link rel="preload" href="/fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin>',
    '<link rel="preload" href="/fonts/instrument-serif-italic.woff2" as="font" type="font/woff2" crossorigin>',
    ...links.map(file => `<link rel="stylesheet" href=${reference(file)}>`),
    ...home ? ['<link rel="preload" as="image" href="/art/kingfisher.webp" fetchpriority="high">'] : [],
    ...js.map(file => `<script src=${reference(file)} defer></script>`)
  ].join('\n  ');
}

// Pages serves extensionless routes. Preserve query strings, anchors and contact links.
export function publicLinks(html) {
  return html.replace(/(<a\b[^>]*?\shref=")([a-z0-9-]+)\.html(?=["?#])/g,
    (_, prefix, slug) => prefix + (slug === 'index' ? '/' : '/' + slug))
    // Email links work without a Cloudflare-injected decoder under the script policy.
    .replace(/<a\b[^>]*\shref="mailto:[^"]+"[^>]*>[\s\S]*?<\/a>/g, '<!--email_off-->$&<!--/email_off-->');
}
