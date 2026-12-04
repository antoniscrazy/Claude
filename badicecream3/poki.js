// Moki: Poki-SDK ersetzt. Keine Werbung, keine Tracker. Belohnungs-Werbung gilt sofort als gesehen.
(function () {
  var done = function (v) { return function () { return Promise.resolve(v); }; };
  var noop = function () {};
  window.PokiSDK = new Proxy({
    init: done(), initWithVideoHB: done(), setDebug: noop,
    commercialBreak: done(), rewardedBreak: done(true),
    displayAd: noop, destroyAd: noop,
    gameLoadingStart: noop, gameLoadingFinished: noop,
    gameplayStart: noop, gameplayStop: noop, happyTime: noop,
    isAdBlocked: function () { return false; },
    getURLParam: function () { return ""; },
    getLanguage: function () { return "en"; },
    getUser: done({}), getToken: done(null), login: done(null),
    shareableURL: done(""), captureError: noop, customEvent: noop
  }, { get: function (t, k) { return k in t ? t[k] : function () { return Promise.resolve(); }; } });
})();
