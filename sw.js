// Service Worker — caches map tiles for instant repeat loads
const CACHE_NAME = 'map-tiles-v1';

// Tile URL patterns to cache
const TILE_PATTERNS = [
    'basemaps.cartocdn.com',
    'server.arcgisonline.com',
    'api.maptiler.com/tiles',
    'api.maptiler.com/maps',
    'watercolormaps.collection.cooperhewitt.org',
    'tile.opentopomap.org',
    'tiles.openfreemap.org'
];

function isTileRequest(url) {
    return TILE_PATTERNS.some(pattern => url.includes(pattern));
}

// Cache-first strategy for tiles, network-first for everything else
self.addEventListener('fetch', event => {
    if (!isTileRequest(event.request.url)) return;

    event.respondWith(
        caches.open(CACHE_NAME).then(cache =>
            cache.match(event.request).then(cached => {
                if (cached) return cached;
                return fetch(event.request).then(response => {
                    if (response.ok) {
                        cache.put(event.request, response.clone());
                    }
                    return response;
                });
            })
        )
    );
});

// Clean up old caches on activate
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        )
    );
});
