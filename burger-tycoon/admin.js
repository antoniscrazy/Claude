// Admin-Schnittstelle von Burger Tycoon. Diese Datei ist reines JavaScript und darf ohne Unity
// geaendert werden. Befehle und Ereignisse: siehe ADMIN.md.
window.BurgerAdmin = (function () {
  var game = null, listeners = { ready: [], state: [], result: [] };
  var api = {
    run: function (command, value) {
      if (!game) return false;
      game.SendMessage("AdminBridge", "Run", value === undefined ? command : command + "|" + value);
      return true;
    },
    on: function (type, handler) { listeners[type].push(handler); },
    // wird von index.html und vom Spiel aufgerufen
    _attach: function (instance) { game = instance; },
    _receive: function (type, json) {
      var data = JSON.parse(json);
      api["last_" + type] = data;
      (listeners[type] || []).forEach(function (h) { h(data); });
    }
  };
  return api;
})();

// ===== EIGENE ADMIN-LOGIK AB HIER =====

// ===== EIGENE ADMIN-LOGIK BIS HIER =====
