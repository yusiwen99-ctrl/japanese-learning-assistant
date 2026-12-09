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
    },
    commitState({ getState, setState, mutatorFn, key, onError }) {
      let prevSnapshot = null;
      try {
        if (typeof getState !== 'function' || typeof setState !== 'function' || typeof mutatorFn !== 'function' || typeof key !== 'string') {
          throw new TypeError('事务存储参数不完整');
        }
        prevSnapshot = JSON.parse(JSON.stringify(getState()));
        const nextState = JSON.parse(JSON.stringify(prevSnapshot));
        mutatorFn(nextState);
        global.localStorage.setItem(key, JSON.stringify(nextState));
        setState(nextState);
        return true;
      } catch (error) {
        if (prevSnapshot !== null) setState(prevSnapshot);
        if (typeof onError === 'function') onError(error);
        return false;
      }
    }
  };
  Object.freeze(adapter);
  global.KotonohaStorage = adapter;
})(window);
