/*
node /workspaces/The-Software-Project-St-mary-s-Canteen-PWA/myPWA/index.js
*/
const assets = [
    "/",
    "css/style.css",
    "js/app.js",
    "/images/logo.png",
    "/images/blog2.jpg",
    "/images/favicon.jpg",
    "/icons/icon-128x128.png",
    "/icons/icon-192x192.png",
    "/icons/icon-384x384.png",
    "/icons/icon-512x512.png"
  ];

const CATALOGUE_ASSETS = "catalogue-assets";

self.addEventListener("install", (installEvt) => {
  installEvt.waitUntil(
    caches
      .open(CATALOGUE_ASSETS)
      .then((cache) => {
        console.log(cache)
        cache.addAll(assets);
      })
      .then(self.skipWaiting())
      .catch((e) => {
        console.log(e);
      })
  );
});

self.addEventListener("activate", function (evt) {
  evt.waitUntil(
    caches
      .keys()
      .then((keyList) => {
        return Promise.all(
          keyList.map((key) => {
            if (key === CATALOGUE_ASSETS) {
              console.log("Removed old cache from", key);
              return caches.delete(key);
            }
          })
        );
      })
      .then(() => self.clients.claim())
  );
});


self.addEventListener("fetch", function (evt) {
  const requestUrl = new URL(evt.request.url);

  //to handle API requests differeltny to static stuff
  if (requestUrl.pathname.startsWith('/api/')) {
    //this will try through the network before going through cache, was used for storing ratings in cache
    evt.respondWith(
      fetch(evt.request)
        .then((response) => {
          return response;
        })
        .catch(() => {
          return caches.match(evt.request);
        })
    );
    return;
  }

  //using cache for static assets eg. not game details
  evt.respondWith(
    caches.match(evt.request).then((cachedResponse) => {
      return cachedResponse || fetch(evt.request);
    })
  );
});
