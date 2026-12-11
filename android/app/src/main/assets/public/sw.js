/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "3e77fc793ffe45f1f668591c006ed736"
  }, {
    "url": "pwa-512x512.png",
    "revision": "493266cd215ddd0d9c20d27d4a2bb3e8"
  }, {
    "url": "pwa-192x192.png",
    "revision": "20afbd1ec6d1afdcec5fa936fc62cb38"
  }, {
    "url": "index.html",
    "revision": "e27038b7675db05d9fefe9adbd2999bc"
  }, {
    "url": "icon.svg",
    "revision": "8ad58a097d27dfbbce5c06c9241160fa"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "48226d70d6461b631b9f879b02561c3b"
  }, {
    "url": "src/assets/images/yogurt_strawberry_1796943370924.jpg",
    "revision": "cd5ed45c803f01353731c94a2499d158"
  }, {
    "url": "src/assets/images/water_bottle_1796943371419.jpg",
    "revision": "05656e17a7ad51de6eabe3be2a21e50a"
  }, {
    "url": "src/assets/images/milk_carton_1796943371636.jpg",
    "revision": "141abcddb6f0419ebd6f47cf33195a9d"
  }, {
    "url": "src/assets/images/healthy_cereal_cookies_1796943372067.jpg",
    "revision": "bf4785cb39a7a61272a81c517c0b6113"
  }, {
    "url": "src/assets/images/cookie_oatmeal_chocolate_1796943370163.jpg",
    "revision": "939b7fc2e9bf17bad5bf4d0a15f1c355"
  }, {
    "url": "src/assets/images/bread_borodinsky_1796943370958.jpg",
    "revision": "35e385841fd3d73fa03bdd823091d123"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/index-DU2AUT-M.css",
    "revision": null
  }, {
    "url": "assets/index-BeU_DIZ-.js",
    "revision": null
  }, {
    "url": "/src/assets/images/bread_borodinsky_1796943370958.jpg",
    "revision": "1"
  }, {
    "url": "/src/assets/images/cookie_oatmeal_chocolate_1796943370163.jpg",
    "revision": "1"
  }, {
    "url": "/src/assets/images/healthy_cereal_cookies_1796943372067.jpg",
    "revision": "1"
  }, {
    "url": "/src/assets/images/milk_carton_1796943371636.jpg",
    "revision": "1"
  }, {
    "url": "/src/assets/images/water_bottle_1796943371419.jpg",
    "revision": "1"
  }, {
    "url": "/src/assets/images/yogurt_strawberry_1796943370924.jpg",
    "revision": "1"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "48226d70d6461b631b9f879b02561c3b"
  }, {
    "url": "icon.svg",
    "revision": "8ad58a097d27dfbbce5c06c9241160fa"
  }, {
    "url": "pwa-192x192.png",
    "revision": "20afbd1ec6d1afdcec5fa936fc62cb38"
  }, {
    "url": "pwa-512x512.png",
    "revision": "493266cd215ddd0d9c20d27d4a2bb3e8"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "3e77fc793ffe45f1f668591c006ed736"
  }, {
    "url": "manifest.webmanifest",
    "revision": "a8068d2f02e5874f2843a349cc83dad6"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("/index.html"), {
    denylist: [/^\/api\//, /\.docx$/, /\.zip$/]
  }));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/\/src\/assets\/images\/.*\.(?:png|jpg|jpeg|svg|webp)$/i, new workbox.CacheFirst({
    "cacheName": "product-images-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 30,
      maxAgeSeconds: 7776000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
