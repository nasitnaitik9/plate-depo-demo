"use strict";
/* Demo Plate Depo service worker — Home Screen install mate fakt.
   Cache ma FAKT public shell/manifest/icons. Private app.html,
   Supabase API/data, password/session kyaarey cache nahi.
   Navigation network-first fakt shell page mate j. */
var CACHE = "demo-depo-shell-v28.42";
var SHELL = ["./", "index.html", "manifest.webmanifest",
  "icon-192.png", "icon-512.png", "icon-maskable-512.png",
  "apple-touch-icon.png"];
self.addEventListener("install", function(ev){
  ev.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(SHELL);
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(ev){
  ev.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){
      /* Fakt potana juna cache kadho — bija app na cache nahi. */
      return (k === CACHE || k.indexOf("demo-depo-shell-") !== 0) ? null : caches.delete(k);
    }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(ev){
  var req = ev.request;
  if(req.method !== "GET") return;
  var url;
  try{ url = new URL(req.url); }catch(e){ return; }
  /* Bija origin (Supabase API/storage) — cache ma kyaarey nahi. */
  if(url.origin !== self.location.origin) return;
  /* Fakt potana scope ni andar na shell file j. Bija path/folder
     ni navigation ke file cache ma nahi, network thi j jashe. */
  var scopePath = "/";
  try{ scopePath = new URL(self.registration.scope).pathname; }catch(e){}
  if(url.pathname.indexOf(scopePath) !== 0) return;
  var rel = url.pathname.slice(scopePath.length);
  var isShellPage = (rel === "" || rel === "index.html");
  var isShell = isShellPage || SHELL.indexOf(rel) !== -1;
  if(req.mode === "navigate"){
    if(!isShellPage) return; /* Biji navigation cache nahi. */
    /* Network-first: navu lock shell hammesha pehla, offline hoy to j cache. */
    ev.respondWith(fetch(req).then(function(res){
      if(res && res.ok){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put("index.html", copy); });
      }
      return res;
    }).catch(function(){
      return caches.match("index.html", { ignoreSearch:true });
    }));
    return;
  }
  if(!isShell) return; /* Biju kai pan cache nahi. */
  ev.respondWith(caches.match(req, { ignoreSearch:true }).then(function(hit){
    var net = fetch(req).then(function(res){
      if(res && res.ok){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(req, copy); });
      }
      return res;
    }).catch(function(){ return hit; });
    return hit || net;
  }));
});
