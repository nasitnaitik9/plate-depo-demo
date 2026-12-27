"use strict";
/* Demo Plate Depo v28.49 — service worker KADHI nakhyo chhe.
   Aa file fakt juna phone par rahelo juno SW ane eno cache saaf
   karva mate chhe. Navo cache thato nathi, fetch pakdatu nathi.
   Shell have aa file register kartu nathi; juno SW update check ma
   aa male etle potane unregister kari dese. */
self.addEventListener("install", function(ev){
  ev.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", function(ev){
  ev.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){
      /* Fakt potana juna demo cache kadho — bija app na nahi. */
      return k.indexOf("demo-depo-shell-") === 0 ? caches.delete(k) : null;
    }));
  }).then(function(){
    return self.registration.unregister();
  }).catch(function(){}));
});
