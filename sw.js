/* Service Worker — Presupuestos SERVI AGRO / MOTO MOLINA */
const VERSION = 'v10';
const CACHE = 'presupuestos-' + VERSION;

const APP_SHELL = [
    './',
    './index.html',
    './css/estilos.css',
    './manifest.webmanifest',
    './logo.jpg',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './icons/icon-maskable-512.png',
    './icons/apple-touch-icon.png'
];

const CDN = [
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js'
];

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await cache.addAll(APP_SHELL);
        await Promise.all(CDN.map(url => cache.add(url).catch(() => { })));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const claves = await caches.keys();
        await Promise.all(claves.filter(k => k.startsWith('presupuestos-') && k !== CACHE).map(k => caches.delete(k)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.hostname === 'script.google.com' || url.hostname.endsWith('googleusercontent.com')) return;

    if (req.mode === 'navigate') {
        event.respondWith((async () => {
            try {
                // no-store: evita que el navegador sirva index.html viejo desde caché HTTP
                const resp = await fetch(req, { cache: 'no-store' });
                const cache = await caches.open(CACHE);
                cache.put('./index.html', resp.clone());
                return resp;
            } catch (e) {
                return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error();
            }
        })());
        return;
    }

    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        const cacheado = await cache.match(req);
        const red = fetch(req).then(resp => {
            if (resp && (resp.ok || resp.type === 'opaque')) cache.put(req, resp.clone());
            return resp;
        }).catch(() => null);
        return cacheado || (await red) || Response.error();
    })());
});