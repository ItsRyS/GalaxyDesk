(function () {
  'use strict';

  var config = {
    grafana: 'http://GRAFANA_IP:3000',
    info: 'http://INFO_SCREEN_IP',
    statusTimeout: 2000,
    refreshMs: 5 * 60 * 1000,
    inactivityReloadMs: 10 * 60 * 1000
  };
  var runtimeConfig = window.LAUNCHER_CONFIG || {};
  var key;

  for (key in runtimeConfig) {
    if (runtimeConfig.hasOwnProperty(key) && runtimeConfig[key] !== undefined) {
      config[key] = runtimeConfig[key];
    }
  }

  var menu = document.getElementById('menu');
  var back = document.getElementById('back');
  var net = document.getElementById('net');
  var inactivityTimer = 0;

  function setNetworkState() {
    net.hidden = navigator.onLine !== false;
  }

  function goHome() {
    window.location.href = window.location.pathname;
  }

  function showBackButtonIfNeeded() {
    back.hidden = !(window.location.search || window.location.hash);
  }

  function withTimeout(url, timeout) {
    var controller = window.AbortController ? new AbortController() : null;
    var done = false;

    return new Promise(function (resolve) {
      var timer = setTimeout(function () {
        done = true;
        if (controller) controller.abort();
        resolve(false);
      }, timeout);

      fetch(url, {
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller ? controller.signal : undefined
      }).then(function () {
        if (!done) {
          clearTimeout(timer);
          resolve(true);
        }
      }, function () {
        if (!done) {
          clearTimeout(timer);
          resolve(false);
        }
      });
    });
  }

  function findTile(node) {
    while (node && node !== menu) {
      if (node.tagName === 'BUTTON') return node;
      node = node.parentNode;
    }
    return null;
  }

  function updateStatus(button, online) {
    button.className = online ? 'tile online' : 'tile offline';
  }

  function checkStatuses() {
    var buttons = menu.getElementsByTagName('button');
    var i;

    for (i = 0; i < buttons.length; i += 1) {
      (function (button) {
        var url = config[button.getAttribute('data-url')];
        if (!url || !window.fetch) return;

        withTimeout(url, config.statusTimeout).then(function (online) {
          updateStatus(button, online);
        });
      }(buttons[i]));
    }
  }

  function resetInactivityTimer() {
    clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(function () {
      window.location.reload();
    }, config.inactivityReloadMs);
  }

  menu.onclick = function (event) {
    var button = findTile(event.target);
    var key = button && button.getAttribute('data-url');
    var url = key && config[key];

    if (url) {
      window.location.href = url + '#from-menu';
    }
  };

  back.onclick = goHome;
  window.addEventListener('online', setNetworkState, false);
  window.addEventListener('offline', setNetworkState, false);
  window.addEventListener('touchstart', resetInactivityTimer, false);
  window.addEventListener('mousedown', resetInactivityTimer, false);

  setNetworkState();
  showBackButtonIfNeeded();
  resetInactivityTimer();
  checkStatuses();
  setTimeout(function () {
    window.location.reload();
  }, config.refreshMs);
}());
