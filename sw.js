/* Tedu-Teaser – Service Worker
   Nimmt geteilte PDFs/Links vom Android-Teilen-Menü entgegen (share_target),
   legt sie im Cache "pv-shared" ab und leitet auf ./?shared=1 weiter. */
'use strict';

const SHARE_CACHE = 'pv-shared';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

const imScope = (pfad) => new URL(pfad, self.registration.scope).href;

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'POST') return;
  const url = new URL(req.url);
  if (url.href.split('?')[0] !== imScope('./share-target')) return;
  event.respondWith(teilenAnnehmen(req));
});

async function teilenAnnehmen(req) {
  try {
    const form = await req.formData();
    const cache = await caches.open(SHARE_CACHE);
    await cache.delete(imScope('./shared-pdf'));
    await cache.delete(imScope('./shared-text'));

    const dateien = form.getAll('pdf').filter((f) => f && typeof f === 'object' && 'size' in f && f.size > 0);
    const pdf = dateien.find((f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '')) || dateien[0];
    if (pdf) {
      await cache.put(imScope('./shared-pdf'), new Response(pdf, {
        headers: {
          'content-type': 'application/pdf',
          'x-dateiname': encodeURIComponent(pdf.name || 'geteilt.pdf')
        }
      }));
    }
    const info = {
      title: String(form.get('title') || ''),
      text: String(form.get('text') || ''),
      url: String(form.get('url') || '')
    };
    await cache.put(imScope('./shared-text'), new Response(JSON.stringify(info), {
      headers: { 'content-type': 'application/json' }
    }));
  } catch (e) {
    // Weiterleiten trotzdem – die App meldet, dass nichts übernommen werden konnte.
  }
  return Response.redirect(imScope('./?shared=1'), 303);
}
