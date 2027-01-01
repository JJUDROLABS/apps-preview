/* ============================================================
   K-Local Pass — native billing adapter (SUPERSEDED, not loaded)
   ------------------------------------------------------------
   K-Local Pass no longer uses a third-party in-app-purchase plugin.
   Billing now goes through the shared JJUDROLABS bridge:

     www/billing-bridge.js   (window.PlayBillingBridge — loaded by index.html after core.js)
     android-plugin/PlayBillingPlugin.java  (Capacitor plugin "PlayBilling", package com.klocalpass.app)

   Product mapping (Play Console):
     kpass_3day / kpass_7day / kpass_14day  -> one-time (INAPP) products, consumable:true
     kpass_monthly                          -> subscription (SUBS), base plan monthly, offer intro-2m-25

   See android-apps/_shared-billing/INTEGRATION.md. This file is kept only so older links do
   not break; it intentionally does nothing and should not be included in index.html.
   ============================================================ */
(function () {
  'use strict';
  /* no-op: superseded by billing-bridge.js + PlayBillingPlugin.java */
})();
