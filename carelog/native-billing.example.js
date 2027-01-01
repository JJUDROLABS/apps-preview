/* ============================================================
   CareLog — native billing adapter (SUPERSEDED, not loaded)
   ------------------------------------------------------------
   CareLog no longer uses a third-party in-app-purchase plugin.
   Billing now goes through the shared JJUDROLABS bridge:

     www/billing-bridge.js   (window.PlayBillingBridge — loaded by index.html after core.js)
     android-plugin/PlayBillingPlugin.java  (Capacitor plugin "PlayBilling", package com.carelog.health)

   See android-apps/_shared-billing/INTEGRATION.md for the methods, offerId/basePlanId mapping
   and the Play Console product setup. This file is kept only so older links do not break;
   it intentionally does nothing and should not be included in index.html.
   ============================================================ */
(function () {
  'use strict';
  /* no-op: superseded by billing-bridge.js + PlayBillingPlugin.java */
})();
