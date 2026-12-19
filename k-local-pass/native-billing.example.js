/* ============================================================
   K-Local Pass — native Billing adapter (example, not loaded by default)
   ------------------------------------------------------------
   Include this script AFTER core.js in index.html inside the
   Capacitor build (or copy the block into app.js init()).

   It maps a Capacitor in-app-purchase plugin to the exact
   contract that www/core.js `Billing` expects:

     window.Capacitor.Plugins.Billing.getProducts()            -> [{ id, title, price }]
     window.Capacitor.Plugins.Billing.purchase({ productId })  -> { ok, owned }
     window.Capacitor.Plugins.Billing.restore()                -> { ok, owned, productIds }

   Products (configure in Google Play Console as in-app products /
   subscriptions):
     kpass_3day     in-app product (consumable)  $3.99 / ₩5,500
     kpass_7day     in-app product (consumable)  $6.99 / ₩9,500
     kpass_14day    in-app product (consumable)  $9.99 / ₩13,500
     kpass_monthly  subscription                 $4.99/mo / ₩6,900/mo

   Recommended plugin: @capacitor-community/in-app-purchases
   (see BUILD_ANDROID.md §5). Method names differ slightly between
   plugin versions — adjust the mapping below to your version.
   ============================================================ */
(function () {
  'use strict';
  if (!window.Capacitor || !window.Capacitor.Plugins) return;
  var IDS = (window.APP_CONFIG && window.APP_CONFIG.products || []).map(function (p) { return p.id; });
  var InApp = window.Capacitor.Plugins.InAppPurchases || window.Capacitor.Plugins.InAppPurchase;
  if (!InApp) return; // fall back to Test mode stub in core.js

  window.Capacitor.Plugins.Billing = {
    getProducts: function () {
      return InApp.getProducts({ productIdentifiers: IDS });
    },
    purchase: function (opts) {
      var productId = opts && opts.productId;
      return InApp.purchase({ productIdentifier: productId }).then(function (r) {
        var ok = !!(r && (r.transactionId || r.purchased || r.state === 'purchased'));
        return { ok: ok, owned: ok, productId: productId };
      });
    },
    restore: function () {
      return InApp.restorePurchases().then(function (r) {
        var list = (r && (r.transactions || r.purchases)) || [];
        var owned = [];
        for (var i = 0; i < list.length; i++) {
          var pid = list[i].productIdentifier || list[i].productId;
          if (IDS.indexOf(pid) >= 0) owned.push(pid);
        }
        return { ok: true, owned: owned.length > 0, productIds: owned };
      });
    }
  };
})();
