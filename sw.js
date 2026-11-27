/* hince StanbyME video page. Page: network first, stored copy without network. Video (the game site's standby_tv.mp4):
   answered from the copy index.html stored in 'hince-tv-video-v1' (range requests sliced from the cached Blob);
   ?net=1 goes straight to the network (the page switches to it when playback gets stuck). */
var U = 'https://marketingactsonevn-dot.github.io/hince-led-game/assets/video/standby_tv.mp4', PC = 'hince-tv-page-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
function video(req) {
  return caches.open('hince-tv-video-v1').then(function (c) { return c.match(U); }).then(function (hit) {
    if (!hit) return fetch(req);
    var range = req.headers.get('range');
    if (!range) return hit;
    return hit.blob().then(function (b) {
      var n = b.size, m = /bytes=(\d*)-(\d*)/.exec(range) || [], st, end;
      if (m[1] === '' && m[2]) { st = Math.max(0, n - +m[2]); end = n - 1; } // suffix range: last N bytes
      else { st = m[1] ? +m[1] : 0; end = m[2] ? Math.min(+m[2], n - 1) : n - 1; }
      return new Response(b.slice(st, end + 1), { status: 206, headers: { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes',
        'Content-Range': 'bytes ' + st + '-' + end + '/' + n, 'Content-Length': String(end - st + 1) } });
    });
  }).catch(function () { return fetch(req); });
}
self.addEventListener('fetch', function (e) {
  if (e.request.url === U) { e.respondWith(video(e.request)); return; }
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var copy = r.clone(); caches.open(PC).then(function (c) { c.put(e.request.url.split('?')[0], copy); }); }
    return r;
  }).catch(function () {
    return caches.open(PC).then(function (c) { return c.match(e.request, { ignoreSearch: true }); })
      .then(function (hit) { return hit || Response.error(); });
  }));
});
