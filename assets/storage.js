'use strict';

// Thin adapter around browser storage. Keep access lazy so a restricted storage
// environment throws inside the caller's existing recovery boundary.
(function (global) {
  const adapter = {
    getItem(key) {
      return global.localStorage.getItem(key);
    },
    setItem(key, value) {
      return global.localStorage.setItem(key, value);
    }
  };
  Object.freeze(adapter);
  global.KotonohaStorage = adapter;
})(window);
