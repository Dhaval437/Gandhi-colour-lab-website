// The build supplies only published pages and assets. Routes never read a user-selected file.
export const responseHeaders = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Strict-Transport-Security': 'max-age=31536000',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};
export const framePolicy = "frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com";

function hostedPagePolicy(policy, origin) {
  // The gateway injects its bot-detection script after the Worker returns the page.
  // A fresh HTTP-header nonce lets the gateway authorise that script for this response.
  const nonceBytes = crypto.getRandomValues(new Uint8Array(16));
  const nonce = btoa(String.fromCharCode(...nonceBytes));
  const challengePath = origin + '/cdn-cgi/challenge-platform/';
  return policy.replace('script-src ', "script-src 'nonce-" + nonce + "' " + challengePath + ' ')
    .replace("connect-src 'none'", 'connect-src ' + challengePath)
    + "; frame-src 'self'; " + framePolicy;
}

export function siteHandler(pages, textAssets, files) {
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      const path = url.pathname;
      const headers = new Headers(responseHeaders);
      headers.set('Content-Security-Policy', "default-src 'none'; base-uri 'none'; form-action 'none'; " + framePolicy);
      const respond = (body, status = 200) => new Response(request.method === 'HEAD' ? null : body, { status, headers });
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        headers.set('Allow', 'GET, HEAD');
        return respond('Method not allowed', 405);
      }
      const cleanPath = path === '/index.html' ? '/' : path.replace(/\.html$|\/$/, '') || '/';
      if (Object.hasOwn(pages, cleanPath)) {
        if (path !== cleanPath) {
          headers.set('Location', cleanPath + url.search);
          return respond(null, 308);
        }
        const { html, policy } = pages[cleanPath];
        headers.set('Content-Type', 'text/html; charset=utf-8');
        headers.set('Content-Security-Policy', hostedPagePolicy(policy, url.origin));
        const staticPolicyTag = '<meta http-equiv="Content-Security-Policy" content="' + policy + '">';
        return respond(html.replace(staticPolicyTag, ''));
      }
      headers.set('Cross-Origin-Resource-Policy', 'same-origin');
      if (Object.hasOwn(textAssets, path)) {
        const { type, body } = textAssets[path];
        headers.set('Content-Type', type);
        return respond(body);
      }
      if (Object.hasOwn(files, path)) {
        const file = files[path];
        if (!env.ASSETS) {
          headers.set('Content-Type', 'text/plain; charset=utf-8');
          return respond('Asset temporarily unavailable', 503);
        }
        // Only a validated local resource path is forwarded. Visitor credentials stay at the gateway.
        const assetHeaders = new Headers();
        const range = request.headers.get('Range');
        if (range) assetHeaders.set('Range', range);
        const asset = await env.ASSETS.fetch(new Request(new URL(file.storagePath, url.origin), { method: request.method, headers: assetHeaders }));
        if (asset.ok || asset.status === 416) {
          headers.set('Content-Type', file.type);
          for (const field of ['Content-Length', 'Accept-Ranges', 'Content-Range']) {
            if (asset.headers.has(field)) headers.set(field, asset.headers.get(field));
          }
          return new Response(request.method === 'HEAD' ? null : asset.body, { status: asset.status, headers });
        }
      }
      headers.set('Content-Type', 'text/plain; charset=utf-8');
      return respond('Page not found', 404);
    }
  };
}
