/* ============================================================
   VoiceFlow — native Billing adapter (example, not loaded by default)
   ------------------------------------------------------------
   Include this script AFTER core.js in index.html inside the
   Capacitor build (or copy the block into app.js init()).

   It maps a Capacitor in-app-purchase plugin to the exact
   contract that www/core.js `Billing` expects:

     window.Capacitor.Plugins.Billing.getProducts()  -> [{ id, title, price }]
     window.Capacitor.Plugins.Billing.purchase({ productId }) -> { ok, owned }
     window.Capacitor.Plugins.Billing.restore()      -> { ok, owned }

   Recommended plugin: @capacitor-community/in-app-purchases
   (see BUILD_ANDROID.md §5). The method names differ slightly
   between plugin versions — adjust the mapping below to your
   installed version.
   ============================================================ */
(function () {
  'use strict';
  if (!window.Capacitor || !window.Capacitor.Plugins) return;
  var PRODUCT_ID = window.APP_CONFIG.productId;
  var InApp = window.Capacitor.Plugins.InAppPurchases || window.Capacitor.Plugins.InAppPurchase;
  if (!InApp) return; // fall back to Test mode stub in core.js

  window.Capacitor.Plugins.Billing = {
    getProducts: function () {
      return InApp.getProducts({ productIdentifiers: [PRODUCT_ID] });
    },
    purchase: function (opts) {
      var productId = (opts && opts.productId) || PRODUCT_ID;
      return InApp.purchase({ productIdentifier: productId }).then(function (r) {
        var ok = !!(r && (r.transactionId || r.purchased || r.state === 'purchased'));
        return { ok: ok, owned: ok };
      });
    },
    restore: function () {
      return InApp.restorePurchases().then(function (r) {
        var list = (r && (r.transactions || r.purchases)) || [];
        var owned = false;
        for (var i = 0; i < list.length; i++) {
          if (list[i].productIdentifier === PRODUCT_ID || list[i].productId === PRODUCT_ID) { owned = true; break; }
        }
        return { ok: true, owned: owned };
      });
    }
  };
})();
