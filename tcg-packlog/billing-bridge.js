/* TCG PackLog — Google Play Billing JS bridge + web test mode
 *
 * Native side (Capacitor): registers a plugin named "PlayBilling" exposing async methods
 *   getProducts({productIds}) -> {products:[...]} | [...]
 *   purchase({productId})      -> {status, productId, plan, purchaseToken, startedAt, expiresAt, autoRenew}
 *   restorePurchases()         -> same shape, or {status:"none"}
 *   getSubscription()          -> same shape, or {status:"none"|"expired"}
 *   manageSubscription()       -> opens Google Play subscription management
 *   (optional) cancelTestSubscription() for QA builds
 * It is reached as window.Capacitor.Plugins.PlayBilling, or injected as window.__PlayBillingNative.
 * The app always talks to window.PlayBillingBridge (defined here) so web builds never crash.
 *
 * Test mode simulates a subscription locally with NO real charge. It is toggled from
 * More > Billing test mode, or with ?billing_test=1. Turn it off before release builds.
 */
(function () {
  "use strict";
  var PRODUCT_ID = "tcg_packlog_premium_monthly";
  var TEST_KEY = "packlog_billing_test_mode";
  var TEST_SUB_KEY = "packlog_test_subscription";
  var DAY = 86400000;

  function readJSON(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function writeJSON(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }

  function readTestFlag() {
    var s = readJSON("settings", {});
    if (s && s.billingTest === true) return true;
    if (readJSON(TEST_KEY, false) === true) return true;
    return /[?&]billing_test=1/.test(location.search);
  }
  var testMode = readTestFlag();

  function nativePlugin() {
    if (window.__PlayBillingNative) return window.__PlayBillingNative;
    var cap = window.Capacitor;
    if (cap && cap.Plugins && cap.Plugins.PlayBilling) return cap.Plugins.PlayBilling;
    return null;
  }
  function parseResult(r) { return typeof r === "string" ? JSON.parse(r) : r; }
  function testSubscription() {
    var sub = readJSON(TEST_SUB_KEY, null);
    if (!sub) return { status: "none" };
    if (+sub.expiresAt <= Date.now()) return { status: "expired", productId: PRODUCT_ID, expiresAt: sub.expiresAt, source: "test" };
    return sub;
  }

  window.PlayBillingBridge = {
    PRODUCT_ID: PRODUCT_ID,
    isNative: function () { return !!nativePlugin(); },
    isTestMode: function () { return testMode; },
    isAvailable: function () { return !!nativePlugin() || testMode; },
    setTestMode: function (on) {
      testMode = !!on;
      writeJSON(TEST_KEY, testMode);
      if (!testMode) { try { localStorage.removeItem(TEST_SUB_KEY); } catch (e) {} }
    },
    getProducts: async function () {
      var n = nativePlugin();
      if (n && n.getProducts) {
        var r = parseResult(await n.getProducts({ productIds: [PRODUCT_ID] }));
        return r && r.products ? r.products : r;
      }
      return [{
        id: PRODUCT_ID, title: "TCG PackLog Premium (monthly)", price: "₩2,900",
        priceAmountMicros: 2900000000, currency: "KRW", billingPeriod: "P1M",
        introPrice: "₩2,900", introPeriods: 3, regularPrice: "₩3,900"
      }];
    },
    purchase: async function (productId) {
      var n = nativePlugin();
      if (n && n.purchase) return parseResult(await n.purchase({ productId: productId || PRODUCT_ID }));
      if (!testMode) return { status: "unavailable", message: "Google Play billing is not available" };
      var t = Date.now();
      var sub = {
        status: "active", productId: PRODUCT_ID, plan: "intro",
        startedAt: t, expiresAt: t + 30 * DAY, autoRenew: true, source: "test",
        purchaseToken: "test-" + t
      };
      writeJSON(TEST_SUB_KEY, sub);
      return sub;
    },
    restorePurchases: async function () {
      var n = nativePlugin();
      if (n && n.restorePurchases) return parseResult(await n.restorePurchases());
      return testMode ? testSubscription() : { status: "none" };
    },
    getSubscription: async function () {
      var n = nativePlugin();
      if (n && n.getSubscription) return parseResult(await n.getSubscription());
      return testMode ? testSubscription() : { status: "none" };
    },
    manageSubscription: async function () {
      var n = nativePlugin();
      if (n && n.manageSubscription) return await n.manageSubscription();
      return false;
    },
    cancelTestSubscription: async function () {
      if (!testMode) return { status: "none" };
      var sub = testSubscription();
      if (sub && sub.status === "active") {
        sub.status = "canceled"; sub.autoRenew = false;
        writeJSON(TEST_SUB_KEY, sub);
        return sub;
      }
      return { status: "none" };
    }
  };
})();
