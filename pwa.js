"use strict";
// Scope-relative paths work under /sktl/. No access-token or record storage.
if ("serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", {scope:"./", updateViaCache:"none"})
      .catch(err => console.warn("Pemasangan luar talian belum tersedia.", err));
  }, {once:true});
}
