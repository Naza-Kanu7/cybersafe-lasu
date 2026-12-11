/* Caches module pages and the scripts they need.
   Module paths match isModuleContentPath in src/lib/offline-content.ts. */

const CACHE = "cybersafe-content-v1";

const DOCUMENTS = ["/", "/modules"];

const ASSETS = [
  "/offline.html",
  "/manifest.webmanifest",
  "/lasu-logo.png",
  "/icons/favicon-32.png",
  "/icons/apple-touch-icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
];

let revalidate = true;

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all([cachePaths(DOCUMENTS), cacheAssets(ASSETS)]).then(() => {
      self.skipWaiting();
    }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "cache-modules") {
    return;
  }

  revalidate = data.revalidate !== false;
  event.waitUntil(cacheModulePages(data.precacheAll === true));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) {
    return;
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (isModuleContent(url.pathname)) {
    event.respondWith(moduleContent(event, request, url));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
  }
});

function isModuleContent(pathname) {
  return pathname === "/" || pathname === "/modules" || pathname.startsWith("/modules/");
}

function isStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/icons/") ||
    pathname === "/lasu-logo.png"
  );
}

function isPrefetch(request) {
  return (
    request.headers.has("next-router-prefetch") ||
    request.headers.has("next-router-segment-prefetch")
  );
}

async function cacheModulePages(precacheAll) {
  const response = await fetch("/pwa/content-routes");
  if (!response.ok) {
    return;
  }

  const payload = await response.json();
  const paths = Array.isArray(payload.paths) ? payload.paths : [];
  const selected = precacheAll ? paths : paths.filter((path) => path === "/" || path === "/modules");
  await cachePaths(selected);
}

async function cachePaths(paths) {
  const cache = await caches.open(CACHE);
  for (const path of paths) {
    try {
      await storeDocument(cache, path);
    } catch {
      // One failed page should not stop the rest of the course from being stored.
    }
  }
}

async function cacheAssets(paths) {
  const cache = await caches.open(CACHE);
  for (const path of paths) {
    try {
      await storeAsset(cache, path);
    } catch {
      // The worker still installs if an icon is missing.
    }
  }
}

async function storeAsset(cache, path) {
  if (await cache.match(path, { ignoreVary: true })) {
    return;
  }

  const response = await fetch(path);
  if (!response.ok) {
    return;
  }

  await putResponse(cache, path, response);
}

async function storeDocument(cache, path) {
  const key = documentStorageKey(path);
  const existing = await cache.match(key);
  if (existing) {
    await cacheLinkedStatic(cache, existing);
    return;
  }

  const response = await fetch(path, { headers: { Accept: "text/html" } });
  if (!response.ok) {
    return;
  }

  await putResponse(cache, key, response);
  await cacheLinkedStatic(cache, response);
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) {
    return cached;
  }

  const response = await fetch(request);
  if (response.ok) {
    await putResponse(cache, request, response);
  }
  return response;
}

async function moduleContent(event, request, url) {
  const cache = await caches.open(CACHE);
  const isRsc = request.headers.get("rsc") === "1";
  const prefetch = isPrefetch(request);
  const documentKey = documentStorageKey(url.pathname, url.search);
  const cacheKey = isRsc ? request : documentKey;
  const cached = isRsc ? await cache.match(request) : await cache.match(cacheKey);
  const document = isRsc ? await cache.match(documentKey) : cached;

  if (cached) {
    if (revalidate && navigator.onLine) {
      event.waitUntil(refresh(cache, request, cacheKey, !isRsc).catch(() => undefined));
    }
    return cached;
  }

  // A dropped connection should open the saved page instead of waiting on the radio.
  if (!navigator.onLine && document && !prefetch) {
    return document;
  }

  const pending = refresh(cache, request, cacheKey, !isRsc).catch(() => null);
  if (document && !prefetch) {
    const response = await Promise.race([pending, delay(2500)]);
    if (response) {
      return response;
    }
    event.waitUntil(pending);
    return document;
  }

  const response = await pending;
  if (response) {
    return response;
  }

  if (request.mode === "navigate") {
    const offline = await cache.match("/offline.html", { ignoreVary: true });
    if (offline) {
      return offline;
    }
  }

  return fetch(request);
}

async function networkFirstNavigation(request) {
  const cache = await caches.open(CACHE);
  const url = new URL(request.url);
  const key = documentStorageKey(url.pathname, url.search);
  const cached = await cache.match(key);

  if (cached && !navigator.onLine) {
    return cached;
  }

  try {
    const response = await withTimeout(fetch(request), cached ? 2500 : 8000);
    if (response.ok && (response.headers.get("content-type") || "").includes("text/html")) {
      await putResponse(cache, key, response);
      await cacheLinkedStatic(cache, response);
    }
    return response;
  } catch {
    if (cached) {
      return cached;
    }
    const offline = await cache.match("/offline.html", { ignoreVary: true });
    if (offline) {
      return offline;
    }
    throw new Error("offline");
  }
}

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(null), ms);
  });
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

async function refresh(cache, request, cacheKey, storeAssets) {
  const response = await fetch(request);
  if (response.ok) {
    await putResponse(cache, cacheKey, response);
    if (storeAssets) {
      await cacheLinkedStatic(cache, response);
    }
  }
  return response;
}

async function putResponse(cache, key, response) {
  const request = typeof key === "string" ? new Request(key) : key;
  try {
    await cache.put(request, response.clone());
  } catch {
    const headers = new Headers(response.headers);
    headers.delete("content-encoding");
    headers.delete("content-length");
    headers.delete("set-cookie");
    const body = await response.clone().blob();
    await cache.put(
      request,
      new Response(body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      }),
    );
  }
}

function documentStorageKey(pathname, search) {
  const url = new URL(pathname, self.location.origin);
  if (search) {
    url.search = search;
  }
  url.searchParams.delete("_rsc");
  // Kept off the real URL so a stored page is not served as a script or flight response.
  url.searchParams.set("cybersafe-document", "1");
  return new Request(url.href);
}

async function cacheLinkedStatic(cache, response) {
  const type = response.headers.get("content-type") || "";
  if (!type.includes("text/html") && !type.includes("text/css")) {
    return;
  }

  const text = await response.clone().text();
  const found = new Set();
  const pattern = /(?:src|href)\s*=\s*["']([^"']+)["']|url\(\s*["']?([^"')]+)["']?\s*\)/gi;
  let match = pattern.exec(text);
  while (match) {
    const value = match[1] || match[2] || "";
    const path = staticPath(value);
    if (path) {
      found.add(path);
    }
    match = pattern.exec(text);
  }

  await Promise.all(
    [...found].map(async (path) => {
      const hit = await cache.match(path, { ignoreVary: true });
      if (hit) {
        return;
      }
      try {
        const asset = await fetch(path);
        if (asset.ok) {
          await putResponse(cache, path, asset);
        }
      } catch {
        // The page HTML is already stored. A missing file can load on the next visit.
      }
    }),
  );
}

function staticPath(value) {
  if (!value.startsWith("/") || value.startsWith("//")) {
    return null;
  }

  const pathname = value.split(/[?#]/)[0];
  if (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/icons/") ||
    pathname === "/lasu-logo.png"
  ) {
    return pathname;
  }

  return null;
}
